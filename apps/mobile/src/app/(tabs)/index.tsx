import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { activeColors } from "@ryuunest/ui-tokens";

import ErrorState from "../../components/ErrorState";
import { t } from "../../i18n";
import { openResume } from "../../navigation/openResume";
import { destinationRoutes } from "../../navigation/routes";

import HomeScreen from "../../screens/home/HomeScreen";
import { useHomeData } from "../../screens/home/useHomeData";
import { useSettingsPreferences } from "../../screens/settings/useSettingsData";
import OnboardingScreen from "../../screens/onboarding/OnboardingScreen";
import { useOnboardingData, type OnboardingSession } from "../../screens/onboarding/useOnboardingData";
import { useOnboardingSettings } from "../../screens/onboarding/useOnboardingSettings";
import type { BackupController } from "../../screens/settings/backup/backupController";
import type { BackupFlow } from "../../screens/settings/backup/backupFlow";
import { useBackupData } from "../../screens/settings/backup/useBackupData";
import { setFirstUseActive } from "../../navigation/firstUseStore";
import { isNativePlatform } from "../../data/backupFilesPort";
import { themedStyles } from "../../components/themedStyles";

/**
 * F13 — ruta Inicio: pantalla completa. F46: con datos reales del dispositivo
 * (web de Expo: datos de ejemplo hasta F49).
 *
 * F12: en el primer uso (nada añadido aún, RF-1) el flujo de bienvenida
 * sustituye a Inicio hasta completarse o saltarse (AC-1). En web nunca hay
 * primer uso (datos de ejemplo, P-79).
 *
 * F21b: en el primer uso, el botón «Importar respaldo» del paso 2 se ofrece
 * en TV (SPEC §11.8: el primer uso en TV lo prioriza) y, para poder probarlo
 * en web, también en la galería; en el móvil nativo queda en Ajustes.
 */
/** F46 — Inicio con lo guardado en el dispositivo; el vacío lleva a Aventuras o Portales (#211). */
function HomeContent() {
  const settings = useSettingsPreferences();
  const home = useHomeData(settings.nsfwVisible);

  if (home.status === "ready") {
    return (
      <HomeScreen
        data={home.data}
        onContinue={openResume}
        onRecentPress={openResume}
        onSeeAllRecent={() => router.push("/list/recent")}
        onFolderPress={() => router.push(destinationRoutes.library)}
        onSeeAllFolders={() => router.push(destinationRoutes.library)}
        onEmptyAction={(hasModules) =>
          router.push(hasModules ? destinationRoutes.discover : destinationRoutes.sources)
        }
      />
    );
  }

  return (
    <View style={styles.screen}>
      {home.status === "error" ? (
        <ErrorState
          title={t("state.error.home.title")}
          message={t("state.error.home.message")}
          retryLabel={t("actions.retry")}
          onRetry={home.reload}
        />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  screen: { flex: 1, justifyContent: "center", backgroundColor: activeColors.bg },
}));

function FirstUseRoute() {
  const phase = useOnboardingData();
  const backup = useBackupData();
  // En nativo móvil el respaldo vive en Ajustes; en TV y en web se ofrece aquí.
  const [showBackup] = useState(() => isNativePlatform() && !isTvLike());
  const offerBackup = !showBackup;
  const inFirstUse = phase.status === "first-use";
  useEffect(() => {
    setFirstUseActive(inFirstUse);
    return () => setFirstUseActive(false);
  }, [inFirstUse]);

  if (phase.status === "loading") return <HomeContent />;
  if (phase.status === "error") return <HomeContent />;

  if (phase.status === "first-use") {
    return (
      <FirstUseOnboarding
        session={phase.session}
        {...(offerBackup ? { backupFlow: backup.flow, backupController: backup.controller } : {})}
      />
    );
  }

  return <HomeContent />;
}

/** Aparte para leer las preferencias solo mientras hay primer uso. */
function FirstUseOnboarding({
  session,
  ...backup
}: {
  session: OnboardingSession;
  backupFlow?: BackupFlow;
  backupController?: BackupController | null;
}) {
  const settings = useOnboardingSettings();
  return (
    <OnboardingScreen
      step={session.step}
      view={session.view}
      flow={session.flow}
      controller={session.controller}
      notice={session.notice}
      noticeKind={session.noticeKind}
      settings={settings}
      // El botón final invita a la primera historia; «Saltar» deja en Guarida.
      onFinished={() => router.push("/discover")}
      onRetry={session.retry}
      {...backup}
    />
  );
}

/** Heurística de TV sin importar `react-native` en la ruta (ver `backupFilesPort`). */
function isTvLike(): boolean {
  return typeof navigator !== "undefined" && /TV|SmartTV|SMART-TV/i.test(navigator.userAgent);
}

export default function HomeRoute() {
  return <FirstUseRoute />;
}
