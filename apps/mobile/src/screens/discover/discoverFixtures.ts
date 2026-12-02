import { t } from "../../i18n";
import type { MediaKind } from "@ryuunest/core";

/**
 * F15 — datos y lógica pura de la pantalla Descubrir (RF-9 a RF-11, RF-35).
 *
 * La pantalla no toca el núcleo ni la red: recibe `DiscoverView` y devuelve
 * eventos. Aquí vive lo comprobable sin montar la app: qué se ve con el filtro
 * NSFW apagado (RF-35), qué módulo queda seleccionado al entrar (RF-9, se
 * recuerda el último) y los datos de ejemplo coherentes con el conjunto único
 * de fixtures (`docs/DESIGN_RULES.md` D1–D5): las mismas series inventadas que usan
 * Inicio, Biblioteca y `test-site`.
 */

/** Módulo elegible en el selector de Descubrir. */
export interface DiscoverModule {
  /** id del módulo (clave del contrato, SPEC §6.1). */
  id: string;
  /** Nombre visible (viene del manifiesto; no es texto de la app). */
  name: string;
  /** El módulo completo es NSFW (RF-35: oculto con el filtro apagado). */
  nsfw: boolean;
  /** El módulo ofrece `popular` (RF-9: la fila solo se muestra si existe). */
  hasPopular: boolean;
  /** El módulo ofrece `latest` (RF-9). */
  hasLatest: boolean;
  /** F83: `list`/`search` paginan; sin esto no hay pie de páginas ni «siguiente». */
  paginates: boolean;
  /** #183: el sitio a veces pide resolver un reto anti-bot (Cloudflare o similar). */
  antiBot?: boolean;
  /** T45: pista del buscador que declara el módulo (viene del manifiesto, no es texto de la app). */
  searchHint?: string;
}

/** Serie devuelta por un módulo (de `SeriesSummary`, SPEC §6.2). */
export interface DiscoverEntry {
  seriesId: string;
  moduleId: string;
  title: string;
  /** Tipo declarado por el módulo; `null` si no lo declara. */
  kind: MediaKind | null;
  nsfw: boolean;
  /** Etiquetas cortas del módulo (`SeriesSummary.badges`), p. ej. «Seinen» (F97). */
  badges?: string[];
  /** Texto secundario del módulo (p. ej. «hace 2 h»); `null` si no trae. */
  hint: string | null;
  /** T45: tarjeta incompleta; se completa con `summaries` al verse. */
  pending?: boolean;
  /** Portada del módulo (URI absoluta y cabeceras opcionales); ausente si no trae. */
  cover?: { uri: string; headers?: Record<string, string> };
}

/** Sección de la portada propia del módulo (`home()`, F59). */
export interface DiscoverSection {
  id: string;
  title: string;
  entries: DiscoverEntry[];
  /** Hay más series: se ofrece «Ver más» (`list`). */
  hasMore: boolean;
}

/** Grupo que el módulo declara en `filters()` (F50): `tags`/`multi` eligen varias, `select` una. */
export interface DiscoverFilter {
  id: string;
  label: string;
  /** Varias opciones a la vez; `false` = elección única. */
  multi: boolean;
  options: { value: string; label: string }[];
}

/** Etiquetas elegidas por grupo: `{ [filterId]: valores }` (compatible con `SearchFilterValues`). */
export type DiscoverFilterValues = Record<string, string[]>;

/** Añade o quita una opción (en elección única, reemplaza); un grupo sin etiquetas desaparece. */
export function toggleFilterValue(
  values: DiscoverFilterValues,
  filterId: string,
  value: string,
  multi = true,
): DiscoverFilterValues {
  const current = values[filterId] ?? [];
  const next = current.includes(value)
    ? current.filter((v) => v !== value)
    : multi
      ? [...current, value]
      : [value];
  const { [filterId]: _removed, ...rest } = values;
  return next.length === 0 ? rest : { ...rest, [filterId]: next };
}

/** shortcut: reconoce NSFW por valor o etiqueta; si un módulo usa otro nombre, añadirlo aquí. */
const NSFW_OPTION = /nsfw|\+18|adult|hentai|erotic|erótic/i;

/** F87 (RF-35): con el ajuste NSFW apagado se ocultan sus opciones y los grupos que quedan vacíos. */
export function visibleDiscoverFilters(
  groups: readonly DiscoverFilter[],
  nsfwVisible: boolean,
): DiscoverFilter[] {
  if (nsfwVisible) return [...groups];
  return groups
    .map((group) => ({
      ...group,
      options: group.options.filter(
        (option) => !NSFW_OPTION.test(option.value) && !NSFW_OPTION.test(option.label),
      ),
    }))
    .filter((group) => group.options.length > 0);
}

