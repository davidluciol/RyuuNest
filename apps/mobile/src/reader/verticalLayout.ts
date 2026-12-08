import type { PageWindow } from "@ryuunest/core";

import { pageAspect } from "./readerLayout";

/**
 * F18 — geometría del modo vertical continuo (SPEC §9). Lógica pura: la pantalla solo pinta lo
 * que decide este módulo y lo que declara `ReaderState.window` (T27).
 */

/**
 * Altura de una página al ancho dado, **entera**: el desplazamiento del navegador va a píxeles
 * enteros, y un borde de página fraccionario (p. ej. 1331,25) dejaba el scroll en 1331 y el lector
 * en la página anterior.
 */
export function pageHeightFor(width: number, aspect: number): number {
  return Math.round(width / aspect);
}

/** Altura de cada página al ancho dado; las no medidas usan la relación típica 2:3. */
export function pageHeights(
  width: number,
  count: number,
  aspects: Readonly<Record<number, number>>,
): number[] {
  return Array.from({ length: count }, (_value, index) =>
    width <= 0 ? 0 : pageHeightFor(width, aspects[index] ?? pageAspect(undefined, undefined)),
  );
}

/** Desplazamiento vertical del borde superior de una página. */
export function pageOffset(heights: readonly number[], index: number): number {
  let offset = 0;
  for (let i = 0; i < index && i < heights.length; i += 1) offset += heights[i] as number;
  return offset;
}

/** Página que cubre el borde superior en `offset`; la última si se pasa del final. */
export function pageAtOffset(heights: readonly number[], offset: number): number | null {
  if (heights.length === 0) return null;
  let top = 0;
  for (let index = 0; index < heights.length; index += 1) {
    top += heights[index] as number;
    if (offset < top) return index;
  }
  return heights.length - 1;
}

/**
 * Página que se está leyendo. Al llegar al fondo es la última aunque el borde superior no la
 * alcance (última página más corta que la pantalla): si no, el capítulo nunca se marca leído (#181).
 */
export function visiblePage(
  heights: readonly number[],
  offset: number,
  atEnd: boolean,
): number | null {
  if (heights.length === 0) return null;
  return atEnd ? heights.length - 1 : pageAtOffset(heights, offset);
}

/** ¿Se mantiene decodificada esta imagen? Solo dentro de la ventana del núcleo (SPEC §9). */
export function shouldMountImage(index: number, window: PageWindow | null): boolean {
  return window !== null && index >= window.from && index <= window.to;
}

/**
 * Acumula las compensaciones de desplazamiento hasta el siguiente cuadro. Si dos páginas de
 * arriba terminan de cargar antes de que el navegador entregue el evento de scroll, cada una
 * calcularía su compensación sobre un desplazamiento viejo y una se perdería: aquí se suman y se
 * aplican juntas, una sola vez.
 */
export function createScrollAnchor(): { add: (delta: number) => void; take: () => number } {
  let pending = 0;
  return {
    add(delta) {
      pending += delta;
    },
    take() {
      const delta = pending;
      pending = 0;
      return delta;
    },
  };
}

/**
 * Cuánto hay que mover el desplazamiento cuando una página **por encima** de la visible cambia de
 * alto al terminar de cargar, para que lo que se está leyendo no se mueva.
 */
export function anchorDelta(change: {
  changedIndex: number;
  currentPage: number;
  previousHeight: number;
  nextHeight: number;
}): number {
  return change.changedIndex < change.currentPage ? change.nextHeight - change.previousHeight : 0;
}

/**
 * Páginas que tocan desde una pantalla por encima hasta dos por debajo de lo visible (SPEC §9). La
 * ventana del núcleo cuenta páginas; con tiras de 800×15000 eso eran ~280 MB decodificados y la GPU
 * volvía a subirlos en cada cuadro.
 */
export function nearViewport(
  heights: readonly number[],
  offset: number,
  viewport: number,
): PageWindow | null {
  let from = -1;
  let to = -1;
  let top = 0;
  heights.forEach((height, index) => {
    if (height > 0 && top < offset + 3 * viewport && top + height > offset - viewport) {
      if (from < 0) from = index;
      to = index;
    }
    top += height;
  });
  return from < 0 ? null : { from, to };
}
