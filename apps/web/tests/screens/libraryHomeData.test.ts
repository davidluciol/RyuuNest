import { describe, expect, it } from "vitest";

import { Favorites, Folders } from "@ryuunest/core";
import { openMigratedDriver } from "../../../../packages/core/tests/support/nodeSqliteDriver";

import { loadLibraryWeb, loadHomeWeb } from "../../src/screens/library/libraryData";

/**
 * F25 — Biblioteca e Inicio web sobre la base real (sin datos de ejemplo):
 * favoritos con progreso vía `browseLibrary` (cursor) y carpetas vía `Folders`.
 */

async function seed(driver: Awaited<ReturnType<typeof openMigratedDriver>>) {
  const { SeriesStore, ProgressStore } = await import("@ryuunest/core");
  const clock = { now: () => 1_000 };
  const series = new SeriesStore({ driver, clock });
  const favorites = new Favorites({ driver, clock });
  const progress = new ProgressStore({ driver, clock });

  await series.upsert({
    moduleId: "demo",
    seriesId: "s-1",
    title: "Dragón de prueba",
    coverUrl: "https://sitio.test/c.png",
    kind: "manga",
    nsfw: false,
    status: "ongoing",
  });
  await series.upsert({
    moduleId: "demo",
    seriesId: "s-2",
    title: "Otra serie",
    coverUrl: undefined,
    kind: undefined,
    nsfw: true,
    status: "unknown",
  });
  await favorites.add("demo", "s-1", null);
  await favorites.add("demo", "s-2", null);
  await progress.save({
    moduleId: "demo",
    seriesId: "s-1",
    chapterId: "ch-2",
    releaseId: "r-1",
    chapterTitle: "Cap. 2",
    pageIndex: 3,
    pageTotal: 10,
  });
}

describe("loadLibraryWeb / loadHomeWeb", () => {
  it("la biblioteca lista favoritos con portada y progreso, NSFW incluido para filtrar en pantalla", async () => {
    const driver = await openMigratedDriver();
    await seed(driver);

    const data = await loadLibraryWeb(driver);
    expect(data.entries).toHaveLength(2);
    const dragon = data.entries.find((e) => e.seriesId === "s-1");
    expect(dragon?.coverUrl).toBe("https://sitio.test/c.png");
    expect(dragon?.progress).toMatchObject({ chapterId: "ch-2", pageIndex: 3, pageTotal: 10 });
    // El núcleo devuelve NSFW también; la pantalla lo oculta si el ajuste está apagado.
    expect(data.entries.find((e) => e.seriesId === "s-2")?.nsfw).toBe(true);
    expect(data.nsfwVisible).toBe(false);
    await driver.run("INSERT INTO setting (key, value) VALUES ('settings.nsfwVisible', 'true')");
    expect((await loadLibraryWeb(driver)).nsfwVisible).toBe(true);
  });

  it("Inicio sale del historial (no solo de favoritos) y sin lecturas queda vacío (#211)", async () => {
    const driver = await openMigratedDriver();
    const empty = await loadHomeWeb(driver);
    expect(empty).toEqual({ continueReading: [], recent: [], folders: [], hasModules: false });

    await seed(driver);
    await driver.run(
      "INSERT INTO progress (module_id, series_id, chapter_id, page_index, page_total, updated_at) VALUES ('demo', 'suelta', 'c1', 1, 5, 2000)",
    );
    const home = await loadHomeWeb(driver);
    expect(home.continueReading.map((e) => e.seriesId)).toEqual(["suelta", "s-1"]);
    expect(home.recent).toEqual(home.continueReading);
    expect(home.continueReading[1]?.progress).toMatchObject({ chapterId: "ch-2", pageIndex: 3, pageTotal: 10 });
  });

  it("Inicio lista las carpetas con obras, la más llena primero, y oculta las solo NSFW (#211)", async () => {
    const driver = await openMigratedDriver();
    await seed(driver);
    const folders = new Folders({ driver, clock: { now: () => 1_000 } });
    const epicas = await folders.create("Épicas");
    const ocultas = await folders.create("Ocultas");
    await folders.create("Vacía");
    await driver.run("UPDATE favorite SET folder_id = ? WHERE series_id = 's-1'", [epicas]);
    await driver.run("UPDATE favorite SET folder_id = ? WHERE series_id = 's-2'", [ocultas]);
    expect((await loadHomeWeb(driver)).folders).toEqual([{ id: String(epicas), name: "Épicas", count: 1 }]);
    await driver.run("INSERT INTO setting (key, value) VALUES ('settings.nsfwVisible', 'true')");
    expect((await loadHomeWeb(driver)).folders.map((f) => f.name)).toEqual(["Épicas", "Ocultas"]);
  });

  it("Inicio oculta el NSFW salvo que el ajuste esté encendido (RF-35)", async () => {
    const driver = await openMigratedDriver();
    await seed(driver);
    await driver.run(
      "INSERT INTO progress (module_id, series_id, chapter_id, page_index, page_total, updated_at) VALUES ('demo', 's-2', 'c1', 1, 5, 2000)",
    );
    expect((await loadHomeWeb(driver)).recent.map((e) => e.seriesId)).toEqual(["s-1"]);
    await driver.run("INSERT INTO setting (key, value) VALUES ('settings.nsfwVisible', 'true')");
    expect((await loadHomeWeb(driver)).recent.map((e) => e.seriesId)).toEqual(["s-2", "s-1"]);
  });
});
