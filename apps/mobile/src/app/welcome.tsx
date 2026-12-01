import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import SafeScreen from "../components/SafeScreen";
import OnboardingScreen from "../screens/onboarding/OnboardingScreen";
import { useOnboardingSession } from "../screens/onboarding/useOnboardingData";
import { useOnboardingSettings } from "../screens/onboarding/useOnboardingSettings";
import { createSampleSourcesService } from "../screens/sources/sampleSourcesService";
import { EMPTY_SOURCES_DATA } from "../screens/sources/sourcesFixtures";

/** #210 — el recorrido abierto desde Ajustes: informa; no añade repositorios ni instala. */
export default function WelcomeRoute() {
  // Servicio vacío en memoria: en este modo la pantalla no ofrece ninguna acción sobre él.
  const [service] = useState(() => createSampleSourcesService(EMPTY_SOURCES_DATA));
  const complete = useCallback(async () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, []);
  const session = useOnboardingSession(
    useMemo(() => ({ service, complete, mode: "replay" as const }), [service, complete]),
  );
  const settings = useOnboardingSettings();

  return (
    <SafeScreen>
      <OnboardingScreen
        mode="replay"
        step={session.step}
        view={session.view}
        flow={session.flow}
        controller={session.controller}
        settings={settings}
        onRetry={session.retry}
      />
    </SafeScreen>
  );
}
