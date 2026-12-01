// single-use: pasos informativos del recorrido de bienvenida (#210); solo existen en él.
import { Text, View } from "react-native";
import { activeColors, markers, radii, spacing, touchTarget, typography } from "@ryuunest/ui-tokens";

import { ARTISTS } from "../../about/artists";
import ArtistCard from "../../components/ArtistCard";
import { DESTINATION_ICONS } from "../../components/BottomNav";
import DragonMarker from "../../components/DragonMarker";
import NsfwSwitchRow from "../../components/NsfwSwitchRow";
import SettingsCard from "../../components/SettingsCard";
import SettingsRow from "../../components/SettingsRow";
import Switch from "../../components/Switch";
import ThemeRow from "../../components/ThemeRow";
import { textStyle } from "../../components/textStyle";
import { themedStyles } from "../../components/themedStyles";
import { BookOpen, type LucideIcon } from "../../icons";
import { t } from "../../i18n";
import { installProtectionHintKey } from "../settings/settingsView";
import type { SettingsData } from "../settings/settingsData";
import { ThemePreview } from "./OnboardingChrome";
import type { OnboardingStep } from "./onboardingController";
import { TOUR_SECTIONS } from "./onboardingTour";

const colors = activeColors;

/** Preferencias reales que el recorrido deja cambiar; las mismas que en Ajustes. */
export interface OnboardingSettings {
  data: Pick<
    SettingsData,
    "nsfwVisible" | "installProtection" | "lockAvailable" | "themes" | "activeThemeId"
  >;
  busy?: boolean;
  onToggleNsfw: (on: boolean) => void;
  onToggleProtection: (on: boolean) => void;
  onSelectTheme: (id: string) => void;
}

export type InfoStep = Exclude<OnboardingStep, "welcome" | "repo">;

/** Claves escritas enteras: la puerta de i18n no ve las que se arman en tiempo de ejecución. */
const STEP_COPY: Record<InfoStep, { title: string; message?: string }> = {
  sources: { title: "onboarding.sources.title", message: "onboarding.sources.message" },
  tour: { title: "onboarding.tour.title", message: "onboarding.tour.message" },
  preferences: { title: "onboarding.preferences.title" },
  themes: { title: "onboarding.themes.title", message: "onboarding.themes.message" },
  community: { title: "onboarding.community.title", message: "onboarding.community.message" },
  finale: { title: "onboarding.finale.title", message: "onboarding.finale.message" },
};

const TOUR_ICONS: Record<(typeof TOUR_SECTIONS)[number], LucideIcon> = {
  ...DESTINATION_ICONS,
  reader: BookOpen,
};

const TOUR_COPY: Record<(typeof TOUR_SECTIONS)[number], { name: string; text: string }> = {
  home: { name: "onboarding.tour.home.name", text: "onboarding.tour.home.text" },
  library: { name: "onboarding.tour.library.name", text: "onboarding.tour.library.text" },
  discover: { name: "onboarding.tour.discover.name", text: "onboarding.tour.discover.text" },
  sources: { name: "onboarding.tour.sources.name", text: "onboarding.tour.sources.text" },
  settings: { name: "onboarding.tour.settings.name", text: "onboarding.tour.settings.text" },
  reader: { name: "onboarding.tour.reader.name", text: "onboarding.tour.reader.text" },
};

export default function OnboardingInfoStep({
  step,
  settings,
}: {
  step: InfoStep;
  settings: OnboardingSettings | null;
}) {
  const message = STEP_COPY[step].message;
  return (
    <View style={styles.step} testID={`onboarding-step-${step}`}>
      {step === "finale" || step === "sources" ? (
        <View style={styles.center}>
          <DragonMarker size={markers.md} color={colors.accent} />
        </View>
      ) : null}
      <Text accessibilityRole="header" style={styles.title}>
        {t(STEP_COPY[step].title)}
      </Text>
      {message === undefined ? null : <Text style={styles.message}>{t(message)}</Text>}

      {step === "tour" ? (
        <View style={styles.list}>
          {TOUR_SECTIONS.map((section) => {
            const Icon = TOUR_ICONS[section];
            return (
              <View key={section} style={styles.card} testID={`onboarding-tour-${section}`}>
                <View style={styles.icon}>
                  <Icon size={spacing.lg} color={colors.accent} />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{t(TOUR_COPY[section].name)}</Text>
                  <Text style={styles.message}>{t(TOUR_COPY[section].text)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {step === "preferences" && settings !== null ? (
        <SettingsCard>
          <NsfwSwitchRow
            value={settings.data.nsfwVisible}
            disabled={settings.busy === true}
            onChange={settings.onToggleNsfw}
            testID="onboarding-nsfw-switch"
          />
          <SettingsRow
            label={t("settings.security.installProtection")}
            hint={t(installProtectionHintKey(settings.data.lockAvailable))}
            hintTone={settings.data.lockAvailable ? "default" : "warning"}
            right={
              <Switch
                value={settings.data.installProtection}
                disabled={!settings.data.lockAvailable || settings.busy === true}
                onValueChange={settings.onToggleProtection}
                accessibilityLabel={t("settings.security.installProtection")}
              />
            }
          />
        </SettingsCard>
      ) : null}

      {step === "themes" ? <ThemePreview /> : null}
      {step === "themes" && settings !== null ? (
        <View style={styles.list} accessibilityRole="radiogroup">
          {settings.data.themes.map((theme) => (
            <ThemeRow
              key={theme.id}
              theme={theme}
              selected={theme.id === settings.data.activeThemeId}
              disabled={settings.busy === true}
              onSelect={() => settings.onSelectTheme(theme.id)}
              testID={`onboarding-theme-${theme.id}`}
            />
          ))}
        </View>
      ) : null}

      {step === "community"
        ? ARTISTS.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              compactLinks
              testID={`onboarding-artist-${artist.id}`}
            />
          ))
        : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  step: { gap: spacing.md },
  center: { alignItems: "center", paddingVertical: spacing.md },
  title: { ...textStyle(typography.headlineMd), color: colors.textPrimary },
  message: { ...textStyle(typography.bodyMd), color: colors.textSecondary },
  list: { gap: spacing.xs },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  icon: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.control,
    backgroundColor: colors.elevated,
  },
  cardText: { flex: 1 },
  cardTitle: { ...textStyle(typography.titleLg), color: colors.textPrimary },
}));
