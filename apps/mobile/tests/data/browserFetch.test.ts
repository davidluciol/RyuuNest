import { describe, expect, it, vi } from "vitest";

import type { Http, HttpRequest, HttpResponse } from "@ryuunest/core";

import {
  BROWSER_FETCH_ENABLED,
  createBrowserFetchController,
  fetchScript,
  gatedBrowser,
  isCloudflareChallenge,
  parseResult,
  parseTitle,
  withBrowserFallback,
  type BrowserFetchController,
  type BrowserResult,
} from "../../src/data/browserFetch";

const CHALLENGE = "<!DOCTYPE html><html><head><title>Just a moment...</title></head></html>";

function reply(status: number, body: string, headers: Record<string, string> = {}): HttpResponse {
  return { status, headers, text: async () => body, bytes: async () => new Uint8Array() };
}

function nativeHttp(
  response: HttpResponse,
  seen: Array<[string, HttpRequest | undefined]> = [],
): Http {
  return {
    request: async (url, init) => {
      seen.push([url, init]);
      return response;
    },
  };
}

function fakeBrowser(result: BrowserResult | null) {
  const calls: Array<[string, Record<string, string> | undefined]> = [];
  const browser: BrowserFetchController = {
    request: async (url, headers) => {
      calls.push([url, headers]);
      return result;
    },
    receive: () => {},
    subscribe: () => () => {},
    getState: () => ({ origins: [], jobs: [] }),
  };
  return { browser, calls };
}

describe("isCloudflareChallenge", () => {
  it("reconoce la página «Just a moment» y la cabecera cf-mitigated", () => {
    expect(isCloudflareChallenge(403, {}, CHALLENGE)).toBe(true);
    expect(isCloudflareChallenge(503, { "CF-Mitigated": "challenge" }, "")).toBe(true);
  });
  it("no confunde un 403 normal ni un 200", () => {
    expect(isCloudflareChallenge(403, {}, "<h1>Forbidden</h1>")).toBe(false);
    expect(isCloudflareChallenge(200, {}, CHALLENGE)).toBe(false);
  });
});

describe("withBrowserFallback", () => {
  it("repite por el WebView un GET con reto y devuelve su respuesta", async () => {
    const { browser, calls } = fakeBrowser({
      status: 200,
      contentType: "application/json",
      url: "",
      body: '{"ok":1}',
    });
    const http = withBrowserFallback(nativeHttp(reply(403, CHALLENGE)), browser);
    const response = await http.request("https://sitio.test/api?q=1", {
      headers: { Accept: "application/json" },
    });
    expect(calls).toEqual([["https://sitio.test/api?q=1", { Accept: "application/json" }]]);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.url).toBe("https://sitio.test/api?q=1");
    expect(await response.text()).toBe('{"ok":1}');
    expect(new TextDecoder().decode(await response.bytes())).toBe('{"ok":1}');
  });

  it("deja pasar respuestas sin reto, POST y 403 normales sin tocar el WebView", async () => {
    const { browser, calls } = fakeBrowser(null);
    const ok = await withBrowserFallback(nativeHttp(reply(200, "hola")), browser).request(
      "https://s.test/",
    );
    expect(await ok.text()).toBe("hola");
    const post = await withBrowserFallback(nativeHttp(reply(403, CHALLENGE)), browser).request(
      "https://s.test/",
      { method: "POST" },
    );
    expect(post.status).toBe(403);
    const forbidden = await withBrowserFallback(nativeHttp(reply(403, "no")), browser).request(
      "https://s.test/",
    );
    expect(await forbidden.text()).toBe("no");
    expect(calls).toEqual([]);
  });

  it("si el WebView falla o sigue en el reto, devuelve la respuesta original", async () => {
    for (const result of [
      null,
      { status: 403, contentType: "text/html", url: "", body: CHALLENGE },
    ]) {
      const { browser } = fakeBrowser(result);
      const response = await withBrowserFallback(
        nativeHttp(reply(403, CHALLENGE)),
        browser,
      ).request("https://s.test/");
      expect(response.status).toBe(403);
      expect(await response.text()).toBe(CHALLENGE);
    }
  });
});