export function countActiveFilters(values: DiscoverFilterValues): number {
  return Object.values(values).reduce((total, group) => total + group.length, 0);
}

/**
 * Filtros de ejemplo para la galería: los cuatro grupos del enunciado de F87 (SFW/NSFW de
 * elección única, género, estado y tipo). No son de ningún módulo real; las etiquetas imitan
 * las que manda un sitio (no son copy de la app, por eso no van en i18n).
 */
export const SAMPLE_TAG_FILTERS: readonly DiscoverFilter[] = [
  {
    id: "content",
    label: "Contenido",
    multi: false,
    options: [
      { value: "sfw", label: "SFW" },
      { value: "nsfw", label: "NSFW (+18)" },
    ],
  },
  {
    id: "genre",
    label: "Género",
    multi: true,
    options: [
      { value: "horror", label: "Terror" },
      { value: "adventure", label: "Aventura" },
      { value: "harem", label: "Harem" },
      { value: "ecchi", label: "Ecchi" },
    ],
  },
  {
    id: "status",
    label: "Estado",
    multi: true,
    options: [
      { value: "ongoing", label: "En emisión" },
      { value: "completed", label: "Finalizado" },
      { value: "hiatus", label: "En pausa" },
      { value: "dropped", label: "Abandonado" },
    ],
  },
  {
    id: "type",
    label: "Tipo de serie",
    multi: true,
    options: [
      { value: "manga", label: "MANGA" },
      { value: "manhua", label: "MANHUA" },
      { value: "manhwa", label: "MANHWA" },
      { value: "webtoon", label: "WEBTOON" },
      { value: "comic", label: "CÓMIC" },
    ],
  },
];

/** Página del catálogo (búsqueda con paginación, RF-10). `page` empieza en 1. */
export interface DiscoverPage {
  page: number;
  entries: DiscoverEntry[];
  hasNext: boolean;
}

/** Error de módulo para el estado de error (RF-11: causa, código y detalle). */
export interface DiscoverError {
  /** Nombre del módulo que falló. */
  moduleName: string;
  /** Causa legible (message del `ModuleError`). */
  cause: string;
  /** Código del contrato (SPEC §6.4). */
  code: string;
  url?: string;
  selector?: string;
}

/** Datos de la pantalla una vez montado el módulo seleccionado. */
export interface DiscoverReady {
  /** Módulos visibles ya filtrados por RF-35. */
  modules: readonly DiscoverModule[];
  selectedModuleId: string;
  /** Consulta entregada (vacía = catálogo sin filtrar). */
  query: string;
  latest: readonly DiscoverEntry[];
  popular: readonly DiscoverEntry[];
  /** F85: páginas ya cargadas de cada fila y si quedan más (ausente = sin más). */
  latestMore?: { page: number; hasNext: boolean };
  popularMore?: { page: number; hasNext: boolean };
  /** Secciones de `home()` (F59); si hay, sustituyen a latest/popular. */
  sections: readonly DiscoverSection[];
  /** Grupos de etiquetas del módulo (F50); vacío = el botón «Filtros» no aparece. */
  filters: readonly DiscoverFilter[];
  /** Etiquetas aplicadas a la búsqueda. */
  activeFilters: DiscoverFilterValues;
  /** Sección abierta con «Ver más»; el catálogo es entonces su `list`. */
  section?: { id: string; title: string };
  catalog: DiscoverPage;
}

/** Estado de la pantalla, como lo ve la ruta. */
export type DiscoverView =
  /** `hiddenByNsfw`: módulos instalados que el filtro NSFW apagado oculta (RF-35). */
  | { status: "empty"; hiddenByNsfw?: number }
  | { status: "loading" }
  /** Con `modules`, el error de un módulo deja elegir otro sin pasar por Fuentes. */
  | {
      status: "error";
      error: DiscoverError;
      modules?: DiscoverModule[];
      selectedModuleId?: string;
      /** #209: el fallo llegó con filtros puestos: se pueden quitar desde el error. */
      canClearFilters?: boolean;
    }
  | { status: "ready"; ready: DiscoverReady };

/** ¿Es la misma lista de módulos (orden y datos)? Decide si hay que recargar al volver. */
export function sameDiscoverModules(
  a: readonly DiscoverModule[],
  b: readonly DiscoverModule[],
): boolean {
  return (
    a.length === b.length &&
    a.every((module, index) => {
      const other = b[index];
      return (
        other !== undefined &&
        module.id === other.id &&
        module.name === other.name &&
        module.nsfw === other.nsfw &&
        module.hasLatest === other.hasLatest &&
        module.hasPopular === other.hasPopular &&
        module.paginates === other.paginates
      );
    })
  );
}

