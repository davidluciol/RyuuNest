import type { Http } from "@ryuunest/core";
import { compareSemver, isSemver } from "@ryuunest/module-sdk";

/**
 * #207 — ¿hay una APK más nueva? Única petición a GitHub de la app (excepción de RNF-5):
 * `releases/latest` del repo. Solo avisa: no descarga ni instala nada.
 */

const REPO = ["davidluciol", ["Ryuu", "Nest"].join("")].join("/");
export const RELEASES_API_URL = ["https://api.github.com/repos", REPO, "releases/latest"].join("/");
const RELEASE_PAGE_PREFIX = ["https://github.com", REPO, "releases/"].join("/");

/** Ajustes (tabla `setting`). Sin fila, el aviso automático está encendido. */
export const APP_UPDATE_ENABLED_SETTING = "updates.check.enabled";
const LAST_CHECK_SETTING = "updates.check.lastAt";
const NOTIFIED_SETTING = "updates.check.notifiedVersion";
const DAY_MS = 24 * 60 * 60 * 1000;

export interface SettingStore {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
}

export interface AppRelease {
  version: string;
  url: string;
}

export type AppUpdateResult =
  | ({ status: "available" } & AppRelease)
  | { status: "current" }
  | { status: "skipped" }
  | { status: "error" };

export interface AppUpdateDeps {
  http: Http;
  store: SettingStore;
  currentVersion: string;
  now: () => number;
  /** Botón de Ajustes: consulta aunque esté apagada, ya se haya mirado hoy o ya se avisara. */
  manual?: boolean;
}

/** La respuesta es dato externo: solo pasa un tag semver con una página https de este repo. */
export function parseRelease(body: unknown): AppRelease | null {
  if (typeof body !== "object" || body === null) return null;
  const { tag_name: tag, html_url: url } = body as Record<string, unknown>;
  if (typeof tag !== "string" || typeof url !== "string") return null;
  const version = tag.replace(/^v/, "");
  return isSemver(version) && url.startsWith(RELEASE_PAGE_PREFIX) ? { version, url } : null;
}

export async function checkAppUpdate(deps: AppUpdateDeps): Promise<AppUpdateResult> {
  const { store, manual = false } = deps;
  if (!manual) {
    if ((await store.get(APP_UPDATE_ENABLED_SETTING)) === "false") return { status: "skipped" };
    const last = Number(await store.get(LAST_CHECK_SETTING));
    if (last > 0 && deps.now() - last < DAY_MS) return { status: "skipped" };
  }
  let release: AppRelease | null = null;
  try {
    const response = await deps.http.request(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });
    // Con cualquier respuesta cuenta la consulta de hoy; sin red, no.
    await store.set(LAST_CHECK_SETTING, String(deps.now()));
    if (response.status === 200) release = parseRelease(JSON.parse(await response.text()));
  } catch {
    return { status: "error" };
  }
  if (release === null) return { status: "error" };
  if (!isSemver(deps.currentVersion) || compareSemver(deps.currentVersion, release.version) >= 0) {
    return { status: "current" };
  }
  if (!manual && (await store.get(NOTIFIED_SETTING)) === release.version) {
    return { status: "skipped" };
  }
  return { status: "available", ...release };
}

/** El toast de esta versión ya se enseñó: no vuelve a salir solo. */
export function markAppUpdateNotified(store: SettingStore, version: string): Promise<void> {
  return store.set(NOTIFIED_SETTING, version);
}
