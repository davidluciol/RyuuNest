import Constants from "expo-constants";
import { Platform } from "react-native";
import { createFetchHttp } from "@ryuunest/core";

import { openAppDatabase } from "./appDatabase";
import {
  APP_UPDATE_ENABLED_SETTING,
  checkAppUpdate,
  markAppUpdateNotified,
  type AppUpdateResult,
  type SettingStore,
} from "./appUpdate";

/** #207 — conexión con el dispositivo. La APK solo existe para Android móvil (ni web ni TV). */
export const SUPPORTS_APP_UPDATE = Platform.OS === "android" && !Platform.isTV;

export const APP_VERSION = Constants.expoConfig?.version ?? "";

const store: SettingStore = {
  async get(key) {
    const driver = await openAppDatabase();
    const row = await driver?.get<{ value: string }>("SELECT value FROM setting WHERE key = ?", [
      key,
    ]);
    return row?.value;
  },
  async set(key, value) {
    const driver = await openAppDatabase();
    await driver?.run(
      "INSERT INTO setting (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
      [key, value],
    );
  },
};

export function checkForAppUpdate(manual = false): Promise<AppUpdateResult> {
  return checkAppUpdate({
    http: createFetchHttp(),
    store,
    currentVersion: APP_VERSION,
    now: () => Date.now(),
    manual,
  });
}

export const rememberNotified = (version: string) => markAppUpdateNotified(store, version);

export async function isAutoCheckEnabled(): Promise<boolean> {
  return (await store.get(APP_UPDATE_ENABLED_SETTING)) !== "false";
}

export const setAutoCheckEnabled = (on: boolean) =>
  store.set(APP_UPDATE_ENABLED_SETTING, on ? "true" : "false");
