import { describe, expect, it } from "vitest";

import { iconSize } from "../src";

/** F74 — tamaños de icono (lucide) fuera de la barra y la cabecera: una escala corta, sin literales. */
describe("iconSize", () => {
  it("tiene cuatro pasos crecientes: sm, md, lg y xl", () => {
    expect(iconSize).toEqual({ sm: 14, md: 16, lg: 20, xl: 24 });
    expect(iconSize.sm).toBeLessThan(iconSize.md);
    expect(iconSize.md).toBeLessThan(iconSize.lg);
    expect(iconSize.lg).toBeLessThan(iconSize.xl);
  });
});