/** Vista de error de un módulo: conserva el selector si hay módulos que ofrecer. */
export function moduleErrorView(
  error: DiscoverError,
  modules: readonly DiscoverModule[],
  selectedModuleId: string | null,
  canClearFilters = false,
): Extract<DiscoverView, { status: "error" }> {
  const clear = canClearFilters ? { canClearFilters } : {};
  if (modules.length === 0) return { status: "error", error, ...clear };
  return {
    status: "error",
    error,
    ...clear,
    modules: [...modules],
    ...(selectedModuleId === null ? {} : { selectedModuleId }),
  };
}

/** Título y mensaje del error: `BLOCKED` se explica; la URL y el código siguen en el detalle. */
export function moduleErrorCopy(error: DiscoverError): { title: string; message: string } {
  return error.code === "BLOCKED"
    ? { title: t("state.error.blocked.title"), message: t("state.error.blocked.message") }
    : { title: t("state.error.module.title"), message: error.cause };
}

/**
 * Vista mientras se recarga. Si cambian los filtros se conserva la pantalla (y con ella la hoja
 * abierta, para poder elegir varias etiquetas seguidas); en lo demás, «Cargando…».
 */
export function viewWhileReloading(current: DiscoverView, keep: boolean): DiscoverView {
  return keep && current.status === "ready" ? current : { status: "loading" };
}

/** Refleja al instante la selección de filtros en la vista lista, sin esperar a los datos. */
export function withActiveFilters(view: DiscoverView, filters: DiscoverFilterValues): DiscoverView {
  return view.status === "ready"
    ? { status: "ready", ready: { ...view.ready, activeFilters: filters } }
    : view;
}

/** Página vacía: primera, sin entradas ni siguiente. */
export const EMPTY_DISCOVER_PAGE: DiscoverPage = { page: 1, entries: [], hasNext: false };

/**
 * Con el filtro NSFW apagado, un módulo NSFW no aparece en el selector (RF-35).
 */
export function visibleDiscoverModules(
  modules: readonly DiscoverModule[],
  nsfwVisible: boolean,
): DiscoverModule[] {
  return nsfwVisible ? [...modules] : modules.filter((module) => !module.nsfw);
}

/** Con una consulta o filtros activos solo se ven los resultados, sin las filas «Más recientes/Populares» (F38). */
export function showDiscoverRows(query: string, filters: DiscoverFilterValues = {}): boolean {
  return query.trim() === "" && countActiveFilters(filters) === 0;
}

/** Etiquetas que dan borde naranja en Aventuras (F97, P-172); solo cuentan si el módulo las trae. */
const NSFW_BORDER_BADGES: readonly string[] = ["hentai", "seinen", "josei"];

/** ¿La tarjeta de Aventuras lleva el borde naranja de F94? `nsfw` o alguna etiqueta de la lista. */
export function hasNsfwBorder(entry: DiscoverEntry): boolean {
  return (
    entry.nsfw ||
    (entry.badges ?? []).some((badge) =>
      NSFW_BORDER_BADGES.includes(badge.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase()),
    )
  );
}

/** La insignia «18+» (y su texto accesible) es solo para lo NSFW; las etiquetas dan solo borde. */
export function discoverCardMarks(entry: DiscoverEntry): { nsfw: boolean; nsfwBorder: boolean } {
  return { nsfw: entry.nsfw, nsfwBorder: hasNsfwBorder(entry) };
}

/** RF-36: la portada de una serie NSFW se difumina con el interruptor apagado. */
export function blursDiscoverCover(entry: DiscoverEntry, nsfwVisible: boolean): boolean {
  return entry.nsfw && !nsfwVisible;
}

/**
 * Módulo seleccionado al entrar (RF-9): se recuerda el último; si ya no está
 * (desinstalado u oculto por RF-35), se usa el primero visible. `null` = nada
 * que seleccionar.
 */
export function resolveSelectedModuleId(
  visibleModules: readonly DiscoverModule[],
  rememberedId: string | null,
): string | null {
  if (rememberedId !== null && visibleModules.some((module) => module.id === rememberedId)) {
    return rememberedId;
  }
  return visibleModules.length > 0 ? (visibleModules[0]?.id ?? null) : null;
}

/** Cuántos módulos oculta el filtro NSFW apagado (para avisar en el estado vacío). */
export function countHiddenNsfwModules(
  modules: readonly DiscoverModule[],
  nsfwVisible: boolean,
): number {
  return modules.length - visibleDiscoverModules(modules, nsfwVisible).length;
}

/**
 * Módulo elegido tras un cambio de módulos o del ajuste NSFW (RF-35): conserva
 * el actual si sigue visible; si no, el recordado o el primero visible.
 */
