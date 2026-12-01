import { radii, spacing, touchTarget, activeColors } from "@ryuunest/ui-tokens";

import { t } from "../i18n";

/**
 * F13 — reglas de la tarjeta de carpeta ("Tesoros Guardados", SPEC §11.10,
 * V1/V4/V6): fondo `surface`, radio 12, borde `border`, icono monocromo
 * `text-secondary` en cuadrado de 36 px (V4: un icono por significado, sin
 * color distinto por carpeta), contador de obras en pill `elevated`, nombre
 * en `text-primary` y descripción en `text-secondary`. Área táctil mínima
 * de 48 dp (RNF-7). Un solo acceso a carpetas por pantalla (V6).
 * **Sin sombra** (RNF-12).
 */

const colors = activeColors;

/** #212: ancho mínimo para leer el nombre (hasta dos líneas) junto al icono; define cuántas caben por fila. */
export const FOLDER_CARD_MIN_WIDTH = 160;

/** Tamaño del cuadrado del icono de carpeta (36 px, múltiplo de 4). */
export const FOLDER_CARD_ICON_SIZE = 36;

export interface FolderCardStyleShape {
  backgroundColor: string;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  padding: number;
  gap: number;
  minHeight: number;
  iconBorderRadius: number;
  elevation: number;
  shadowOpacity: number;
}

/**
 * Estilo del contenedor de la tarjeta de carpeta. `selected` (F52) usa el mismo trato que un
 * chip seleccionado: fondo `badgeBg` y borde `accent`.
 */
export function folderCardStyle(selected = false): FolderCardStyleShape {
  return {
    backgroundColor: selected ? colors.badgeBg : colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: selected ? colors.accent : colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: touchTarget.min,
    iconBorderRadius: radii.control,
    elevation: 0,
    shadowOpacity: 0,
  };
}

/**
 * Contenedor de la tarjeta: crece con su contenido. Con `flex: 1` (flexBasis 0) dentro de la fila
 * que se desplaza se quedaba en `minHeight` y el icono y el nombre se salían de la tarjeta.
 */
export function folderCardContainer(): { flexGrow: number; flexShrink: number } {
  return { flexGrow: 1, flexShrink: 0 };
}

export interface FolderCardColors {
  /** Nombre de la carpeta (Manrope, `title-lg`). */
  name: string;
  /** Descripción/subtítulo (Inter, `body-sm`). */
  description: string;
  /** Icono de carpeta (V4: monocromo, mismo color siempre). */
  icon: string;
  /** Fondo del cuadrado del icono. */
  iconBackground: string;
  /** Fondo del contador de obras (pill). */
  countBackground: string;
  /** Texto del contador de obras. */
  countText: string;
}

/** Paleta de la tarjeta de carpeta (neutros, V1/V4). */
export function folderCardColors(): FolderCardColors {
  return {
    name: colors.textPrimary,
    description: colors.textSecondary,
    icon: colors.textSecondary,
    iconBackground: colors.elevated,
    countBackground: colors.elevated,
    countText: colors.textSecondary,
  };
}

/** F75: «Favoritos» = estrella, «Gemas» = gema, las del usuario = carpeta (V4, mismo color). */
export function folderCardIcon(kind: "gems" | "favorites" | undefined): "gem" | "star" | "folder" {
  if (kind === "gems") return "gem";
  return kind === "favorites" ? "star" : "folder";
}

/** Contador de la carpeta: «1 obra» / «N obras» (también en «Gestionar»). */
export function folderCountLabel(count: number): string {
  return count === 1 ? t("library.folder.count.one") : t("library.folder.count.other", { count });
}
