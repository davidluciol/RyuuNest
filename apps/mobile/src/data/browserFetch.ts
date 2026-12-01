import { utf8Encode, type Http, type HttpRequest, type HttpResponse } from "@ryuunest/core";

/**
 * F100 parte 2 (spike) — «pedir por el propio WebView». Si el cliente HTTP nativo
 * recibe el reto de página de Cloudflare (su huella TLS no es de navegador), el GET
 * se repite con `fetch()` dentro de un WebView oculto abierto en el mismo origen,
 * que sí tiene huella de navegador y resuelve el reto no interactivo solo.
 *
 * Aquí solo va la lógica pura (Vitest); el WebView vive en
 * `screens/challenge/BrowserFetchHost.native.tsx`. Límites deliberados: solo GET,
 * solo texto (JSON/HTML), mismo origen que el documento, cabeceras de una lista
 * blanca y un tope de tamaño. El host ya validó el dominio antes de llegar aquí.
 * shortcut: la redirección se descarta al volver, pero el WebView ya la pidió.
 */

/**
 * Encendido por decisión del humano (#209, SPEC §6.4). Solo actúa en un host que el usuario
 * verificó en esta sesión (`gatedBrowser`). `false` deja la `Http` nativa tal cual.
 */
export const BROWSER_FETCH_ENABLED: boolean = true;

/** Tope de espera por petición: por debajo de los 15 s de `ModuleHost` para devolver `BLOCKED`, no `TIMEOUT`. */
export const BROWSER_FETCH_TIMEOUT_MS = 10_000;
/** Un WebView sin peticiones se desmonta tras este tiempo. */
export const BROWSER_FETCH_IDLE_MS = 10 * 60 * 1000;
/** Tope del cuerpo (caracteres) que el WebView devuelve. */
export const BROWSER_FETCH_MAX_BODY = 5_000_000;
/**
 * Documento base del WebView: `robots.txt` pasa por el mismo reto que el resto del
 * sitio pero, superado, es texto plano: sin JS ni anuncios del sitio.
 */
export const BROWSER_FETCH_BASE_PATH = "/robots.txt";

/** Cabeceras que `fetch()` del navegador admite y que los módulos usan. */
const ALLOWED_HEADERS = new Set([
  "accept",
  "accept-language",
  "content-type",
  "x-requested-with",
  "x-csrf-token",
]);

const CHALLENGE_BODY = /<title>\s*Just a moment|cf-chl-|challenge-platform/i;
export const CHALLENGE_TITLE = /^just a moment/i;

function header(headers: Record<string, string>, name: string): string | undefined {
  const key = Object.keys(headers).find((k) => k.toLowerCase() === name);
  return key === undefined ? undefined : headers[key];
}

/** Deja pasar al WebView solo los hosts permitidos; el resto se queda con la respuesta original. */
export function gatedBrowser(
  browser: BrowserFetchController,
  allowed: (host: string) => boolean,
): BrowserFetchController {
  return {
    ...browser,
    request: (url, headers) =>
      allowed(new URL(url).hostname.toLowerCase())
        ? browser.request(url, headers)
        : Promise.resolve(null),
  };
}

/** ¿Es el reto de página de Cloudflare? (403/503 con `cf-mitigated` o la página «Just a moment»). */
export function isCloudflareChallenge(
  status: number,
  headers: Record<string, string>,
  body: string,
): boolean {
  if (status !== 403 && status !== 503) return false;
  return (
    header(headers, "cf-mitigated") === "challenge" || CHALLENGE_BODY.test(body.slice(0, 4000))
  );
}

/** Lo que devuelve el WebView para una petición. */
export interface BrowserResult {
  status: number;
  contentType: string;
  url: string;
  body: string;
}

export interface BrowserJob {
  id: string;
  url: string;
  origin: string;
  headers: Record<string, string>;
}

export interface BrowserFetchState {
  /** Orígenes con WebView montado. */
  origins: readonly string[];
  /** Peticiones pendientes (aún sin respuesta). */
  jobs: readonly BrowserJob[];
}

export interface BrowserFetchController {
  request(url: string, headers?: Record<string, string>): Promise<BrowserResult | null>;
  /** El WebView entrega un mensaje crudo (`onMessage`) recibido desde `origin`. */
  receive(origin: string, raw: string): void;
  subscribe(listener: () => void): () => void;
  getState(): BrowserFetchState;
}

interface Pending extends BrowserJob {
  resolve: (result: BrowserResult | null) => void;
  timer: ReturnType<typeof setTimeout>;
}

export interface BrowserFetchOptions {
  timeoutMs?: number;
  idleMs?: number;
  newId?: () => string;
}

