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

/** Ancho de cada tarjeta cuando caben `capacity` en `available`. */
export function cardWidth(available: number, gap: number, capacity: number): number {
  return (available - gap * (capacity - 1)) / capacity;
}
