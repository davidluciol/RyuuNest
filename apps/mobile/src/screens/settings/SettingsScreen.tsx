import type { ReactNode } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import type { ReaderMode } from "@ryuunest/core";
import { activeColors, layoutForWidth, spacing, typography, type Theme } from "@ryuunest/ui-tokens";

import Button from "../../components/Button";
import Chip from "../../components/Chip";
import ConfirmSheet from "../../components/ConfirmSheet";
import ThemeRow from "../../components/ThemeRow";
import { contentColumnStyle } from "../../components/cardStyles";
import NoticeToast from "../../components/NoticeToast";
import NsfwSwitchRow from "../../components/NsfwSwitchRow";
import SettingsCard from "../../components/SettingsCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import SectionHeader from "../../components/SectionHeader";
import SettingsRow from "../../components/SettingsRow";
import Switch from "../../components/Switch";
import { textStyle } from "../../components/textStyle";
import { ChevronRight } from "../../icons";
import { t } from "../../i18n";
import type { SettingsData } from "./settingsData";
import { installProtectionHintKey, READER_MODE_OPTIONS } from "./settingsView";
import BackupSheets from "./backup/BackupSheets";
import BackupSection from "./backup/BackupPreview";
import type { BackupController } from "./backup/backupController";
import type { BackupFlow } from "./backup/backupFlow";
import { themedStyles } from "../../components/themedStyles";

/**
 * F20 — pantalla de Ajustes (RF-34, RF-39, P-85). Presentacional: recibe la
 * vista y callbacks por props; las preferencias globales se comparten con
 * Biblioteca, Descubrir y el lector desde la capa de datos.
 *
 * Sin diseño en Stitch para esta parte (P-30): se compone con componentes de
 * `docs/DESIGN.md` y se marca «sin diseño».
 */

/** Estado de la pantalla, como lo ve la ruta. */
export type SettingsView =
  { status: "loading" } | { status: "error" } | { status: "ready"; data: SettingsData };

const colors = activeColors;

export interface SettingsScreenProps {
  view: SettingsView;
  /** Cambia `security.installProtection`; el interruptor no se activa sin bloqueo. */
  onToggleProtection?: (on: boolean) => void;
  /** Cambia la visibilidad global de contenido adulto. */
  onToggleNsfw?: (on: boolean) => void;
  /** Cambia el modo global cuando no hay preferencia de serie. */
  onDefaultReaderModeChange?: (mode: ReaderMode) => void;
  /** F90: aplica el tema al instante. */
  onSelectTheme?: (id: string) => void;
  /** F91: abre el selector de archivos; nada se importa sin confirmar. */
  onPickTheme?: () => void;
  onDeleteTheme?: (id: string) => void;
  /** F91: tema leído y válido que espera la confirmación de la persona. */
  pendingTheme?: Theme | null;
  onConfirmThemeImport?: () => void;
  onCancelThemeImport?: () => void;
  /** Vacía la caché de imágenes de la plataforma. */
  onClearCache?: () => void;
  /** Vuelve a registrar el repo oficial (P-85). */
  onRestoreOfficialRepo?: () => void;
  /** Aviso transitorio (errores del servicio fuera de una hoja). */
  notice?: string | null;
  onDismissNotice?: () => void;
  /** Una operación en curso bloquea los controles. */
  busy?: boolean;
  onRetry?: () => void;
  /** #207 — sección «Actualizaciones»; solo la pasa Android. */
  updatesSection?: ReactNode;
  /** F30 — abre Ajustes → Diagnóstico. */
  onOpenDiagnostics?: () => void;
  /** #210: vuelve a abrir el recorrido de bienvenida; sin él no sale la fila. */
  onOpenWelcome?: () => void;
  /** Acerca de (AB2): abre Ajustes → Acerca de. */
  onOpenAbout?: () => void;
  /** F21 — flujo de hojas del respaldo (sección «Respaldo»). */
  backupFlow?: BackupFlow;
  backupController?: BackupController | null;
  /** Aviso transitorio del respaldo (exportar/importar fuera de una hoja). */
  backupNotice?: string | null;
  onDismissBackupNotice?: () => void;
}

