// F18 — lector: modos, zonas táctiles, controles, progreso y siguiente capítulo.
// Se verifica con el bundle web y datos ficticios (módulo de ejemplo sobre test-site, páginas SVG
// locales). Comprueba a 426 y 1440 px: sin desbordamiento, sin errores de consola y sin
// peticiones a dominios externos (RNF-5).
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { newSeededContext, resetSeed } = require("./seedDb.cjs");

const baseURL = process.env.SHELL_URL || "http://127.0.0.1:8082";
const READER = `${baseURL}/reader/m-ejemplo-a/dragon-de-ceniza`;

async function tapAt(page, canvasTestId, fx, fy) {
  const box = await page.getByTestId(canvasTestId).boundingBox();
  assert.ok(box, `${canvasTestId} sin caja`);
  await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
}

// F51: mantener presionado el centro muestra las barras (se ocultan solas a los 3 s).
async function showBars(page) {
  if ((await page.getByTestId("reader-top-bar").count()) > 0) return;
  const box = await page.getByTestId("reader-canvas").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(800);
  await page.mouse.up();
  await page.getByTestId("reader-top-bar").waitFor({ state: "visible" });
}

// F51: deslizar con un dedo (toque real por CDP) horizontalmente sobre el lienzo.
async function swipe(page, fromFx, toFx) {
  const client = await page.context().newCDPSession(page);
  const box = await page.getByTestId("reader-canvas").boundingBox();
  const y = box.y + box.height / 2;
  const at = (fx) => [{ x: box.x + box.width * fx, y, id: 0 }];
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(fromFx) });
  for (let step = 1; step <= 8; step += 1) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: at(fromFx + ((toFx - fromFx) * step) / 8),
    });
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: "chrome",
    // F51: un deslizamiento horizontal no debe ser el «atrás» del historial del navegador.
    args: ["--disable-features=OverscrollHistoryNavigation"],
  });
  try {
    for (const width of [426, 1440]) {
      const context = await newSeededContext(browser, { viewport: { width, height: 900 }, hasTouch: true });
      // RF-23: pantalla encendida mientras se lee. Se sustituye la API del navegador para contar
      // cuántas veces se pide y se suelta.
      await context.addInitScript(() => {
        window.__wake = { requested: 0, released: 0 };
        Object.defineProperty(navigator, "wakeLock", {
          configurable: true,
          value: {
            request: async () => {
              window.__wake.requested += 1;
              return {
                released: false,
                release: async () => {
                  window.__wake.released += 1;
                },
                addEventListener() {},
                removeEventListener() {},
              };
            },
          },
        });
      });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const errors = [];
      const external = [];
      page.on("pageerror", (error) => errors.push(error.message));
      // Mientras se rompe una imagen a propósito (paso 9), el navegador registra el fallo de red.
      let breakingImage = false;
      page.on("console", (message) => {
        if (message.type() === "error" && !breakingImage) errors.push(message.text());
      });
      await context.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (["http:", "https:"].includes(url.protocol) && url.host !== new URL(baseURL).host) {
          external.push(url.href);
          return route.abort();
        }
        return route.continue();
      });

      // 1. Abre el capítulo 1: manhwa → vertical continuo; controles visibles (RF-18, RF-22).
      await page.goto(`${READER}/ch-1?release=r-oficial`);
      await page.getByTestId("screen-reader").waitFor({ state: "visible" });
      await page.getByTestId("reader-vertical").waitFor({ state: "visible" });
      await page.getByText("El dragón de ceniza").first().waitFor({ state: "visible" });
      await page.getByText("Pág. 1 / 3").waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Cerrar lector" }).waitFor({ state: "visible" });

      assert.ok(
        (await page.evaluate(() => window.__wake.requested)) >= 1,
        `el lector pide mantener la pantalla encendida @${width}`,
      );

      // Barras: elevated al 95 % y sin transiciones (RF-22, Regla 4).
      const bar = page.getByTestId("reader-top-bar");
      assert.equal(
        await bar.evaluate((el) => getComputedStyle(el).backgroundColor),
        "rgba(27, 34, 48, 0.95)",
        `fondo de la barra @${width}`,
      );
      assert.equal(
        await bar.evaluate((el) => getComputedStyle(el).transitionDuration),
        "0s",
        `la barra no anima @${width}`,
      );
      const close = await page.getByRole("button", { name: "Cerrar lector" }).boundingBox();
      assert.ok(close && close.width >= 48 && close.height >= 48, `área táctil de cerrar @${width}`);

      // 2. F51 webtoon: un toque oculta las barras y no pasa de página; con ellas ocultas un toque
      // no hace nada; mantener presionado las muestra y se ocultan solas a los 3 s.
      await showBars(page);
      await tapAt(page, "reader-canvas", 0.9, 0.5);
      await page.getByTestId("reader-top-bar").waitFor({ state: "detached" });
      await tapAt(page, "reader-canvas", 0.9, 0.5);
      await page.waitForTimeout(300);
      assert.equal(await page.getByTestId("reader-top-bar").count(), 0, `el toque no muestra barras @${width}`);
      await showBars(page);
      await page.getByText("Pág. 1 / 3").waitFor({ state: "visible" });
      await page.getByTestId("reader-top-bar").waitFor({ state: "detached", timeout: 5000 });

      // 3. Cambia a paginado D→I desde la hoja de modo (RF-22) y se recuerda por serie (RF-18).
      await showBars(page);
      await page.getByRole("button", { name: "Modo de lectura" }).click();
      await page.getByText("Derecha a izquierda (manga)").click();
      await page.getByTestId("reader-paged").waitFor({ state: "visible" });
      await page.getByText("Pág. 1 / 3").waitFor({ state: "visible" });

      // Con D→I las laterales se invierten: la izquierda avanza y la derecha retrocede (RF-19).
      await tapAt(page, "reader-canvas", 0.1, 0.5);
      await page.getByText("Pág. 2 / 3").waitFor({ state: "visible" });
      await tapAt(page, "reader-canvas", 0.9, 0.5);
      await showBars(page);
      await page.getByText("Pág. 1 / 3").waitFor({ state: "visible" });

      // F51: deslizar también pasa de página; en D→I el dedo hacia la derecha avanza.
      await swipe(page, 0.3, 0.8);
      await showBars(page);
      await page.getByText("Pág. 2 / 3").waitFor({ state: "visible" });
      await swipe(page, 0.8, 0.3);
      await showBars(page);
      await page.getByText("Pág. 1 / 3").waitFor({ state: "visible" });

      // 4. Al pasar de la última página aparece la tarjeta de siguiente capítulo (RF-21).
      // F43 (R11): sin botones ‹ ›; en D→I la orilla izquierda avanza.
      const next = () => tapAt(page, "reader-canvas", 0.1, 0.5);
      await next();
      await next();
      await showBars(page);
      await page.getByText("Pág. 3 / 3").waitFor({ state: "visible" });
      await next();
      await page.getByText("Fin del capítulo 1").waitFor({ state: "visible" });
      await showBars(page);
      // La tarjeta queda entre las barras, no tapada por ellas.
      const card = await page.getByTestId("reader-end-card").boundingBox();
      const topBar = await page.getByTestId("reader-top-bar").boundingBox();
      const bottomBar = await page.getByTestId("reader-bottom-bar").boundingBox();
      assert.ok(card && topBar && bottomBar, `cajas de la tarjeta y las barras @${width}`);
      assert.ok(card.y >= topBar.y + topBar.height, `la tarjeta no puede quedar bajo la barra superior @${width}`);
      assert.ok(card.y + card.height <= bottomBar.y, `la tarjeta no puede quedar bajo la barra inferior @${width}`);
      // F51: la tarjeta avisa y a los 3 s abre sola el capítulo 2.
      await page.getByText("Siguiente capítulo en 3 s").waitFor({ state: "visible" });
      await page.getByTestId("reader-paged").waitFor({ state: "visible", timeout: 6000 });
      await showBars(page);
      await page.getByText("Pág. 1 / 4").waitFor({ state: "visible" });

      // 5. El selector de capítulo salta a otro capítulo, conservando el modo de la serie.
      await showBars(page);
      await page.getByRole("button", { name: "Seleccionar capítulo" }).click();
      // La fila no repite la numeración del módulo («Capítulo 3», no «Capítulo 3: Capítulo 3»).
      await page.getByText("Capítulo 3", { exact: true }).click();
      await page.getByText("Pág. 1 / 2").waitFor({ state: "visible" });
      await page.getByTestId("reader-paged").waitFor({ state: "visible" });

      // 6. Cerrar guarda el progreso: la ficha ofrece continuar en el capítulo 3.
      await showBars(page);
      await page.getByRole("button", { name: "Cerrar lector" }).click();
      await page.getByTestId("screen-series").waitFor({ state: "visible" });
      await page.getByText(/Continuar cap\. 3/).waitFor({ state: "visible" });
      assert.ok(
        (await page.evaluate(() => window.__wake.released)) >= 1,
        `al salir del lector se suelta la pantalla @${width}`,
      );

      // 7. Reabrir el capítulo 2 en frío lleva a la página exacta guardada (RF-20, ejemplo: 3 de 4).
      await resetSeed(page, `${READER}/ch-2?release=r-oficial`); // vuelve al progreso sembrado (la base es real y persiste)
      await page.getByTestId("screen-reader").waitFor({ state: "visible" });
      await showBars(page);
      await page.getByText("Pág. 3 / 4").waitFor({ state: "visible" });

      // 8. Zoom con pellizco (RF-23): dos dedos que se separan amplían el lienzo; juntarlos lo deshace.
      const scaleOf = () =>
        page.getByTestId("reader-zoom").evaluate((el) => {
          const matrix = getComputedStyle(el).transform;
          return matrix === "none" ? 1 : Number(matrix.slice(7, -1).split(",")[0]);
        });
      assert.equal(await scaleOf(), 1, `sin zoom al abrir @${width}`);
      const client = await context.newCDPSession(page);
      const canvas = await page.getByTestId("reader-canvas").boundingBox();
      const cx = canvas.x + canvas.width / 2;
      const cy = canvas.y + canvas.height / 2;
      const touches = (spread) => [
        { x: cx - spread, y: cy, id: 0 },
        { x: cx + spread, y: cy, id: 1 },
      ];
      const pinch = async (from, to) => {
        await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touches(from) });
        for (let step = 1; step <= 8; step += 1) {
          await client.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: touches(from + ((to - from) * step) / 8),
          });
        }
        await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      };
      await pinch(20, 90);
      assert.ok((await scaleOf()) > 2, `el pellizco amplía el lienzo @${width}`);
      await pinch(90, 20);
      assert.equal(await scaleOf(), 1, `juntar los dedos deshace el zoom @${width}`);

      // 9. Una imagen que falla ofrece reintentar solo esa imagen, sin descartar el capítulo (RF-23).
      breakingImage = true;
      // El export estático renombra los assets con hash (page-2.<hash>.svg): el patrón admite ambos.
      await page.route("**/*page-2*.svg*", (route) => route.abort());
      await resetSeed(page, `${READER}/ch-2?release=r-oficial`); // vuelve al progreso sembrado (la base es real y persiste)
      await page.getByTestId("screen-reader").waitFor({ state: "visible" });
      await page.getByText("No se pudo cargar la página 2").waitFor({ state: "visible" });
      await showBars(page);
      await page.getByText("Pág. 3 / 4").waitFor({ state: "visible" });
      await page.getByTestId("reader-page-0").waitFor({ state: "visible" });
      await page.getByTestId("reader-page-2").waitFor({ state: "visible" });
      // `reader-canvas` va con aria-disabled en vertical (el toque lo gestiona la lista): Playwright lo
      // hereda y marca el botón como deshabilitado aunque se pulse bien, así que se fuerza el clic real.
      await page.getByRole("button", { name: "Ver detalle" }).click({ force: true });
      await page.getByText(/dragon-de-ceniza-ch-2-r-oficial-2\.svg/).first().waitFor({ state: "visible" });
      await page.unroute("**/*page-2*.svg*");
      await page.getByRole("button", { name: "Reintentar" }).click({ force: true });
      await page.getByTestId("reader-page-1").waitFor({ state: "visible" });
      await page.getByText("No se pudo cargar la página 2").waitFor({ state: "detached" });
      breakingImage = false;

      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
        false,
        `desbordamiento horizontal @${width}`,
      );
      assert.deepEqual(errors, [], `errores de consola @${width}`);
      assert.deepEqual(external, [], `peticiones externas @${width}`);
      await context.close();
    }
    console.log("reader e2e OK");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
