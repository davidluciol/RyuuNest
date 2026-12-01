import { describe, expect, it } from "vitest";

import {
  ONBOARDING_COMPLETED_SETTING,
  hasInstalledModule,
  isFirstUseData,
  onboardingModules,
  onboardingProgress,
  shouldShowOnboarding,
} from "../../src/screens/onboarding/onboardingData";
import {
  EMPTY_SOURCES_DATA,
  SAMPLE_SOURCES_DATA,
} from "../../src/screens/sources/sourcesFixtures";
import { OFFICIAL_REPO_URL } from "../../src/data/officialRepo";

/**
 * F12 — la puerta del primer uso (AC-1): sin repos y sin módulos instalados,
 * el flujo sustituye a Inicio hasta que se completa (o se salta).
 */
describe("isFirstUseData (puerta del primer uso, F12)", () => {
  it("sin repos ni módulos instalados es primer uso (RF-1)", () => {
    expect(isFirstUseData(EMPTY_SOURCES_DATA)).toBe(true);
    expect(isFirstUseData(SAMPLE_SOURCES_DATA)).toBe(false);
  });

  it("con solo el repo oficial, que se añade solo en el recorrido, sigue siendo primer uso", () => {
    const official = {
      ...EMPTY_SOURCES_DATA,
      repos: [{ ...SAMPLE_SOURCES_DATA.repos[0]!, url: OFFICIAL_REPO_URL }],
    };
    expect(isFirstUseData(official)).toBe(true);
  });

  it("un módulo instalado (aunque su repo ya no esté) no es primer uso", () => {
    const orphan = {
      ...EMPTY_SOURCES_DATA,
      modules: [SAMPLE_SOURCES_DATA.modules[0]].map((module) => ({ ...module, orphan: true })),
    };
    expect(isFirstUseData(orphan)).toBe(false);
  });

  it("la marca de completado vive en setting con la clave prevista", () => {
    expect(ONBOARDING_COMPLETED_SETTING).toBe("onboarding.completed");
  });
});

describe("onboardingModules (#210: lo primero que ve alguien nuevo no es contenido adulto)", () => {
  it("deja los módulos para adultos al final sin alterar el resto del orden", () => {
    const base = SAMPLE_SOURCES_DATA.modules[0]!;
    const modules = [
      { ...base, id: "a", nsfw: true },
      { ...base, id: "b", nsfw: false },
      { ...base, id: "c", nsfw: false },
    ];
    expect(onboardingModules({ ...EMPTY_SOURCES_DATA, modules }).map((m) => m.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });
});

describe("hasInstalledModule (F45/V4: «Ir a leer» espera a un módulo)", () => {
  it("solo cuenta los módulos instalados, no los disponibles", () => {
    expect(hasInstalledModule(EMPTY_SOURCES_DATA)).toBe(false);
    const available = {
      ...EMPTY_SOURCES_DATA,
      modules: [{ ...SAMPLE_SOURCES_DATA.modules[3], status: "available" as const }],
    };
    expect(hasInstalledModule(available)).toBe(false);
    expect(hasInstalledModule(SAMPLE_SOURCES_DATA)).toBe(true);
  });
});

describe("#210 · el paso sobrevive al remontaje de la raíz (cambiar de tema)", () => {
  it("con un recorrido en curso sigue siendo primer uso aunque ya haya repositorio", () => {
    expect(shouldShowOnboarding(SAMPLE_SOURCES_DATA)).toBe(false);
    onboardingProgress.set("first-use", "themes");
    expect(shouldShowOnboarding(SAMPLE_SOURCES_DATA)).toBe(true);
    expect(onboardingProgress.get("first-use")).toBe("themes");
    expect(onboardingProgress.get("replay")).toBeUndefined();
    onboardingProgress.delete("first-use");
    expect(shouldShowOnboarding(SAMPLE_SOURCES_DATA)).toBe(false);
  });
});
