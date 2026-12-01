import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { activeColors, spacing, typography } from "@ryuunest/ui-tokens";

import { textStyle } from "../../components/textStyle";
import { t } from "../../i18n";
import { OFFICIAL_REPO_URL } from "../../data/officialRepo";
import { createSampleSourcesService } from "../sources/sampleSourcesService";
import { EMPTY_SOURCES_DATA } from "../sources/sourcesFixtures";
import OnboardingScreen from "./OnboardingScreen";
import { useOnboardingSession } from "./useOnboardingData";
import { useOnboardingSettings } from "./useOnboardingSettings";
import { useBackupData } from "../settings/backup/useBackupData";
import { themedStyles } from "../../components/themedStyles";

/**
 * F12 — el flujo de primer uso montado sobre el servicio de ejemplo, vacío al
 * empezar (solo galería y e2e; la app usa el servicio real sobre SQLite).
 * Instalar recorre la confirmación real del servicio de ejemplo (AC-8). Al
 * terminar («Saltar» o «Ir a leer») muestra el texto de completado.
 *
 * F21b: monta también el flujo de respaldo de Ajustes para el botón
 * «Importar respaldo» del paso 2 (en la app solo se ofrece en TV; en la
 * galería se enseña siempre).
 */

export default function OnboardingSample() {
  const [service] = useState(() => createSampleSourcesService(EMPTY_SOURCES_DATA));
  const [done, setDone] = useState(false);
  const complete = useCallback(async () => {
    setDone(true);
  }, []);
  const session = useOnboardingSession({ service, complete });
  const backup = useBackupData();
  const settings = useOnboardingSettings();

  return (
    <View style={styles.wrap} testID="onboarding-sample">
      {done ? (
        <Text style={styles.done}>{t("onboarding.done")}</Text>
      ) : (
        <OnboardingScreen
          step={session.step}
          settings={settings}
          view={session.view}
          flow={session.flow}
          controller={session.controller}
          notice={session.notice}
          suggestedUrl={OFFICIAL_REPO_URL}
          onRetry={session.retry}
          backupFlow={backup.flow}
          backupController={backup.controller}
        />
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  wrap: { height: spacing["2xl"] * 12, backgroundColor: activeColors.bg },
  done: {
    ...textStyle(typography.bodyLg),
    color: activeColors.textPrimary,
    padding: spacing.md,
    textAlign: "center",
  },
}));
