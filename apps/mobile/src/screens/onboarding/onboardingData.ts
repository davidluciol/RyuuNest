import type { SourcesData } from "../sources/sourcesData";
import type { OnboardingStep } from "./onboardingController";

/**
 * F12 — datos del primer uso (SPEC §11.8, AC-1): la marca de completado (tabla
 * `setting`) y cuándo se considera primer uso. La sesión (`useOnboardingData`)
 * combina esto con el servicio real.
 */

/** Ajuste (tabla `setting`) que marca el primer uso como completado. */
export const ONBOARDING_COMPLETED_SETTING = ["onboarding", "completed"].join(".");

/**
 * Primer uso: nada añadido aún — sin repos y sin módulos instalados (RF-1). Un
 * usuario con módulos huérfanos ya usó la app y no vuelve a ver el flujo.
 */
export function isFirstUseData(data: SourcesData): boolean {
  return data.repos.length === 0 && data.modules.every((module) => module.status !== "installed");
}

/** `replay` es el recorrido abierto desde Ajustes: informa, no instala. */
export type OnboardingMode = "first-use" | "replay";

/**
 * Paso en curso, en memoria: cambiar de tema vuelve a montar la raíz y, sin esto, el
 * recorrido volvería al principio (o desaparecería si ya hay un repositorio).
 */
export const onboardingProgress = new Map<OnboardingMode, OnboardingStep>();

export function shouldShowOnboarding(data: SourcesData): boolean {
  return onboardingProgress.has("first-use") || isFirstUseData(data);
}

/** F45/V4: «Ir a leer» solo sirve cuando ya hay un módulo instalado. */
export function hasInstalledModule(data: SourcesData): boolean {
  return data.modules.some((module) => module.status === "installed");
}
