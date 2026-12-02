/** Máximo de tarjetas completas por fila de un carrusel o cuadrícula (#212). */
export const MAX_CARD_COLUMNS = 4;

export interface CardCapacityInput {
  /** Ancho útil del contenedor (sin márgenes). */
  available: number;
  /** Separación entre tarjetas. */
  gap: number;
  /** Ancho mínimo en el que el contenido de ese tipo de tarjeta se lee entero. */
  minCardWidth: number;
  max?: number;
}

/** Cuántas tarjetas completas caben (1 a `max`), por ancho útil y no por modelo de dispositivo. */
export function cardCapacity({ available, gap, minCardWidth, max = MAX_CARD_COLUMNS }: CardCapacityInput): number {
  if (!(available > 0) || !(minCardWidth > 0)) return 1;
  const fit = Math.floor((available + gap) / (minCardWidth + gap));
  return Math.min(max, Math.max(1, fit));
}

/** Fracción de tarjeta que asoma al final de un carrusel que se desliza (affordance, #212). */
const CAROUSEL_PEEK = 0.4;
/** Trozo mínimo de la siguiente tarjeta que ya se considera «asoma» sin estirar. */
const CAROUSEL_PEEK_MIN = 0.25;
/** Por encima de esto la siguiente casi cabe y parece un recorte por error: se estira. */
const CAROUSEL_PEEK_MAX = 0.75;

/**
 * Ancho de tarjeta de un carrusel horizontal: si caben todas, el mínimo (sin estirar); si no, se
 * reparte el espacio para que la siguiente asome a medias y se vea que hay más. Nunca baja del mínimo.
 */
export function carouselCardWidth({
  available,
  gap,
  minCardWidth,
  itemCount,
  max = MAX_CARD_COLUMNS,
}: CardCapacityInput & { itemCount: number }): number {
  const fit = cardCapacity({ available, gap, minCardWidth, max });
  if (itemCount <= fit) return minCardWidth;
  // Trozo visible de la siguiente a ancho mínimo (fracción de tarjeta); entre MIN y MAX ya sirve de pista.
  const visible = (available - fit * (minCardWidth + gap)) / minCardWidth;
  if (fit < max && visible >= CAROUSEL_PEEK_MIN && visible <= CAROUSEL_PEEK_MAX) return minCardWidth;
  // Si no, se estira lo justo para que asome CAROUSEL_PEEK (una tarjeta menos si estaba al ras).
  const whole = fit < max && visible < CAROUSEL_PEEK_MIN ? Math.max(1, fit - 1) : fit;
  return Math.max(minCardWidth, (available - gap * whole) / (whole + CAROUSEL_PEEK));
}

/** Ancho de cada tarjeta cuando caben `capacity` en `available`. */
export function cardWidth(available: number, gap: number, capacity: number): number {
  return (available - gap * (capacity - 1)) / capacity;
}
