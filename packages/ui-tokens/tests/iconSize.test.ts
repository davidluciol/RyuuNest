import { describe, expect, it } from "vitest";

import { iconSize } from "../src";

/** F74 — tamaños de icono (lucide) fuera de la barra y la cabecera: una escala corta, sin literales. */
describe("iconSize", () => {
  it("tiene tres pasos crecientes: sm, md y lg", () => {
    expect(iconSize).toEqual({ sm: 14, md: 16, lg: 20 });
    expect(iconSize.sm).toBeLessThan(iconSize.md);
    expect(iconSize.md).toBeLessThan(iconSize.lg);
  });
});
