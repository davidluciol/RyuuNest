import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/** G3/T05 — el panel del tope de imágenes vive en Diagnóstico y solo en desarrollo. */
describe("panel del tope de imágenes en Diagnóstico (T05)", () => {
  const source = readFileSync(
    fileURLToPath(new URL("../src/screens/settings/diagnostics/DiagnosticsScreen.tsx", import.meta.url)),
    "utf8",
  );

  it("solo se monta si Metro define __DEV__", () => {
    expect(source).toContain("__DEV__?: boolean }).__DEV__ === true");
    expect(source.match(/<ImageCapPanel \/>/g)).toHaveLength(1);
    expect(source).toContain("isDev ? <ImageCapPanel /> : null");
  });
});
