// F23 — lector solo con control remoto (RF-25, AC-9), con la TV simulada por userAgent y el
// teclado en lugar del D-pad: ↑/↓ desplazan en vertical, → pasa de página, Enter muestra u oculta
// las barras, que en TV son grandes (×1,25) y se recorren con el foco (anillo 2 px accent).
// Consola sin errores y cero peticiones externas (RNF-5). Con el bundle web servido:
// SHELL_URL=http://127.0.0.1:8081 node apps/mobile/tests/e2e/readerTv.cjs
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { newSeededContext } = require("./seedDb.cjs");

const baseURL = process.env.SHELL_URL || "http://127.0.0.1:8082";
const READER = `${baseURL}/reader/m-ejemplo-a/dragon-de-ceniza/ch-1?release=r-oficial`;
const TV_UA =
  "Mozilla/5.0 (Linux; Android 9; MIBOX4 Build/PI) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 SmartTV";
const ACCENT = "rgb(53, 201, 138)";

(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    const context = await newSeededContext(browser, {
      viewport: { width: 960, height: 540 },
      userAgent: TV_UA,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    const external = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (["http:", "https:"].includes(url.protocol) && url.host !== new URL(baseURL).host) {
        external.push(url.href);
        return route.abort();
      }
      return route.continue();
    });

    await page.goto(READER);
    await page.getByTestId("reader-vertical").waitFor({ state: "visible" });
    const close = page.getByRole("button", { name: "Cerrar lector" });
    await close.waitFor({ state: "visible" });

    // Controles grandes en TV: el botón de cerrar pasa de 48 a 60.
    const box = await close.boundingBox();
    assert.ok(box.width >= 60 && box.height >= 60, `botón de cerrar ${box.width}×${box.height}`);

    // Con las barras visibles, Tab recorre sus botones con el anillo de foco.
    await page.keyboard.press("Tab");
    const ring = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return `${style.outlineColor} ${style.outlineWidth} ${style.outlineStyle}`;
    });
    assert.equal(ring, `${ACCENT} 2px solid`, "anillo de foco en las barras");
    await page.evaluate(() => document.activeElement.blur());

    // Las barras se ocultan solas; entonces las flechas son del lector.
    await close.waitFor({ state: "hidden" });
    const scrollTop = () =>
      page.getByTestId("reader-vertical").evaluate((el) => el.scrollTop);
    const top = await scrollTop();
    await page.keyboard.press("ArrowDown");
    const down = await scrollTop();
    assert.ok(down > top, "↓ desplaza hacia abajo");
    await page.keyboard.press("ArrowUp");
    assert.ok((await scrollTop()) < down, "↑ desplaza hacia arriba");

    // → pasa a la página siguiente y Enter muestra las barras con el progreso.
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await close.waitFor({ state: "visible" });
    await page.getByText("Pág. 2 / 3").waitFor({ state: "visible" });

    assert.deepEqual(errors, [], "consola sin errores");
    assert.deepEqual(external, [], "sin peticiones externas");
    await context.close();
    console.log("F23: lector con teclado/D-pad (↑↓ desplazan, → página, Enter barras), controles ×1,25 y foco OK.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