export function createBrowserFetchController(
  options: BrowserFetchOptions = {},
): BrowserFetchController {
  const timeoutMs = options.timeoutMs ?? BROWSER_FETCH_TIMEOUT_MS;
  const idleMs = options.idleMs ?? BROWSER_FETCH_IDLE_MS;
  let counter = 0;
  const newId = options.newId ?? (() => `bf${Date.now().toString(36)}${(counter += 1)}`);
  const pending = new Map<string, Pending>();
  const idleTimers = new Map<string, ReturnType<typeof setTimeout>>();
  const listeners = new Set<() => void>();
  let state: BrowserFetchState = { origins: [], jobs: [] };

  const publish = (origins: readonly string[]) => {
    state = {
      origins,
      jobs: [...pending.values()].map(({ id, url, origin, headers }) => ({
        id,
        url,
        origin,
        headers,
      })),
    };
    for (const listener of listeners) listener();
  };

  const touch = (origin: string) => {
    clearTimeout(idleTimers.get(origin));
    idleTimers.set(
      origin,
      setTimeout(() => {
        idleTimers.delete(origin);
        if ([...pending.values()].some((job) => job.origin === origin)) return touch(origin);
        publish(state.origins.filter((o) => o !== origin));
      }, idleMs),
    );
  };

  const settle = (id: string, result: BrowserResult | null) => {
    const job = pending.get(id);
    if (job === undefined) return;
    clearTimeout(job.timer);
    pending.delete(id);
    job.resolve(result);
    publish(state.origins);
  };

  return {
    request(url, headers = {}) {
      const origin = new URL(url).origin;
      const id = newId();
      const safe = Object.fromEntries(
        Object.entries(headers).filter(([name]) => ALLOWED_HEADERS.has(name.toLowerCase())),
      );
      return new Promise((resolve) => {
        const timer = setTimeout(() => settle(id, null), timeoutMs);
        pending.set(id, { id, url, origin, headers: safe, resolve, timer });
        touch(origin);
        publish(state.origins.includes(origin) ? state.origins : [...state.origins, origin]);
      });
    },
    receive(origin, raw) {
      const message = parseResult(raw);
      if (message === null) return;
      const job = pending.get(message.id);
      // Solo cuenta la respuesta del WebView del origen de esa petición.
      if (job === undefined || job.origin !== origin) return;
      settle(message.id, message.result);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,
  };
}

/** Valida el mensaje del WebView: cualquier script de la página puede llamar a `postMessage`. */
export function parseResult(raw: string): { id: string; result: BrowserResult | null } | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m["kind"] !== "rn-browser-fetch" || typeof m["id"] !== "string") return null;
  if (m["error"] !== undefined) return { id: m["id"], result: null };
  if (typeof m["status"] !== "number" || typeof m["body"] !== "string") return null;
  return {
    id: m["id"],
    result: {
      status: m["status"],
      contentType: typeof m["contentType"] === "string" ? m["contentType"] : "",
      url: typeof m["url"] === "string" ? m["url"] : "",
      body: m["body"].slice(0, BROWSER_FETCH_MAX_BODY),
    },
  };
}

/**
 * Script inyectado para una petición. Los valores van como literales JSON (nunca
 * texto del sitio interpolado); solo mismo origen y sin seguir a otros hosts.
 */
export function fetchScript(job: BrowserJob): string {
  const id = JSON.stringify(job.id);
  return `(function(){var post=function(m){m.kind="rn-browser-fetch";m.id=${id};window.ReactNativeWebView.postMessage(JSON.stringify(m));};
fetch(${JSON.stringify(job.url)},{method:"GET",headers:${JSON.stringify(job.headers)},credentials:"same-origin",redirect:"follow"})
.then(function(r){return r.text().then(function(t){post({status:r.status,contentType:r.headers.get("content-type")||"",url:r.url,body:t.slice(0,${BROWSER_FETCH_MAX_BODY})});});})
.catch(function(e){post({error:String(e)});});})();true;`;
}

/** Script que informa el título del documento base (para saber si sigue en el reto). */
export const TITLE_SCRIPT = `window.ReactNativeWebView.postMessage(JSON.stringify({kind:"rn-browser-title",title:String(document.title)}));true;`;

/** Título informado por `TITLE_SCRIPT`, o `null` si el mensaje es otro. */
export function parseTitle(raw: string): string | null {
  try {
    const data = JSON.parse(raw) as { kind?: unknown; title?: unknown };
    return data.kind === "rn-browser-title" && typeof data.title === "string" ? data.title : null;
  } catch {
    return null;
  }
}

function asResponse(
  status: number,
  headers: Record<string, string>,
  url: string | undefined,
  body: string,
): HttpResponse {
  return {
    status,
    headers,
    ...(url === undefined ? {} : { url }),
    text: async () => body,
    // Solo texto: un binario (p. ej. `.nozomi`) no pasa por esta vía.
    bytes: async () => utf8Encode(body),
  };
}

/**
 * Envuelve la `Http` de los módulos: si un GET recibe el reto de Cloudflare, lo
 * repite por el WebView; si el WebView tampoco puede, devuelve la respuesta original
 * (el módulo la tipa como `BLOCKED` y la app ofrece la verificación visible de F100).
 */
export function withBrowserFallback(http: Http, browser: BrowserFetchController): Http {
  return {
    async request(url: string, init?: HttpRequest): Promise<HttpResponse> {
      const response = await http.request(url, init);
      const method = (init?.method ?? "GET").toUpperCase();
      if (method !== "GET" || !url.startsWith("https://")) return response;
      if (response.status !== 403 && response.status !== 503) return response;
      const body = await response.text();
      const original = asResponse(response.status, response.headers, response.url, body);
      if (!isCloudflareChallenge(response.status, response.headers, body)) return original;
      const result = await browser.request(url, init?.headers);
      if (result === null || isCloudflareChallenge(result.status, {}, result.body)) return original;
      // `fetch` sigue redirecciones: una respuesta de otro origen no se entrega al módulo.
      if (result.url !== "" && new URL(result.url).origin !== new URL(url).origin) return original;
      return asResponse(
        result.status,
        { "content-type": result.contentType },
        result.url || url,
        result.body,
      );
    },
  };
}
