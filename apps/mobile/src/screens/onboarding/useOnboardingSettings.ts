import { useSettingsData } from "../settings/useSettingsData";
import type { OnboardingSettings } from "./OnboardingInfoSteps";

/** #210 — las preferencias reales de Ajustes, tal como las usa el recorrido. */
export function useOnboardingSettings(): OnboardingSettings | null {
  const { view, busy, toggleNsfw, toggleProtection, selectTheme } = useSettingsData();
  if (view.status !== "ready") return null;
  return {
    data: view.data,
    busy,
    onToggleNsfw: toggleNsfw,
    onToggleProtection: toggleProtection,
    onSelectTheme: selectTheme,
  };
}