export default function SettingsScreen({
  view,
  onToggleProtection,
  onToggleNsfw,
  onDefaultReaderModeChange,
  onSelectTheme,
  onPickTheme,
  onDeleteTheme,
  pendingTheme = null,
  onConfirmThemeImport,
  onCancelThemeImport,
  onClearCache,
  onRestoreOfficialRepo,
  notice = null,
  onDismissNotice,
  busy = false,
  onRetry,
  onOpenDiagnostics,
  onOpenAbout,
  onOpenWelcome,
  updatesSection,
  backupFlow,
  backupController = null,
  backupNotice = null,
  onDismissBackupNotice,
}: SettingsScreenProps) {
  const { width } = useWindowDimensions();
  const layout = layoutForWidth(width);

  if (view.status === "loading") {
    return (
      <View style={styles.stateWrap} testID="screen-settings">
        <LoadingState title={t("state.loading.title")} />
      </View>
    );
  }

  if (view.status === "error") {
    return (
      <View style={styles.stateWrap} testID="screen-settings">
        <ErrorState
          title={t("state.error.settings.title")}
          message={t("state.error.settings.message")}
          retryLabel={t("actions.retry")}
          onRetry={onRetry}
        />
      </View>
    );
  }

  const {
    installProtection,
    lockAvailable,
    officialRepoRegistered,
    nsfwVisible,
    language,
    defaultReaderMode,
    activeThemeId,
    themes,
  } = view.data;

  // El aviso del respaldo comparte bloque con el de ajustes: solo uno a la vez.
  const visibleNotice = notice ?? backupNotice;
  const dismissNotice = () => {
    onDismissNotice?.();
    onDismissBackupNotice?.();
  };

  return (
    <View style={styles.screen} testID="screen-settings">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.margin,
          paddingTop: spacing.sm,
          paddingBottom: spacing.xl,
          gap: spacing.lg,
          ...contentColumnStyle(),
        }}
      >
        <View style={styles.section}>
          <SettingsCard>
            <SettingsRow
              label={t("settings.language.row")}
              hint={t("settings.language.hint")}
              right={
                <Text style={styles.value} testID="settings-language-value">
                  {language === "es" ? t("settings.language.es") : language}
                </Text>
              }
            />
          </SettingsCard>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.reading")} />
          <SettingsCard>
            <View>
              <SettingsRow
                label={t("settings.reading.defaultMode")}
                hint={t("settings.reading.defaultModeHint")}
              />
              <View style={styles.options}>
                {READER_MODE_OPTIONS.map((option) => (
                  <Chip
                    key={option.mode}
                    label={t(option.labelKey)}
                    selected={defaultReaderMode === option.mode}
                    onPress={() => onDefaultReaderModeChange?.(option.mode)}
                  />
                ))}
              </View>
            </View>
          </SettingsCard>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.themes")} />
          <SettingsCard>
            <View style={styles.options} accessibilityRole="radiogroup">
              {themes.map((theme) => (
                <ThemeRow
                  key={theme.id}
                  theme={theme}
                  selected={theme.id === activeThemeId}
                  imported={!theme.builtIn}
                  disabled={busy}
                  onSelect={() => onSelectTheme?.(theme.id)}
                  onDelete={() => onDeleteTheme?.(theme.id)}
                  testID={`settings-theme-${theme.id}`}
                />
              ))}
            </View>
            <SettingsRow
              label={t("settings.themes.importRow")}
              hint={t("settings.themes.importHint")}
              right={
                <Button
                  variant="secondary"
                  label={t("settings.themes.importAction")}
                  disabled={busy}
                  onPress={onPickTheme}
                />
              }
            />
          </SettingsCard>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.security")} />
          <SettingsCard>
            <NsfwSwitchRow
              value={nsfwVisible}
              disabled={busy}
              onChange={onToggleNsfw}
              testID="settings-nsfw-switch"
            />
            <SettingsRow
              label={t("settings.security.installProtection")}
              hint={t(installProtectionHintKey(lockAvailable))}
              hintTone={lockAvailable ? "default" : "warning"}
              right={
                <Switch
                  value={installProtection}
                  disabled={!lockAvailable || busy}
                  onValueChange={(value) => onToggleProtection?.(value)}
                  accessibilityLabel={t("settings.security.installProtection")}
                  testID="settings-protection-switch"
                />
              }
            />
          </SettingsCard>
        </View>

        {officialRepoRegistered ? null : (
          <View style={styles.section}>
            <SectionHeader title={t("settings.section.sources")} />
            <SettingsCard>
              <SettingsRow
                label={t("settings.official.title")}
                hint={t("settings.official.hint")}
                right={
                  <Button
                    variant="secondary"
                    label={t("settings.official.restore")}
                    disabled={busy}
                    onPress={onRestoreOfficialRepo}
                  />
                }
              />
            </SettingsCard>
          </View>
        )}

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.cache")} />
          <SettingsCard>
            <SettingsRow
              label={t("settings.cache.images")}
              hint={t("settings.cache.hint")}
              right={
                <Button
                  variant="secondary"
                  label={t("settings.cache.clearAction")}
                  disabled={busy}
                  onPress={onClearCache}
                  accessibilityLabel={t("settings.cache.clear")}
                />
              }
            />
          </SettingsCard>
        </View>

        {backupController !== null ? (
          <View style={styles.section}>
            <SectionHeader title={t("settings.section.backup")} />
            <BackupSection controller={backupController} disabled={busy} />
          </View>
        ) : null}

        {updatesSection}

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.diagnostics")} />
          <SettingsCard>
            <SettingsRow
              label={t("settings.diagnostics.row")}
              hint={t("settings.diagnostics.rowHint")}
              onPress={onOpenDiagnostics}
              right={<ChevronRight size={spacing.lg} color={colors.textSecondary} />}
            />
          </SettingsCard>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t("settings.section.about")} />
          <SettingsCard>
            {onOpenWelcome === undefined ? null : (
              <SettingsRow
                label={t("settings.welcome.row")}
                hint={t("settings.welcome.rowHint")}
                onPress={onOpenWelcome}
                right={<ChevronRight size={spacing.lg} color={colors.textSecondary} />}
              />
            )}
            <SettingsRow
              label={t("settings.about.row")}
              hint={t("settings.about.rowHint")}
              onPress={onOpenAbout}
              right={<ChevronRight size={spacing.lg} color={colors.textSecondary} />}
            />
          </SettingsCard>
        </View>
      </ScrollView>

      <NoticeToast
        notice={visibleNotice === null ? null : { message: visibleNotice, severity: "error" }}
        onClose={dismissNotice}
        testID="settings-toast"
      />

      <ConfirmSheet
        visible={pendingTheme !== null}
        title={t("settings.themes.confirmTitle")}
        message={t("settings.themes.confirmMessage")}
        subject={pendingTheme?.name}
        confirmLabel={t("settings.themes.confirmAction")}
        confirmIcon={null}
        onConfirm={() => onConfirmThemeImport?.()}
        onCancel={() => onCancelThemeImport?.()}
        testID="settings-theme-confirm"
      />

      {backupController !== null && backupFlow !== undefined ? (
        <BackupSheets flow={backupFlow} controller={backupController} />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  stateWrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.bg,
  },
  section: { gap: spacing.xs },
  options: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  value: {
    ...textStyle(typography.labelLg),
    color: colors.textSecondary,
  },
}));
