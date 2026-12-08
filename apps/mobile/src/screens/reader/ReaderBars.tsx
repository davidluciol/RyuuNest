// single-use: barras superior e inferior del lector (RF-22); no tienen sentido fuera de él.
import { useRef, useState } from "react";
import { PanResponder, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  activeColors,
  densities,
  radii,
  scaleSize,
  scaleStyle,
  spacing,
  touchTarget,
  typography,
  type TypeStyle,
} from "@ryuunest/ui-tokens";

import { textStyle } from "../../components/textStyle";
import { ArrowLeft, ChevronDown, ChevronRight, List, Rows3 } from "../../icons";
import { t } from "../../i18n";
import { pageAtX, percentOf } from "../../reader/readerLayout";
import { readerBarStyle, readerIconButtonStyle } from "./readerStyles";
import FocusPressable from "../../components/FocusPressable";
import { themedStyles } from "../../components/themedStyles";
import { IS_TV } from "../../tv/isTv";

/**
 * F18 — controles mínimos del lector (RF-22): cerrar, título, selector de capítulo y modo de
 * lectura, más el progreso. Fondo `elevated` al 95 % con borde `border`; sin marca, sombras ni
 * mascota, y sin transiciones (el lector no anima).
 */

const colors = activeColors;

/** F23: en TV, controles grandes (×1,25, SPEC §11.9); en el resto, factor 1. */
const SCALE = IS_TV ? densities.tv.fontScale : 1;
const size = (value: number) => scaleSize(value, SCALE);
const text = (style: TypeStyle) => textStyle(scaleStyle(style, SCALE));
const ICON_BUTTON = size(touchTarget.min);

export interface ReaderTopBarProps {
  title: string;
  subtitle: string;
  chapterShort: string;
  onClose: () => void;
  onOpenChapters: () => void;
}

export function ReaderTopBar({
  title,
  subtitle,
  chapterShort,
  onClose,
  onOpenChapters,
}: ReaderTopBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      testID="reader-top-bar"
      style={[styles.bar, styles.top, readerBarStyle(), { paddingTop: insets.top + spacing.xs }]}
    >
      <FocusPressable
        accessibilityRole="button"
        accessibilityLabel={t("reader.close")}
        onPress={onClose}
        style={[
          readerIconButtonStyle(),
          { width: ICON_BUTTON, height: ICON_BUTTON, borderRadius: ICON_BUTTON / 2 },
        ]}
      >
        <ArrowLeft size={size(spacing.lg)} color={colors.textPrimary} />
      </FocusPressable>
      <View style={styles.titles}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.subtitleRow}>
          <View style={styles.dot} />
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>
      <FocusPressable
        accessibilityRole="button"
        accessibilityLabel={t("reader.chapters.select")}
        onPress={onOpenChapters}
        style={styles.chapterPill}
      >
        <List size={size(spacing.md)} color={colors.accent} />
        <Text style={styles.pillLabel}>{chapterShort}</Text>
        <ChevronDown size={size(spacing.md)} color={colors.textSecondary} />
      </FocusPressable>
    </View>
  );
}

export interface ReaderBottomBarProps {
  pageIndex: number;
  pageTotal: number | null;
  modeLabel: string;
  /** Número del capítulo siguiente; `undefined` si no tiene número. */
  next: { number: number | undefined } | null;
  /** En D→I la barra va de derecha a izquierda. */
  rtl: boolean;
  onSeek: (page: number) => void;
  onScrubbingChange: (scrubbing: boolean) => void;
  onOpenMode: () => void;
  onOpenNextChapter: () => void;
}

