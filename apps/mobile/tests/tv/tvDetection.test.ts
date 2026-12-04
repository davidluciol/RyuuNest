import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * F22 (PR #165, pregunta 4): el primer uso detectaba la TV solo por `userAgent` y en la TV
 * nativa daba falso. Una sola detección (`IS_TV`, con `Platform.isTV`) para todas las pantallas.
 */
const src = path.resolve(import.meta.dirname, "../..", "src");
const source = (file: string) => readFileSync(path.join(src, file), "utf8");

describe("detección de TV única", () => {
  it("el primer uso usa IS_TV y no una heurística propia", () => {
    const home = source("app/(tabs)/index.tsx");
    expect(home).not.toContain("isTvLike");
    expect(home).toMatch(/import \{ IS_TV \} from "..\/..\/tv\/isTv"/);
  });

  it("el shell usa la misma constante", () => {
    expect(source("navigation/ShellNavigator.tsx")).toMatch(/import \{ IS_TV \} from "..\/tv\/isTv"/);
  });
});
