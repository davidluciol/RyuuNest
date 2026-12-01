/** #210 — secciones de «Conoce tu guarida». */
export const TOUR_SECTIONS = [
  "home",
  "library",
  "discover",
  "sources",
  "settings",
  "reader",
] as const;

/**
 * Capturas empaquetadas por sección (las toma el humano; ver `assets/onboarding/README.md`).
 * Se añaden con `import`, nunca con una URL (RNF-5). Sin ella se muestra el dragón marcador.
 */
export const TOUR_SHOTS: Partial<Record<(typeof TOUR_SECTIONS)[number], number>> = {};
