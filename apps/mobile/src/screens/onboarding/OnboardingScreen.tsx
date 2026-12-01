import { useState } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import {
  activeColors,
  layoutForWidth,
  markers,
  spacing,
  touchTarget,
  typography,
} from "@ryuunest/ui-tokens";

import Button from "../../components/Button";
import FocusPressable from "../../components/FocusPressable";
import { hasInstalledModule } from "./onboardingData";
import DragonMarker from "../../components/DragonMarker";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ModuleRow from "../../components/ModuleRow";
import TextField from "../../components/TextField";
import { textStyle } from "../../components/textStyle";
import { t } from "../../i18n";
import type { SourceModule } from "../sources/sourcesData";
import type { SourcesFlow } from "../sources/sourcesFlow";
import type { SourcesView } from "../sources/sourcesFixtures";
import InstallSheet from "../sources/InstallSheet";
import {
  BADGE_LABEL_KEYS,
  PERMISSION_LABEL_KEYS,
  ROW_ACTION_KEYS,
  modulePermissions,
  moduleRowAction,
  moduleStatusBadges,
} from "../sources/sourcesView";
import { kindLabel } from "../../components/kindLabel";
import { ONBOARDING_STEPS, type OnboardingController, type OnboardingStep } from "./onboardingController";
import type { OnboardingMode } from "./onboardingData";
import OnboardingInfoStep, { type OnboardingSettings } from "./OnboardingInfoSteps";
import BackupSheets from "../settings/backup/BackupSheets";
import type { BackupController } from "../settings/backup/backupController";
import type { BackupFlow } from "../settings/backup/backupFlow";
import { themedStyles } from "../../components/themedStyles";

/**
 * F12 — pantalla del primer uso (SPEC §11.8, sin diseño en Stitch: wireframe;
 * «sin diseño», P-30). #210: recorrido de bienvenida que
 * conserva añadir repositorio (URL oficial ya puesta, P-85) e instalar un módulo con la
 * confirmación de Fuentes (AC-8), y después explica la app. Con «Atrás» y «Saltar». Presentacional: los pasos los
 * lleva la sesión (`useOnboardingSession`), que le pasa controlador y flujo.
 *
 * F21b: en el paso 2 se ofrece «Importar respaldo» (en web y en TV; en móvil
 * el respaldo vive en Ajustes). El botón abre el flujo de respaldo de
 * Ajustes (elegir archivo → fusionar/reemplazar), sin completar el primer
 * uso.
 *
 * Anotado en `design/stitch/DIFFS.md`: sin botón de pegar del portapapeles
 * (necesitaría `expo-clipboard`, dependencia nueva).
 */

const colors = activeColors;

/** F45/V5: «Saltar» es un enlace discreto bajo el botón principal. */
function SkipLink({ onPress, disabled }: { onPress: (() => void) | undefined; disabled: boolean }) {
  return (
    <FocusPressable
      accessibilityRole="link"
      disabled={disabled}
      onPress={onPress}
      style={styles.link}
      testID="onboarding-skip"
    >
      <Text style={styles.linkText}>{t("onboarding.skip")}</Text>
    </FocusPressable>
  );
}

function moduleMeta(module: SourceModule): string {
  return t("sources.module.meta", {
    kind: module.kinds.map(kindLabel).join(", "),
    lang: module.lang,
    version: module.version,
  });
}

export interface OnboardingScreenProps {
  step: OnboardingStep;
  /** `replay` (desde Ajustes) informa sin añadir ni instalar nada. */
  mode?: OnboardingMode;
  /** Preferencias reales para los pasos de personalización y temas. */
  settings?: OnboardingSettings | null;
  view: SourcesView;
  flow: SourcesFlow;
  controller: OnboardingController | null;
  /** Aviso transitorio del servicio. */
  notice?: string | null;
  /** URL con la que empieza el paso 2 (el repo oficial, P-85). */
  suggestedUrl?: string;
  onRetry?: () => void;
  /** F21b — flujo de respaldo para «Importar respaldo» (paso 2, TV y web). */
  backupFlow?: BackupFlow;
  backupController?: BackupController | null;
}

