import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
type Item = { $: Record<string, string> };
type Manifest = {
  manifest: {
    "uses-feature"?: Item[];
    application: { activity: { $: Record<string, string>; "intent-filter"?: { action?: Item[]; category?: Item[] }[] }[] }[];
  };
};
const { addTvLauncher } = require("../../plugins/withAndroidTv.js") as {
  addTvLauncher: (manifest: Manifest) => Manifest;
};

// Forma mínima del AndroidManifest que genera el prebuild de Expo.
function manifest(): Manifest {
  return {
    manifest: {
      application: [
        {
          activity: [
            {
              $: { "android:name": ".MainActivity" },
              "intent-filter": [
                {
                  action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
                  category: [{ $: { "android:name": "android.intent.category.LAUNCHER" } }],
                },
              ],
            },
          ],
        },
      ],
    },
  };
}

const names = (items: Item[] | undefined) => (items ?? []).map((item) => item.$["android:name"]);

describe("withAndroidTv (F22: la app sale en el lanzador de Android TV)", () => {
  it("añade LEANBACK_LAUNCHER al filtro MAIN/LAUNCHER de la actividad principal", () => {
    const out = addTvLauncher(manifest());
    const filter = out.manifest.application[0]?.activity[0]?.["intent-filter"]?.[0];
    expect(names(filter?.category)).toEqual([
      "android.intent.category.LAUNCHER",
      "android.intent.category.LEANBACK_LAUNCHER",
    ]);
  });

  it("declara leanback y pantalla táctil como opcionales (el teléfono sigue igual)", () => {
    const features = addTvLauncher(manifest()).manifest["uses-feature"] ?? [];
    for (const name of ["android.software.leanback", "android.hardware.touchscreen"]) {
      const feature = features.find((item) => item.$["android:name"] === name);
      expect(feature?.$["android:required"]).toBe("false");
    }
  });

  it("es idempotente (prebuild repetido)", () => {
    const out = addTvLauncher(addTvLauncher(manifest()));
    expect(out.manifest["uses-feature"]).toHaveLength(2);
    expect(out.manifest.application[0]?.activity[0]?.["intent-filter"]?.[0]?.category).toHaveLength(2);
  });
});
