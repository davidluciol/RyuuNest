import { describe, expect, it } from "vitest";

import { readerKeyAction, readerKeyFrom } from "../../src/screens/reader/tv/readerKeys";

/**
 * F23 — lector solo con control remoto (RF-25, AC-9): arriba/abajo desplazan en vertical o
 * cambian de página en paginado; izquierda/derecha cambian de página (invertidas en D→I); OK
 * muestra u oculta los controles; Atrás sale (lo da el sistema). Con los controles visibles, las
 * flechas y OK son del foco nativo, que recorre los botones de las barras.
 */
describe("readerKeyFrom", () => {
  it("traduce el D-pad nativo (onHWKeyEvent) y las teclas del navegador", () => {
    expect(readerKeyFrom("down")).toBe("down");
    expect(readerKeyFrom("select")).toBe("select");
    expect(readerKeyFrom("ArrowLeft")).toBe("left");
    expect(readerKeyFrom("ArrowRight")).toBe("right");
    expect(readerKeyFrom("ArrowUp")).toBe("up");
    expect(readerKeyFrom("Enter")).toBe("select");
  });

  it("ignora el resto (foco, multimedia, letras)", () => {
    expect(readerKeyFrom("focus")).toBeNull();
    expect(readerKeyFrom("playPause")).toBeNull();
    expect(readerKeyFrom("a")).toBeNull();
  });
});

describe("readerKeyAction con los controles ocultos", () => {
  it("vertical: arriba y abajo desplazan; los lados cambian de página", () => {
    expect(readerKeyAction("down", "vertical", false)).toBe("scrollDown");
    expect(readerKeyAction("up", "vertical", false)).toBe("scrollUp");
    expect(readerKeyAction("right", "vertical", false)).toBe("next");
    expect(readerKeyAction("left", "vertical", false)).toBe("previous");
  });

  it("paginado I→D: abajo y derecha avanzan; arriba e izquierda retroceden", () => {
    expect(readerKeyAction("down", "paged-ltr", false)).toBe("next");
    expect(readerKeyAction("right", "paged-ltr", false)).toBe("next");
    expect(readerKeyAction("up", "paged-ltr", false)).toBe("previous");
    expect(readerKeyAction("left", "paged-ltr", false)).toBe("previous");
  });

  it("paginado D→I: los lados se invierten como las zonas táctiles", () => {
    expect(readerKeyAction("left", "paged-rtl", false)).toBe("next");
    expect(readerKeyAction("right", "paged-rtl", false)).toBe("previous");
    expect(readerKeyAction("down", "paged-rtl", false)).toBe("next");
  });

  it("OK muestra los controles en cualquier modo", () => {
    expect(readerKeyAction("select", "vertical", false)).toBe("toggleControls");
    expect(readerKeyAction("select", "paged-ltr", false)).toBe("toggleControls");
  });
});

describe("readerKeyAction con los controles visibles", () => {
  it("deja las flechas y OK al foco nativo de las barras", () => {
    for (const key of ["up", "down", "left", "right", "select"] as const) {
      expect(readerKeyAction(key, "vertical", true)).toBeNull();
      expect(readerKeyAction(key, "paged-ltr", true)).toBeNull();
    }
  });
});