export default function OnboardingScreen({
  step,
  mode = "first-use",
  settings = null,
  view,
  flow,
  controller,
  notice = null,
  suggestedUrl = "",
  onRetry,
  backupFlow,
  backupController = null,
}: OnboardingScreenProps) {
  const { width } = useWindowDimensions();
  const layout = layoutForWidth(width);
  const [repoUrl, setRepoUrl] = useState(suggestedUrl);
  const [otherRepo, setOtherRepo] = useState(false);
  // F45/V6: «Ir a leer» responde a la primera pulsación y no se repite mientras termina.
  const [finishing, setFinishing] = useState(false);

  if (view.status === "loading") {
    return (
      <View style={styles.stateWrap} testID="screen-onboarding">
        <LoadingState title={t("state.loading.title")} />
      </View>
    );
  }

  if (view.status === "error") {
    return (
      <View style={styles.stateWrap} testID="screen-onboarding">
        <ErrorState
          title={t("state.error.sources.title")}
          message={t("state.error.sources.message")}
          retryLabel={t("actions.retry")}
          onRetry={onRetry}
        />
      </View>
    );
  }

  const stepError = flow.sheet === "add-repo" ? flow.error : null;
  // F45/V4: con el repo oficial por defecto se muestra su nombre, no la URL.
  const showOfficial = !otherRepo && suggestedUrl !== "" && repoUrl === suggestedUrl;
  const canFinish = hasInstalledModule(view.data);
  const replay = mode === "replay";
  const finish = () => {
    setFinishing(true);
    void controller?.finish().finally(() => setFinishing(false));
  };
  const primary =
    step === "welcome"
      ? { label: t("onboarding.start"), onPress: controller?.start, blocked: false }
      : step === "repo" && !replay
        ? {
            label: t("onboarding.repo.continue"),
            onPress: () => void controller?.submitRepo(repoUrl),
            blocked: false,
          }
        : step === "finale"
          ? {
              label: t(replay ? "onboarding.close" : "onboarding.finish"),
              onPress: finish,
              blocked: finishing,
            }
          : {
              label: t("onboarding.repo.continue"),
              onPress: controller?.next,
              // F45/V4 y AC-1: en el primer uso no se avanza sin un módulo activo (queda «Saltar»).
              blocked: step === "modules" && !replay && !canFinish,
            };

  return (
    <View style={styles.screen} testID="screen-onboarding">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.margin,
          paddingTop: spacing.lg,
          paddingBottom: spacing.xl,
          gap: spacing.lg,
        }}
      >
        <Text style={styles.stepLabel}>
          {t("onboarding.step.of", {
            step: ONBOARDING_STEPS.indexOf(step) + 1,
            total: ONBOARDING_STEPS.length,
          })}
        </Text>

        {notice !== null ? (
          <View style={styles.notice} accessibilityRole="alert">
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        {step === "welcome" ? (
          <View style={styles.step} testID="onboarding-step-welcome">
            <View style={styles.dragonWrap}>
              <DragonMarker size={markers.md} color={colors.accent} />
            </View>
            <Text style={styles.title}>{t("onboarding.welcome.title")}</Text>
            <Text style={styles.message}>{t("onboarding.welcome.message")}</Text>
          </View>
        ) : null}

        {step === "repo" ? (
          <View style={styles.step} testID="onboarding-step-repo">
            <Text style={styles.title}>{t("onboarding.repo.title")}</Text>
            <Text style={styles.message}>{t("onboarding.repo.explain")}</Text>
            <Text style={styles.message}>{t("sources.add.description")}</Text>
            {replay ? null : showOfficial ? (
              <View style={styles.official} testID="onboarding-official-repo">
                <Text style={styles.officialName}>{t("onboarding.repo.official")}</Text>
                <Button
                  variant="secondary"
                  label={t("onboarding.repo.other")}
                  onPress={() => setOtherRepo(true)}
                />
              </View>
            ) : (
              <TextField
                value={repoUrl}
                onChangeText={setRepoUrl}
                placeholder={t("sources.add.placeholder")}
                accessibilityLabel={t("sources.add.label")}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                onSubmitEditing={() => void controller?.submitRepo(repoUrl)}
              />
            )}
            {stepError !== null ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {stepError}
              </Text>
            ) : null}
            {backupController !== null && !replay ? (
              <Button
                variant="secondary"
                label={t("settings.backup.import")}
                onPress={() => void backupController.importBackup()}
                testID="onboarding-import-backup"
              />
            ) : null}
          </View>
        ) : null}

        {step === "modules" ? (
          <View style={styles.step} testID="onboarding-step-modules">
            <Text style={styles.title}>{t("onboarding.modules.title")}</Text>
            <Text style={styles.message}>{t("onboarding.modules.hint")}</Text>
            {view.data.modules.map((module) => {
              const action = moduleRowAction(module);
              return (
                <ModuleRow
                  key={module.id}
                  testID={`onboarding-module-${module.id}`}
                  name={module.name}
                  meta={moduleMeta(module)}
                  badges={moduleStatusBadges(module).map((badge) => t(BADGE_LABEL_KEYS[badge]))}
                  permissions={modulePermissions(module).map((permission) =>
                    t(PERMISSION_LABEL_KEYS[permission]),
                  )}
                  actionLabel={t(ROW_ACTION_KEYS[action])}
                  onAction={() =>
                    action === "install"
                      ? void controller?.openInstall(module.repoId, module.id)
                      : undefined
                  }
                />
              );
            })}
            {canFinish || replay ? null : (
              <Text style={styles.message}>{t("onboarding.finishHint")}</Text>
            )}
          </View>
        ) : null}

        {step !== "welcome" && step !== "repo" && step !== "modules" ? (
          <OnboardingInfoStep step={step} settings={settings} />
        ) : null}
      </ScrollView>

      {/* F45/V5: botones anclados abajo, el principal a ancho completo y «Saltar» como enlace. */}
      <View
        style={[styles.footer, { paddingHorizontal: layout.margin }]}
        testID="onboarding-footer"
      >
        <Button
          label={primary.label}
          onPress={primary.onPress}
          disabled={controller === null || primary.blocked}
          testID="onboarding-primary"
        />
        {step === "welcome" ? null : (
          <Button
            variant="secondary"
            label={t("actions.back")}
            onPress={controller?.back}
            disabled={controller === null}
            testID="onboarding-back"
          />
        )}
        <SkipLink onPress={controller?.skip} disabled={controller === null} />
      </View>

      {controller !== null && flow.sheet === "install" ? (
        <InstallSheet
          preview={flow.preview}
          busy={flow.busy}
          error={flow.error}
          onCancel={controller.close}
          onConfirm={(reinforced) => void controller.confirmInstall(reinforced)}
        />
      ) : null}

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
  step: { gap: spacing.md },
  dragonWrap: { alignItems: "center", paddingVertical: spacing.md },
  stepLabel: { ...textStyle(typography.labelMd), color: colors.textSecondary },
  title: { ...textStyle(typography.headlineMd), color: colors.textPrimary },
  message: { ...textStyle(typography.bodyMd), color: colors.textSecondary },
  error: { ...textStyle(typography.bodyMd), color: colors.error },
  notice: {
    padding: spacing.sm,
    borderRadius: spacing.xs,
    backgroundColor: colors.surface,
  },
  noticeText: { ...textStyle(typography.bodyMd), color: colors.error },
  official: { gap: spacing.sm, alignItems: "stretch" },
  officialName: { ...textStyle(typography.labelLg), color: colors.textPrimary },
  footer: {
    gap: spacing.xs,
    alignItems: "stretch",
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.bg,
  },
  link: { minHeight: touchTarget.min, alignItems: "center", justifyContent: "center" },
  linkText: {
    ...textStyle(typography.labelLg),
    color: colors.accent,
    textDecorationLine: "underline",
  },
}));
