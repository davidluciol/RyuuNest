import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";

import SafeScreen from "../components/SafeScreen";
import OnboardingScreen from "../screens/onboarding/OnboardingScreen";
import { useOnboardingSession } from "../screens/onboarding/useOnboardingData";
import { useOnboardingSettings } from "../screens/onboarding/useOnboardingSettings";
import { createSampleSourcesService } from "../screens/sources/sampleSourcesService";
import type { SourcesService } from "../screens/sources/sourcesData";
import { EMPTY_SOURCES_DATA } from "../screens/sources/sourcesFixtures";
import { resolveSourcesService } from "../screens/sources/useSourcesData";

/** #210 — el recorrido abierto desde Ajustes: no exige instalar; usa las fuentes reales. */
export default function WelcomeRoute() {
  // Mientras abre la base, un servicio vacío en memoria.
  const [service, setService] = useState<SourcesService>(() =>
    createSampleSourcesService(EMPTY_SOURCES_DATA),
  );
  useEffect(() => {
    let cancelled = false;
    resolveSourcesService()
      .then((resolved) => {
        if (!cancelled) setService(resolved);
      })
      .catch((error: unknown) => console.warn("No se pudieron abrir las fuentes:", error));
    return () => {
      cancelled = true;
    };
  }, []);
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
        notice={session.notice}
      noticeKind={session.noticeKind}
        settings={settings}
        onRetry={session.retry}
      />
    </SafeScreen>
  );
}
