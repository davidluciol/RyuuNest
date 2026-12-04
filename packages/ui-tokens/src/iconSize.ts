/**
 * Tamaños de icono (lucide) fuera de la barra inferior y la cabecera (F74): chevrones y marcas
 * pequeñas (`sm`), chevrones de acción (`md`) y iconos de fila o de campo (`lg`). Ningún
 * componente escribe `size={N}`: el lint de diseño lo marca.
 */
export const iconSize = {
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
} as const;

export type IconSizeToken = keyof typeof iconSize;
