import { describe, expect, it } from "vitest";

import { cardCapacity, cardWidth, carouselCardWidth } from "../../src/components/cardCapacity";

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

/** #212 — carrusel: si sobran tarjetas, la siguiente asoma a medias para avisar de que se desliza. */
describe("carouselCardWidth", () => {
  const base = { gap: 12, minCardWidth: 128 };

  it("sin desbordar (caben todas) deja el ancho mínimo y no estira", () => {
    expect(carouselCardWidth({ ...base, available: 500, itemCount: 3 })).toBe(128);
  });

  it("al desbordar, asoma parte de la siguiente y nunca baja del mínimo", () => {
    for (const available of [200, 332, 360, 412, 700, 1200]) {
      const width = carouselCardWidth({ ...base, available, itemCount: 20 });
      expect(width).toBeGreaterThanOrEqual(128);
      const whole = Math.floor((available + 12) / (width + 12));
      // lo que queda tras las tarjetas completas es un trozo visible de la siguiente, no cero
      expect(available - whole * (width + 12) + 12).toBeGreaterThan(0);
      expect(available - whole * (width + 12) + 12).toBeLessThan(width + 12);
    }
  });

  it("si a ancho mínimo ya asoma un trozo de la siguiente, no estira", () => {
    expect(carouselCardWidth({ ...base, available: 328, itemCount: 12 })).toBe(128);
  });

  it("si a ancho mínimo la siguiente casi cabe (parece un recorte), estira para que asome claramente", () => {
    expect(carouselCardWidth({ ...base, available: 394, itemCount: 12 })).toBeGreaterThan(150);
  });

  it("un contenedor más estrecho que una tarjeta da el mínimo", () => {
    expect(carouselCardWidth({ ...base, available: 90, itemCount: 5 })).toBe(128);
    expect(carouselCardWidth({ ...base, available: 0, itemCount: 5 })).toBe(128);
  });
});