export function reconcileSelectedModuleId(
  modules: readonly DiscoverModule[],
  nsfwVisible: boolean,
  currentId: string | null,
  rememberedId: string | null,
): string | null {
  const visible = visibleDiscoverModules(modules, nsfwVisible);
  if (currentId !== null && visible.some((module) => module.id === currentId)) return currentId;
  return resolveSelectedModuleId(visible, rememberedId);
}

// — Datos de ejemplo (galería y prueba de la pantalla en web; coherentes con
//   el conjunto único, D1–D5). «B» es NSFW para poder probar RF-35.

const moduleEntry = (
  seriesId: string,
  title: string,
  kind: MediaKind | null,
  hint: string | null = null,
  badges?: string[],
): DiscoverEntry => ({
  seriesId,
  moduleId: "m-ejemplo-a",
  title,
  kind,
  nsfw: false,
  hint,
  ...(badges === undefined ? {} : { badges }),
});

export const SAMPLE_DISCOVER_MODULES: readonly DiscoverModule[] = [
  {
    id: "m-ejemplo-a",
    name: "Módulo de ejemplo A",
    nsfw: false,
    hasPopular: true,
    hasLatest: true,
    paginates: true,
  },
  {
    id: "m-ejemplo-b",
    name: "Módulo de ejemplo B",
    nsfw: true,
    hasPopular: false,
    hasLatest: true,
    paginates: true,
    antiBot: true,
  },
];

/**
 * Las filas reproducen el conjunto de `test-site` (`SeriesSummary` de SPEC §6.2
 * con su `hint`), y el catálogo añade series de la familia ya usada en
 * Biblioteca (F14). «Draco de jade» es NSFW: con el filtro apagado no se ve.
 */
export const SAMPLE_DISCOVER_LATEST: readonly DiscoverEntry[] = [
  moduleEntry("dragon-de-ceniza", "El dragón de ceniza", "manhwa", "hace 2 d · Equipo Ryuu"),
  moduleEntry("guardiana-del-nido", "La guardiana del nido", "manga", "hace 6 h · Nido Editorial"),
  moduleEntry(
    "cronicas-de-moonlit",
    "Crónicas de Moonlit",
    "manhua",
    "hace 3 d · Estudio Linterna",
  ),
  moduleEntry("noche-de-ambar", "Noche de ámbar", "comic", "hace 1 sem · Taller Ámbar"),
];

export const SAMPLE_DISCOVER_POPULAR: readonly DiscoverEntry[] = [
  moduleEntry("dragon-de-ceniza", "El dragón de ceniza", "manhwa", "★ 8.4"),
  moduleEntry("la-forja-perdida", "La forja perdida", "manga", "★ 8.1"),
  // Etiqueta «Seinen» de un módulo: lleva el borde naranja de F94 (F97).
  moduleEntry("sombras-de-arcano", "Sombras de Arcano", "manhwa", "★ 7.9", ["Seinen"]),
  moduleEntry("guardiana-del-nido", "La guardiana del nido", "manga", "★ 7.6"),
];

export const SAMPLE_DISCOVER_CATALOG: DiscoverPage = {
  page: 1,
  hasNext: true,
  entries: [
    moduleEntry("dragon-de-ceniza", "El dragón de ceniza", "manhwa", "hace 2 d · Equipo Ryuu"),
    moduleEntry(
      "guardiana-del-nido",
      "La guardiana del nido",
      "manga",
      "hace 6 h · Nido Editorial",
    ),
    moduleEntry(
      "cronicas-de-moonlit",
      "Crónicas de Moonlit",
      "manhua",
      "hace 3 d · Estudio Linterna",
    ),
    moduleEntry("noche-de-ambar", "Noche de ámbar", "comic", "hace 1 sem · Taller Ámbar"),
    {
      seriesId: "draco-de-jade",
      moduleId: "m-ejemplo-a",
      title: "Draco de jade",
      kind: "manhwa",
      nsfw: true,
      hint: "hace 4 d · Sellos Unidos",
    },
    moduleEntry("montana-de-hielo", "Montaña de hielo", "manhwa", "hace 5 d · Estudio Linterna"),
  ],
};

/** Vista de ejemplo con contenido (galería y pruebas de la pantalla). */
export const SAMPLE_DISCOVER_VIEW: DiscoverView = {
  status: "ready",
  ready: {
    modules: SAMPLE_DISCOVER_MODULES,
    selectedModuleId: "m-ejemplo-a",
    query: "",
    latest: SAMPLE_DISCOVER_LATEST,
    popular: SAMPLE_DISCOVER_POPULAR,
    sections: [],
    filters: [],
    activeFilters: {},
    catalog: SAMPLE_DISCOVER_CATALOG,
  },
};