describe("límites del respaldo", () => {
  it("encendido: el SPEC §6.4 admite el WebView oculto tras la confirmación (#209)", () => {
    expect(BROWSER_FETCH_ENABLED).toBe(true);
  });

  it("sin permiso del usuario para ese host, el WebView no recibe la petición", async () => {
    const { browser, calls } = fakeBrowser({ status: 200, contentType: "", url: "", body: "ok" });
    const gated = gatedBrowser(browser, (host) => host === "s.test");

    await expect(gated.request("https://otro.test/a")).resolves.toBeNull();
    expect(calls).toEqual([]);
    await expect(gated.request("https://s.test/a")).resolves.toMatchObject({ body: "ok" });
  });

  it("descarta una respuesta que acabó en otro origen (redirección)", async () => {
    const { browser } = fakeBrowser({
      status: 200,
      contentType: "text/plain",
      url: "https://otro.test/x",
      body: "ajeno",
    });
    const response = await withBrowserFallback(nativeHttp(reply(403, CHALLENGE)), browser).request(
      "https://s.test/",
    );
    expect(response.status).toBe(403);
    expect(await response.text()).toBe(CHALLENGE);
  });

  it("solo usa el WebView con https", async () => {
    const { browser, calls } = fakeBrowser(null);
    await withBrowserFallback(nativeHttp(reply(403, CHALLENGE)), browser).request("http://s.test/");
    expect(calls).toEqual([]);
  });
});

describe("createBrowserFetchController", () => {
  it("publica origen y petición (solo cabeceras permitidas) y resuelve con el mensaje del WebView", async () => {
    const controller = createBrowserFetchController({ newId: () => "id1" });
    const pending = controller.request("https://sitio.test/a?b=1", {
      Accept: "application/json",
      "User-Agent": "x",
      Cookie: "c=1",
    });
    expect(controller.getState()).toEqual({
      origins: ["https://sitio.test"],
      jobs: [
        {
          id: "id1",
          url: "https://sitio.test/a?b=1",
          origin: "https://sitio.test",
          headers: { Accept: "application/json" },
        },
      ],
    });
    const message = JSON.stringify({
      kind: "rn-browser-fetch",
      id: "id1",
      status: 200,
      contentType: "text/html",
      url: "https://sitio.test/a?b=1",
      body: "<p>",
    });
    controller.receive("https://otro.test", message); // otro origen: se ignora
    controller.receive("https://sitio.test", message);
    await expect(pending).resolves.toEqual({
      status: 200,
      contentType: "text/html",
      url: "https://sitio.test/a?b=1",
      body: "<p>",
    });
    expect(controller.getState().jobs).toEqual([]);
  });

  it("caduca con null y desmonta el origen ocioso", async () => {
    vi.useFakeTimers();
    try {
      const controller = createBrowserFetchController({
        timeoutMs: 100,
        idleMs: 1000,
        newId: () => "id1",
      });
      const pending = controller.request("https://sitio.test/");
      vi.advanceTimersByTime(100);
      await expect(pending).resolves.toBeNull();
      expect(controller.getState().origins).toEqual(["https://sitio.test"]);
      vi.advanceTimersByTime(1000);
      expect(controller.getState().origins).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("mensajes y scripts", () => {
  it("parseResult rechaza mensajes ajenos y acota el cuerpo", () => {
    expect(parseResult("no json")).toBeNull();
    expect(parseResult(JSON.stringify({ kind: "otra", id: "x" }))).toBeNull();
    expect(
      parseResult(JSON.stringify({ kind: "rn-browser-fetch", id: "x", status: "200", body: "" })),
    ).toBeNull();
    expect(
      parseResult(JSON.stringify({ kind: "rn-browser-fetch", id: "x", error: "boom" })),
    ).toEqual({ id: "x", result: null });
  });

  it("parseTitle lee solo su propio mensaje", () => {
    expect(
      parseTitle(JSON.stringify({ kind: "rn-browser-title", title: "Just a moment..." })),
    ).toBe("Just a moment...");
    expect(parseTitle(JSON.stringify({ kind: "rn-browser-fetch", title: "x" }))).toBeNull();
  });

  it("fetchScript mete los valores como literales JSON", () => {
    const script = fetchScript({
      id: 'a"b',
      url: "https://s.test/?q=</script>'",
      origin: "https://s.test",
      headers: { Accept: "x" },
    });
    expect(script).toContain(JSON.stringify("https://s.test/?q=</script>'"));
    expect(script).toContain('m.id="a\\"b"');
    expect(script).toContain('credentials:"same-origin"');
  });
});
