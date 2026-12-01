import type { Http, HttpResponse } from "@ryuunest/core";
import { describe, expect, it } from "vitest";

import {
  APP_UPDATE_ENABLED_SETTING,
  RELEASES_API_URL,
  checkAppUpdate,
  markAppUpdateNotified,
  parseRelease,
  type SettingStore,
} from "../../src/data/appUpdate";
import { pickNotice } from "../../src/navigation/updateNoticeLogic";

/** #207 — aviso de APK nueva (RNF-5: solo `releases/latest` del repo, como mucho una vez al día). */

const PAGE = "https://github.com/davidluciol/RyuuNest/releases/tag/v1.2.0";
const DAY = 24 * 60 * 60 * 1000;

function memory(): SettingStore {
  const values = new Map<string, string>();
  return {
    get: async (key) => values.get(key),
    set: async (key, value) => void values.set(key, value),
  };
}

function github(body: unknown, status = 200) {
  const urls: string[] = [];
  const http: Http = {
    async request(url) {
      urls.push(url);
      return { status, headers: {}, text: async () => JSON.stringify(body) } as HttpResponse;
    },
  };
  return { http, urls };
}

const release = { tag_name: "v1.2.0", html_url: PAGE };

describe("parseRelease", () => {
  it("acepta una versión semver con la página del release del propio repo", () => {
    expect(parseRelease(release)).toEqual({ version: "1.2.0", url: PAGE });
  });

  it("rechaza una URL ajena, un tag raro o basura", () => {
    for (const bad of [
      { tag_name: "v1.2.0", html_url: "https://otro.test/releases/tag/v1.2.0" },
      { tag_name: "v1.2.0", html_url: "http://github.com/davidluciol/RyuuNest/releases/tag/v1.2.0" },
      { tag_name: "ultima", html_url: PAGE },
      null,
      "texto",
    ]) {
      expect(parseRelease(bad)).toBeNull();
    }
  });
});

describe("checkAppUpdate", () => {
  const base = { currentVersion: "1.1.0", now: () => 10 * DAY };

  it("avisa si el release es más nuevo y pide solo la URL permitida", async () => {
    const { http, urls } = github(release);
    expect(await checkAppUpdate({ ...base, http, store: memory() })).toEqual({
      status: "available",
      version: "1.2.0",
      url: PAGE,
    });
    expect(urls).toEqual([RELEASES_API_URL]);
  });

  it("misma versión o anterior: al día", async () => {
    for (const currentVersion of ["1.2.0", "2.0.0"]) {
      const { http } = github(release);
      expect(
        await checkAppUpdate({ ...base, currentVersion, http, store: memory() }),
      ).toEqual({ status: "current" });
    }
  });

  it("automática: una consulta al día; a mano se consulta siempre", async () => {
    const store = memory();
    const { http, urls } = github(release);
    await checkAppUpdate({ ...base, http, store });
    expect(await checkAppUpdate({ ...base, http, store })).toEqual({ status: "skipped" });
    await checkAppUpdate({ ...base, http, store, manual: true });
    await checkAppUpdate({ ...base, now: () => 11 * DAY, http, store });
    expect(urls).toHaveLength(3);
  });

  it("apagada en Ajustes no sale ninguna petición automática", async () => {
    const store = memory();
    await store.set(APP_UPDATE_ENABLED_SETTING, "false");
    const { http, urls } = github(release);
    expect(await checkAppUpdate({ ...base, http, store })).toEqual({ status: "skipped" });
    expect(urls).toEqual([]);
    expect((await checkAppUpdate({ ...base, http, store, manual: true })).status).toBe("available");
  });

  it("cada versión se anuncia una sola vez", async () => {
    const store = memory();
    const { http } = github(release);
    await markAppUpdateNotified(store, "1.2.0");
    expect(await checkAppUpdate({ ...base, http, store })).toEqual({ status: "skipped" });
  });

  it("sin red o con respuesta mala no rompe; sin red se reintenta en el siguiente arranque", async () => {
    const store = memory();
    const offline: Http = { request: async () => Promise.reject(new Error("sin red")) };
    expect(await checkAppUpdate({ ...base, http: offline, store })).toEqual({ status: "error" });
    const { http, urls } = github({ message: "rate limit" }, 403);
    expect(await checkAppUpdate({ ...base, http, store })).toEqual({ status: "error" });
    expect(urls).toHaveLength(1);
  });
});

describe("pickNotice · un aviso a la vez", () => {
  const app = { version: "1.2.0", url: PAGE };

  it("mientras no se sabe si hay APK no sale nada", () => {
    expect(pickNotice({ app: undefined, appClosed: false, modules: 2, modulesClosed: false })).toBeNull();
  });

  it("primero la APK; al cerrarla, los módulos, y estos una vez", () => {
    const state = { app, appClosed: false, modules: 2, modulesClosed: false };
    expect(pickNotice(state)).toEqual({ kind: "app", release: app });
    expect(pickNotice({ ...state, appClosed: true })).toEqual({ kind: "modules", count: 2 });
    expect(pickNotice({ ...state, appClosed: true, modulesClosed: true })).toBeNull();
    expect(pickNotice({ app: null, appClosed: false, modules: 0, modulesClosed: false })).toBeNull();
  });
});
