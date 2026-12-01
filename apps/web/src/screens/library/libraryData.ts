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
 * `Folders` para las carpetas. La pantalla filtra NSFW (RF-35) y ordena.
 */

export interface LibraryWebData {
  entries: LibraryEntry[];
  folders: { id: string; name: string; count: number }[];
}

const PAGE_SIZE = 500;

export async function loadLibraryWeb(driver: SqlDriver): Promise<LibraryWebData> {
  const entries: LibraryEntry[] = [];
  let cursor: string | undefined;
  do {
    // NSFW incluido: la pantalla lo oculta si el ajuste está apagado (RF-35).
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
  return {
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
  hasModules: boolean;
}

export async function loadHomeWeb(driver: SqlDriver): Promise<HomeWebData> {
  const setting = await driver.get<{ value: string }>("SELECT value FROM setting WHERE key = ?", [
    CONTENT_VISIBLE_SETTING,
  ]);
  const history = await listLastRead(driver, { limit: 8, nsfwVisible: setting?.value === "true" });
  const recent = history.map((entry) => ({ ...entry, progress: entry }));
  const module = await driver.get("SELECT 1 AS n FROM module WHERE enabled = 1 LIMIT 1");
  return { continueReading: recent.slice(0, 4), recent, hasModules: module !== undefined };
}
