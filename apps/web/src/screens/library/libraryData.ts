import {
  Folders,
  browseLibrary,
  listLastRead,
  type LastReadEntry,
  type LibraryEntry,
  type SqlDriver,
} from "@ryuunest/core";
import { CONTENT_VISIBLE_SETTING } from "@ryuunest/mobile-src/screens/settings/settingsData";

/**
 * F25 — Biblioteca e Inicio web sobre la base real (sql.js + IndexedDB), sin
 * datos de ejemplo: `browseLibrary` (cursor keyset) para los favoritos y
 * `Folders` para las carpetas. La pantalla difumina el NSFW con el ajuste apagado (RF-36).
 */

export interface LibraryWebData {
  entries: LibraryEntry[];
  folders: { id: string; name: string; count: number }[];
  /** Ajuste «Mostrar contenido NSFW» (RF-34): apagado por defecto. */
  nsfwVisible: boolean;
}

const PAGE_SIZE = 500;

export async function loadLibraryWeb(driver: SqlDriver): Promise<LibraryWebData> {
  const entries: LibraryEntry[] = [];
  let cursor: string | undefined;
  do {
    // NSFW incluido: la pantalla lo difumina si el ajuste está apagado (RF-36).
    const page = await browseLibrary(driver, {
      limit: PAGE_SIZE,
      cursor,
      nsfwVisible: true,
      order: "name",
    });
    entries.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor !== undefined);

  const folders = await new Folders({ driver, clock: { now: () => Date.now() } }).list();
  const setting = await driver.get<{ value: string }>("SELECT value FROM setting WHERE key = ?", [
    CONTENT_VISIBLE_SETTING,
  ]);
  return {
    nsfwVisible: setting?.value === "true",
    entries,
    folders: folders.map((folder) => ({
      id: String(folder.id),
      name: folder.name,
      count: entries.filter((e) => e.folderId !== null && String(e.folderId) === String(folder.id))
        .length,
    })),
  };
}

export type HomeWebEntry = LastReadEntry & { progress: LastReadEntry };

export interface HomeWebData {
  /** «Continuar la Aventura»: historial, por último leído (máx. 4, V6). */
  continueReading: HomeWebEntry[];
  /** «Lecturas Recientes»: el mismo historial que en móvil (RF-33; máx. 8). */
  recent: HomeWebEntry[];
  /** «Tesoros Guardados»: carpetas con obras, la más llena primero (mismo orden que móvil). */
  folders: { id: string; name: string; count: number }[];
  /** Ajuste «Mostrar contenido NSFW»: apagado, las portadas NSFW se difuminan (RF-36). */
  nsfwVisible: boolean;
  hasModules: boolean;
}

const HOME_FOLDER_LIMIT = 6;

/** Ajuste «Mostrar contenido NSFW» (RF-34): apagado por defecto. */
export async function loadNsfwVisible(driver: SqlDriver): Promise<boolean> {
  const setting = await driver.get<{ value: string }>("SELECT value FROM setting WHERE key = ?", [
    CONTENT_VISIBLE_SETTING,
  ]);
  return setting?.value === "true";
}

export async function loadHomeWeb(driver: SqlDriver): Promise<HomeWebData> {
  const setting = await driver.get<{ value: string }>("SELECT value FROM setting WHERE key = ?", [
    CONTENT_VISIBLE_SETTING,
  ]);
  const nsfwVisible = setting?.value === "true";
  const history = await listLastRead(driver, { limit: 8, nsfwVisible: true });
  const recent = history.map((entry) => ({ ...entry, progress: entry }));
  const module = await driver.get("SELECT 1 AS n FROM module WHERE enabled = 1 LIMIT 1");
  // Las vacías no salen; el NSFW cuenta también (se muestra difuminado, RF-36).
  const rows = await driver.all<{ folder_id: number; n: number }>(
    `SELECT f.folder_id AS folder_id, COUNT(*) AS n
       FROM favorite f JOIN series s ON s.module_id = f.module_id AND s.series_id = f.series_id
      WHERE f.folder_id IS NOT NULL
      GROUP BY f.folder_id
      ORDER BY n DESC, MAX(f.added_at) DESC, f.folder_id
      LIMIT ?`,
    [HOME_FOLDER_LIMIT],
  );
  const names = new Map(
    (await new Folders({ driver, clock: { now: () => Date.now() } }).list()).map((folder) => [folder.id, folder.name]),
  );
  const folders = rows.flatMap((row) => {
    const name = names.get(row.folder_id);
    return name === undefined ? [] : [{ id: String(row.folder_id), name, count: row.n }];
  });
  return { continueReading: recent.slice(0, 4), recent, folders, nsfwVisible, hasModules: module !== undefined };
}
