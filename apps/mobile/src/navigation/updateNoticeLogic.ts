import type { AppRelease } from "../data/appUpdate";

/** #207 — qué aviso toca: primero la APK, luego los módulos; nunca dos a la vez. */
export type UpdateNotice = { kind: "app"; release: AppRelease } | { kind: "modules"; count: number };

export function pickNotice(state: {
  /** `undefined` mientras se consulta; `null` si no hay nada que avisar. */
  app: AppRelease | null | undefined;
  appClosed: boolean;
  modules: number;
  modulesClosed: boolean;
}): UpdateNotice | null {
  if (state.app === undefined) return null;
  if (state.app !== null && !state.appClosed) return { kind: "app", release: state.app };
  if (state.modules > 0 && !state.modulesClosed) return { kind: "modules", count: state.modules };
  return null;
}
