import { describe, expect, it } from "vitest";

import {
  anchorDelta,
  createScrollAnchor,
  nearViewport,
  pageHeightFor,
  pageAtOffset,
  pageHeights,
  pageOffset,
  shouldMountImage,
  visiblePage,
} from "../../src/reader/verticalLayout";

/**
 * F18 — geometría del modo vertical continuo (SPEC §9): cada página ocupa su altura (conocida
 * tras cargar, estimada antes) y solo se montan las imágenes de la ventana que declara el
 * núcleo (`ReaderState.window`); el resto son huecos del mismo alto.
 */

const WIDTH = 400;

describe("pageHeights", () => {
  it("usa la relación de aspecto de cada página; sin medir, la típica 2:3", () => {
    expect(pageHeights(WIDTH, 3, { 1: 1 })).toEqual([600, 400, 600]);
  });

  it("las alturas son enteras: el scroll del navegador va a píxeles enteros y un borde de página fraccionario dejaba la página anterior", () => {
    expect(pageHeightFor(426, 0.64)).toBe(666);
    expect(pageHeights(426, 2, { 0: 0.64 })).toEqual([666, 639]);
    for (const height of pageHeights(426, 3, { 0: 0.64, 1: 0.7, 2: 0.55 })) {
      expect(Number.isInteger(height)).toBe(true);
    }
  });

  it("sin ancho (aún sin layout) no hay alturas", () => {
    expect(pageHeights(0, 2, {})).toEqual([0, 0]);
  });
});

describe("pageOffset / pageAtOffset", () => {
  const heights = [600, 400, 600];

  it("el desplazamiento de una página es la suma de las alturas anteriores", () => {
    expect(pageOffset(heights, 0)).toBe(0);
    expect(pageOffset(heights, 1)).toBe(600);
    expect(pageOffset(heights, 2)).toBe(1000);
  });

  it("la página en un desplazamiento es la que cubre su borde superior", () => {
    expect(pageAtOffset(heights, 0)).toBe(0);
    expect(pageAtOffset(heights, 599)).toBe(0);
    expect(pageAtOffset(heights, 600)).toBe(1);
    expect(pageAtOffset(heights, 1000)).toBe(2);
  });

  it("más allá del final cae en la última página; sin páginas no hay ninguna", () => {
    expect(pageAtOffset(heights, 99_999)).toBe(2);
    expect(pageAtOffset([], 10)).toBeNull();
  });
});

describe("shouldMountImage", () => {
  it("solo monta las imágenes dentro de la ventana del núcleo, extremos incluidos", () => {
    const window = { from: 3, to: 7 };

    expect([2, 3, 5, 7, 8].map((index) => shouldMountImage(index, window))).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
  });

  it("sin ventana (aún sin modo) no se monta nada", () => {
    expect(shouldMountImage(0, null)).toBe(false);
  });
});

describe("anchorDelta", () => {
  it("si una página por encima de la visible cambia de alto, hay que compensar el desplazamiento", () => {
    expect(
      anchorDelta({ changedIndex: 1, currentPage: 3, previousHeight: 600, nextHeight: 450 }),
    ).toBe(-150);
  });

  it("si cambia la visible o una posterior no se compensa nada", () => {
    expect(
      anchorDelta({ changedIndex: 3, currentPage: 3, previousHeight: 600, nextHeight: 450 }),
    ).toBe(0);
    expect(
      anchorDelta({ changedIndex: 5, currentPage: 3, previousHeight: 600, nextHeight: 450 }),
    ).toBe(0);
  });
});

describe("createScrollAnchor (compensaciones que no se pierden)", () => {
  it("varias páginas de arriba que cargan antes del siguiente cuadro suman sus compensaciones", () => {
    const anchor = createScrollAnchor();
    anchor.add(26.625);
    anchor.add(26.625);

    expect(anchor.take()).toBe(53.25);
  });

  it("tras tomarla queda en cero: el segundo cuadro no compensa dos veces", () => {
    const anchor = createScrollAnchor();
    anchor.add(10);
    anchor.take();

    expect(anchor.take()).toBe(0);
  });

  it("una compensación negativa (una página de arriba que encoge) resta", () => {
    const anchor = createScrollAnchor();
    anchor.add(30);
    anchor.add(-12);

    expect(anchor.take()).toBe(18);
  });
});

describe("visiblePage", () => {
  // #181: con la última página más corta que la pantalla, el borde superior nunca la alcanza.
  const heights = [2000, 2000, 300];

  it("al llegar al fondo cuenta como leída la última página aunque el borde superior no llegue", () => {
    expect(visiblePage(heights, 3500, true)).toBe(2);
  });

  it("sin llegar al fondo, es la página bajo el borde superior", () => {
    expect(visiblePage(heights, 3500, false)).toBe(1);
    expect(visiblePage([], 0, true)).toBeNull();
  });
});

describe("nearViewport", () => {
  const SCREEN = 800;

  it("con tiras largas deja decodificada solo la que se ve, o dos en el cambio", () => {
    const strips = [20000, 20000, 20000, 20000];
    expect(nearViewport(strips, 30000, SCREEN)).toEqual({ from: 1, to: 1 });
    expect(nearViewport(strips, 39000, SCREEN)).toEqual({ from: 1, to: 2 });
  });

  it("con páginas normales cubre una pantalla arriba y dos abajo", () => {
    const pages = Array.from({ length: 10 }, () => 600);
    expect(nearViewport(pages, 3000, SCREEN)).toEqual({ from: 3, to: 8 });
    expect(nearViewport(pages, 0, SCREEN)).toEqual({ from: 0, to: 3 });
  });

  it("sin páginas o sin medir todavía, ninguna", () => {
    expect(nearViewport([], 0, SCREEN)).toBeNull();
    expect(nearViewport([0, 0], 0, SCREEN)).toBeNull();
  });
});
