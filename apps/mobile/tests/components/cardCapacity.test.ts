import { describe, expect, it } from "vitest";

import { cardCapacity, cardWidth } from "../../src/components/cardCapacity";

/** #212 — cuántas tarjetas completas caben, por ancho útil y ancho mínimo legible (sin modelos de teléfono). */
describe("cardCapacity", () => {
  const base = { gap: 12, minCardWidth: 160 };

  it("espacio estrecho: una tarjeta", () => {
    expect(cardCapacity({ ...base, available: 200 })).toBe(1);
    expect(cardCapacity({ ...base, available: 331 })).toBe(1);
  });

  it("justo en el límite pasa a dos, tres y cuatro", () => {
    expect(cardCapacity({ ...base, available: 332 })).toBe(2);
    expect(cardCapacity({ ...base, available: 504 })).toBe(3);
    expect(cardCapacity({ ...base, available: 676 })).toBe(4);
  });

  it("nunca pasa del máximo, aunque sobre espacio", () => {
    expect(cardCapacity({ ...base, available: 5000 })).toBe(4);
    expect(cardCapacity({ ...base, available: 5000, max: 3 })).toBe(3);
  });

  it("un ancho no válido o menor que la tarjeta da 1, nunca 0", () => {
    expect(cardCapacity({ ...base, available: 0 })).toBe(1);
    expect(cardCapacity({ ...base, available: Number.NaN })).toBe(1);
    expect(cardCapacity({ ...base, available: 100 })).toBe(1);
  });

  it("el texto grande sube el ancho mínimo y baja la capacidad", () => {
    expect(cardCapacity({ gap: 12, minCardWidth: 160, available: 504 })).toBe(3);
    expect(cardCapacity({ gap: 12, minCardWidth: 240, available: 504 })).toBe(2);
  });
});

describe("cardWidth", () => {
  it("reparte el ancho útil entre las tarjetas y los huecos", () => {
    expect(cardWidth(504, 12, 3)).toBe(160);
    expect(cardWidth(200, 12, 1)).toBe(200);
  });
});
