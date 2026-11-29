import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const eas = JSON.parse(readFileSync(new URL("../eas.json", import.meta.url), "utf8")) as {
  build: Record<string, { extends?: string; android?: Record<string, string> }>;
};

describe("perfiles de EAS por arquitectura", () => {
  it("«preview» sigue siendo el APK universal", () => {
    expect(eas.build["preview"]?.android).toEqual({ buildType: "apk" });
  });

  it.each([
    ["preview-arm64", "arm64-v8a"],
    ["preview-armv7", "armeabi-v7a"],
  ])("%s compila solo %s y hereda canal y distribución", (profile, abi) => {
    expect(eas.build[profile]?.extends).toBe("preview");
    expect(eas.build[profile]?.android?.["gradleCommand"]).toBe(
      `:app:assembleRelease -PreactNativeArchitectures=${abi}`,
    );
  });
});
