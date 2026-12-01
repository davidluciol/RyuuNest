import { OFFICIAL_REPO_URL } from "../../data/officialRepo";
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
 * Primer uso: sin módulos instalados y sin repos propios (RF-1). El oficial no cuenta
 * porque lo añade el propio recorrido: cerrar la app a medias no lo da por terminado. Un
 * usuario con módulos huérfanos ya usó la app y no vuelve a ver el flujo.
 */
export function isFirstUseData(data: SourcesData): boolean {
  return (
    data.repos.every((repo) => repo.url === OFFICIAL_REPO_URL) &&
    data.modules.every((module) => module.status !== "installed")
  );
}

/** `replay` es el recorrido abierto desde Ajustes: no exige instalar nada para avanzar. */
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

/** Orden de la lista del recorrido: los módulos para adultos, al final. */
export function onboardingModules(data: SourcesData): SourcesData["modules"] {
  return [...data.modules].sort((a, b) => Number(a.nsfw) - Number(b.nsfw));
}
