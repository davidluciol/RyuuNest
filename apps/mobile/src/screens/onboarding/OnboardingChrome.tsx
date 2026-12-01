// single-use: cabecera, transición y vista previa del recorrido de bienvenida (#210).
import { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, View } from "react-native";
import { activeColors, radii, spacing, touchTarget } from "@ryuunest/ui-tokens";

import FocusPressable from "../../components/FocusPressable";
import { themedStyles } from "../../components/themedStyles";
import { ArrowLeft } from "../../icons";
import { t } from "../../i18n";

const colors = activeColors;
const STEP_TRANSITION_MS = 180;

/** «Volver» como flecha y avance por segmentos: la acción principal queda sola abajo. */
export function OnboardingHeader({
  index,
  total,
  onBack,
}: {
  index: number;
  total: number;
  onBack: (() => void) | undefined;
}) {
  return (
    <View style={styles.header}>
      {index === 0 ? (
        <View style={styles.back} />
      ) : (
        <FocusPressable
          accessibilityRole="button"
          accessibilityLabel={t("actions.back")}
          onPress={onBack}
          style={styles.back}
          testID="onboarding-back"
        >
          <ArrowLeft size={spacing.lg} color={colors.textPrimary} />
        </FocusPressable>
      )}
      <View
        style={styles.segments}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t("onboarding.step.of", { step: index + 1, total })}
        testID="onboarding-progress"
      >
        {Array.from({ length: total }, (_, position) => (
          <View key={position} style={position <= index ? styles.segmentDone : styles.segment} />
        ))}
      </View>
      <View style={styles.back} />
    </View>
  );
}

/** Entrada de cada paso: solo opacidad y desplazamiento; con «reducir movimiento», nada. */
export function StepTransition({ children, fill }: { children: ReactNode; fill: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) progress.setValue(1);
      else
        Animated.timing(progress, {
          toValue: 1,
          duration: STEP_TRANSITION_MS,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [progress]);
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [spacing.md, 0] });
  return (
    <Animated.View
      style={[fill ? styles.fill : null, { opacity: progress, transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  );
}

/** Miniatura decorativa de la app con los colores del tema activo. */
export function ThemePreview() {
  return (
    <View
      style={styles.preview}
      testID="onboarding-theme-preview"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.previewBar}>
        <View style={styles.previewDot} />
        <View style={styles.previewTitle} />
      </View>
      <View style={styles.previewCovers}>
        {[0, 1, 2].map((cover) => (
          <View key={cover} style={styles.previewCover}>
            <View style={styles.previewProgress} />
          </View>
        ))}
      </View>
      <View style={styles.previewButton} />
    </View>
  );
}

const styles = themedStyles(() => ({
  fill: { flexGrow: 1, justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  back: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  segments: { flex: 1, flexDirection: "row", gap: spacing.xxs },
  segment: {
    flex: 1,
    height: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
  },
  segmentDone: {
    flex: 1,
    height: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  preview: {
    padding: spacing.sm,
    gap: spacing.sm,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  previewBar: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  previewDot: {
    width: spacing.md,
    height: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  previewTitle: {
    width: spacing["2xl"],
    height: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
  },
  previewCovers: { flexDirection: "row", gap: spacing.xs },
  previewCover: {
    flex: 1,
    height: spacing["2xl"],
    justifyContent: "flex-end",
    overflow: "hidden",
    borderRadius: radii.control,
    backgroundColor: colors.elevated,
  },
  previewProgress: { width: "60%", height: spacing.xxs, backgroundColor: colors.progress },
  previewButton: {
    height: spacing.lg,
    borderRadius: radii.control,
    backgroundColor: colors.accent,
  },
}));
