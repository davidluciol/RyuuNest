import { t } from "../../i18n";
import { loadSourcesWithOfficialRepo, type SourcesService } from "../sources/sourcesData";
import {
  createSourcesController,
  messageOf,
  URL_ERROR_KEYS,
  type NoticeKind,
} from "../sources/sourcesController";
import type { SourcesFlow, SourcesFlowAction } from "../sources/sourcesFlow";
import { validateRepoUrl } from "../sources/sourcesView";

/**
 * F12 — controlador del primer uso (SPEC §11.8). Tres pasos: bienvenida,
 * añadir repositorio (con la URL del repo oficial ya puesta, P-85) e instalar
 * un módulo. Instalar reutiliza el controlador de Fuentes: la hoja de
 * confirmación y el mantener pulsado de los `script` son los mismos (AC-8).
 * Sin React: la sesión (`useOnboardingSession`) le da servicio, flujo,
 * recarga, paso y la marca de completado.
 */

/** Recorrido de bienvenida (SPEC §11.8, #210). «repo» (con sus módulos) conserva AC-1. */
export const ONBOARDING_STEPS = [
  "welcome",
  "themes",
  "repo",
  "sources",
  "tour",
  "preferences",
  "community",
  "finale",
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export interface OnboardingControllerDeps {
  service: SourcesService;
  getFlow: () => SourcesFlow;
  dispatch: (action: SourcesFlowAction) => void;
  /** Vuelve a leer la lista tras un cambio. */
  reload: () => Promise<void>;
  /** Aviso transitorio; `null` lo descarta. «info» es un éxito (F42). */
  notify: (message: string | null, kind?: NoticeKind) => void;
  getStep: () => OnboardingStep;
  /** Cambia el paso cuando una acción lo completa. */
  setStep: (step: OnboardingStep) => void;
  /** Marca el primer uso como completado («Saltar» o «Ir a leer»). */
  complete: () => Promise<void>;
}

export interface OnboardingController {
  /** «Empezar»: de la bienvenida al paso siguiente. */
  start(): void;
  /** Paso siguiente o anterior, sin salirse del recorrido. */
  next(): void;
  back(): void;
  /** Añade un repo propio (opcional) sin salir del paso; `true` si quedó añadido. */
  submitRepo(input: string): Promise<boolean>;
  openInstall(repoId: string, moduleId: string): Promise<void>;
  confirmInstall(reinforced: boolean): Promise<void>;
  close(): void;
  /** «Saltar»: completa el primer uso sin instalar nada. */
  skip(): Promise<void>;
  /** Botón final: completa el recorrido. */
  finish(): Promise<void>;
  dismissNotice(): void;
}

export function createOnboardingController(deps: OnboardingControllerDeps): OnboardingController {
  const { service, setStep, complete } = deps;

  const goTo = (step: OnboardingStep) => {
    deps.notify(null);
    // El flujo queda «add-repo» para que los errores de la URL caigan donde la hoja de
    // Fuentes los espera.
    if (step === "repo") deps.dispatch({ type: "open-add-repo" });
    setStep(step);
    if (step === "repo") void addOfficialRepo();
  };
  // El repo oficial se registra solo al llegar a su paso (P-85); instalar sigue pidiendo confirmación.
  const addOfficialRepo = async () => {
    try {
      const { officialRepoFailed } = await loadSourcesWithOfficialRepo(service);
      await deps.reload();
      if (officialRepoFailed) deps.notify(t("sources.officialRepo.failedNotice"));
    } catch (error) {
      deps.notify(messageOf(error));
    }
  };
  const move = (delta: 1 | -1) => {
    const step = ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(deps.getStep()) + delta];
    if (step !== undefined) goTo(step);
  };

  // La confirmación de instalación es la de Fuentes (AC-8): misma hoja, mismos
  // avisos y mismo mantener pulsado para los módulos con código propio.
  const sources = createSourcesController({
    service,
    getFlow: deps.getFlow,
    dispatch: deps.dispatch,
    reload: deps.reload,
    notify: deps.notify,
  });

  return {
    start: () => move(1),
    next: () => move(1),
    back: () => move(-1),

    async submitRepo(input) {
      const check = validateRepoUrl(input);
      if (!check.ok) {
        deps.dispatch({ type: "fail", message: t(URL_ERROR_KEYS[check.reason]) });
        return false;
      }
      deps.dispatch({ type: "submit-add-repo" });
      try {
        await service.addRepo(check.url);
        await deps.reload();
        deps.dispatch({ type: "done" });
        deps.dispatch({ type: "open-add-repo" });
        return true;
      } catch (error) {
        deps.dispatch({ type: "fail", message: messageOf(error) });
        return false;
      }
    },

    openInstall: (repoId, moduleId) => sources.openInstall(repoId, moduleId),
    confirmInstall: (reinforced) => sources.confirmInstall(reinforced),
    close: () => sources.close(),


    skip: () => complete(),
    finish: () => complete(),

    dismissNotice: () => deps.notify(null),
  };
}