export function ReaderBottomBar({
  pageIndex,
  pageTotal,
  modeLabel,
  next,
  rtl,
  onSeek,
  onScrubbingChange,
  onOpenMode,
  onOpenNextChapter,
}: ReaderBottomBarProps) {
  const insets = useSafeAreaInsets();
  /** Página bajo el dedo mientras se arrastra; el salto ocurre al soltar. */
  const [target, setTarget] = useState<number | null>(null);
  const shown = target ?? pageIndex;
  return (
    <View
      testID="reader-bottom-bar"
      style={[
        styles.bar,
        styles.bottom,
        readerBarStyle(),
        { paddingBottom: insets.bottom + spacing.sm },
      ]}
    >
      {/* F43: un solo indicador (N17) y sin ‹ ›, que repetían el toque lateral y deslizar (R11). */}
      <View style={styles.progress}>
        <Text style={styles.pageLabel}>
          {pageTotal === null
            ? t("reader.page.indicatorOpen", { current: shown + 1 })
            : t("reader.page.indicator", { current: shown + 1, total: pageTotal })}
        </Text>
        <PageScrubber
          page={shown}
          total={pageTotal}
          rtl={rtl}
          onDrag={(page) => {
            setTarget(page);
            onScrubbingChange(page !== null);
          }}
          onSeek={onSeek}
        />
      </View>
      <View style={styles.actionRow}>
        <FocusPressable
          accessibilityRole="button"
          accessibilityLabel={t("reader.mode.open")}
          onPress={onOpenMode}
          style={styles.modePill}
        >
          <Rows3 size={size(spacing.md)} color={colors.accent} />
          <Text style={styles.modeLabel}>{modeLabel}</Text>
        </FocusPressable>
        {next === null ? null : (
          <FocusPressable
            accessibilityRole="button"
            accessibilityLabel={t("reader.nextChapter")}
            onPress={onOpenNextChapter}
            style={styles.nextPill}
          >
            <Text style={styles.nextLabel}>
              {next.number === undefined
                ? t("reader.nextChapter")
                : t("reader.chapter.short", { number: next.number })}
            </Text>
            <ChevronRight size={size(spacing.md)} color={colors.progress} />
          </FocusPressable>
        )}
      </View>
    </View>
  );
}

interface PageScrubberProps {
  page: number;
  total: number | null;
  rtl: boolean;
  onDrag: (page: number | null) => void;
  onSeek: (page: number) => void;
}

function PageScrubber(props: PageScrubberProps) {
  // El PanResponder se crea una vez; lee las props vigentes del ref.
  const latest = useRef(props);
  latest.current = props;
  const width = useRef(0);
  const startX = useRef(0);
  const [responder] = useState(() => {
    const pageAt = (x: number) => {
      const { total, rtl } = latest.current;
      return pageAtX(x, width.current, total ?? 0, rtl);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.total !== null,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        startX.current = event.nativeEvent.locationX;
        latest.current.onDrag(pageAt(startX.current));
      },
      onPanResponderMove: (_event, state) =>
        latest.current.onDrag(pageAt(startX.current + state.dx)),
      onPanResponderRelease: (_event, state) => {
        latest.current.onDrag(null);
        latest.current.onSeek(pageAt(startX.current + state.dx));
      },
      onPanResponderTerminate: () => latest.current.onDrag(null),
    });
  });
  const { page, total, rtl, onSeek } = props;
  const percent = percentOf(page, total) ?? 0;
  const side = rtl ? "right" : "left";

  return (
    <View
      testID="reader-scrubber"
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t("reader.page.scrubber")}
      accessibilityValue={{ min: 1, max: total ?? 1, now: page + 1 }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        const step = event.nativeEvent.actionName === "increment" ? 1 : -1;
        if (total !== null) onSeek(Math.max(0, Math.min(total - 1, page + step)));
      }}
      style={styles.scrubber}
      onLayout={(event) => {
        width.current = event.nativeEvent.layout.width;
      }}
      {...responder.panHandlers}
    >
      {/* Sin eventos propios: `locationX` debe medirse respecto de toda la barra. */}
      <View pointerEvents="none">
        <View style={[styles.track, rtl && styles.trackRtl]}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        {total === null ? null : <View style={[styles.thumb, { [side]: `${percent}%` }]} />}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
  },
  top: {
    top: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  bottom: {
    bottom: 0,
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  titles: { flex: 1, minWidth: 0 },
  title: { ...text(typography.titleLg), color: colors.textPrimary },
  subtitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  dot: {
    width: spacing.xs,
    height: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  subtitle: { ...text(typography.labelSm), color: colors.textSecondary },
  chapterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    minHeight: size(spacing["2xl"]),
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  pillLabel: { ...text(typography.labelMd), color: colors.textPrimary },
  progress: { flex: 1, gap: spacing.xxs },
  pageLabel: { ...text(typography.labelMd), color: colors.textPrimary },
  track: {
    height: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  trackRtl: { alignItems: "flex-end" },
  scrubber: { minHeight: ICON_BUTTON, justifyContent: "center" },
  thumb: {
    position: "absolute",
    top: (spacing.xxs - spacing.md) / 2,
    width: spacing.md,
    height: spacing.md,
    marginHorizontal: -spacing.md / 2,
    borderRadius: radii.pill,
    backgroundColor: colors.progress,
  },
  fill: { height: spacing.xxs, backgroundColor: colors.progress },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  modePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: size(spacing["2xl"]),
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.badgeBg,
  },
  modeLabel: { ...text(typography.labelMd), color: colors.accent },
  nextPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    minHeight: size(spacing["2xl"]),
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  nextLabel: { ...text(typography.labelMd), color: colors.progress },
}));
