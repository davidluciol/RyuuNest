import FocusPressable from "./FocusPressable";
import { Text, View } from "react-native";
import { Check, Eye, EyeOff } from "../icons";
import { spacing, touchTarget, typography, activeColors, iconSize } from "@ryuunest/ui-tokens";

import { t } from "../i18n";
import { type ChapterState, chapterRowColors, chapterRowStyle } from "./chapterRowStyles";
import { textStyle } from "./textStyle";
import { themedStyles } from "./themedStyles";

/**
 * F07 — fila de capítulo (SPEC §11.10, V8): alto mínimo 56 px, relleno
 * horizontal 16. Tres estados con **máximo dos señales**: sin leer (texto
 * principal), en curso (marcador ● y porcentaje en `progress`), completado
 * (atenuado y ✓ en `positive`, **sin tachar**).
 */

const colors = activeColors;

export interface ChapterRowProps {
  title: string;
  state?: ChapterState;
  /** Porcentaje 0–100, solo si `state` es "in-progress". */
  percent?: number;
  /** Fecha o grupo (metadato secundario). */
  hint?: string;
  onPress?: () => void;
  /** #208: con él sale el ojo, que marca o desmarca sin abrir el capítulo. */
  onToggleRead?: ((read: boolean) => void) | undefined;
}

export default function ChapterRow({
  title,
  state = "unread",
  percent,
  hint,
  onPress,
  onToggleRead,
}: ChapterRowProps) {
  const rowColors = chapterRowColors(state);
  const read = state === "completed";
  // El icono muestra la acción: ojo abierto marca como visto, tachado lo quita.
  const ToggleIcon = read ? EyeOff : Eye;
  const row = (
    <FocusPressable
      accessibilityRole="button"
      onPress={onPress}
      style={[chapterRowStyle(state), onToggleRead ? styles.flex : null]}
    >
      <View style={styles.row}>
        <View style={styles.textBlock}>
          <Text style={[styles.title, { color: rowColors.text }]}>{title}</Text>
          {state === "in-progress" && typeof percent === "number" ? (
            <Text style={[styles.progress, { color: rowColors.accent }]}>● {percent}%</Text>
          ) : hint ? (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>{hint}</Text>
          ) : null}
        </View>
        {read ? (
          <View accessible accessibilityLabel={t("series.state.completed")}>
            <Check size={iconSize.lg} color={colors.positive} />
          </View>
        ) : null}
      </View>
    </FocusPressable>
  );
  if (!onToggleRead) return row;
  // Hermano de la fila, no hijo: así no abre el capítulo ni anida botones.
  return (
    <View style={styles.withToggle}>
      {row}
      <FocusPressable
        accessibilityRole="button"
        accessibilityLabel={t(read ? "series.markUnread" : "series.markRead", { chapter: title })}
        onPress={() => onToggleRead(!read)}
        style={styles.toggle}
      >
        <ToggleIcon size={iconSize.lg} color={colors.textSecondary} />
      </FocusPressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  flex: { flex: 1 },
  withToggle: { flexDirection: "row", alignItems: "center" },
  toggle: {
    minWidth: touchTarget.min,
    minHeight: touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing.sm,
  },
  textBlock: { flex: 1, gap: spacing.xxs },
  title: { ...textStyle(typography.bodyLg) },
  progress: { ...textStyle(typography.labelMd) },
  hint: { ...textStyle(typography.bodySm) },
}));
