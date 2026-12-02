// F97 — Aventuras: una serie con la etiqueta «Seinen» (o hentai/josei) lleva solo el borde naranja de
// F94; la insignia «18+» y el aviso accesible son únicamente de las obras NSFW (#220). Las demás no
// llevan borde. En la galería, contra Metro (GALLERY_URL, 8081 por defecto).
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const baseURL = process.env.GALLERY_URL || "http://localhost:8081";

(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    for (const width of [426, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`${baseURL}/_dev/gallery`, { timeout: 120000 });
      // Con etiqueta (no NSFW): el nombre accesible es solo el título, sin «contenido para adultos».
      const cards = page.getByRole("button", { name: "Sombras de Arcano", exact: true });
      await cards.first().waitFor({ state: "attached", timeout: 60000 });
      const marks = await cards.evaluateAll((els) =>
        els.map((el) => {
          const style = getComputedStyle(el.firstElementChild);
          return {
            color: style.borderTopColor,
            width: style.borderTopWidth,
            badge: el.querySelector('[data-testid="library-card-nsfw"]') !== null,
          };
        }),
      );
      const bordered = marks.filter((m) => m.color === "rgb(255, 107, 26)");
      assert.equal(bordered.length, 1, `una tarjeta con borde naranja @${width}`);
      assert.deepEqual(bordered[0], { color: "rgb(255, 107, 26)", width: "2px", badge: false }, `borde sin insignia @${width}`);
      const normal = page.getByRole("button", { name: "La forja perdida", exact: true }).first();
      await normal.waitFor({ state: "attached" });
      assert.equal(await normal.locator('[data-testid="library-card-nsfw"]').count(), 0, `sin insignia @${width}`);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
        `sin overflow @${width}`,
      );
      assert.deepEqual(errors, [], `sin errores de consola @${width}`);
      await page.close();
    }
    console.log("discoverNsfw e2e OK");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
