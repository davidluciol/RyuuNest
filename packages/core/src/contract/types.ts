/**
 * Tipos de datos y del contrato de módulos (SPEC §6.1–6.3 y §6.5).
 *
 * Son la API pública que implementa cada módulo (declarativo o script) y la forma
 * en que la app consume los resultados. Sin dependencias de plataforma.
 */

/** Tipos de obra soportados (D-13). */
export type MediaKind = "manga" | "manhua" | "manhwa" | "comic";

/**
 * Capacidades que un manifest puede declarar (SPEC §6.1). `details` y `pages`
 * se admiten como informativas desde P-82 (la forma del `zonatmo` real); los
 * métodos obligatorios del contrato no cambian (§6.3). F83: `paginated` (`list` y
 * `search` pagan con `hasNext`) y `sortLatest` (el buscador puede ordenar por más
 * reciente) se declaran; si faltan, la app oculta esa sección para el módulo.
 */
export type ModuleCapability =
  | "popular"
  | "latest"
  | "search"
  | "details"
  | "pages"
  | "home"
  | "list"
  | "filters"
  | "paginated"
  | "sortLatest";

/** Estado de publicación de una serie. */
export type SeriesStatus = "ongoing" | "completed" | "hiatus" | "cancelled" | "unknown";

/** Página de resultados paginados. */
export interface Page<T> {
  items: T[];
  hasNext: boolean;
}

/** Referencia a una imagen, con cabeceras opcionales para su descarga. */
export interface ImageRef {
  url: string;
  headers?: Record<string, string>;
}

/** Resumen de serie para listas y búsquedas (SPEC §6.2). */
export interface SeriesSummary {
  /**
   * Identificador estable y relativo al sitio (por ejemplo una ruta), nunca una
   * URL absoluta: los dominios cambian. La clave real es `(moduleId, id)`.
   */
  id: string;
  title: string;
  cover?: ImageRef;
  kind?: MediaKind;
  nsfw?: boolean;
  /** Etiquetas cortas, por ejemplo "Seinen" o "★ 8.1". */
  badges?: string[];
  /** Texto secundario, por ejemplo "hace 2 h · Grupo X". */
  hint?: string;
  /**
   * Tarjeta incompleta (T45): solo trae `id` y `title` provisional. La app la completa
   * con `summaries` cuando se ve. Un módulo sin `summaries` la deja como esqueleto.
   */
  pending?: boolean;
}

/** Edición concreta de un capítulo (grupo o release), SPEC §6.2. */
export interface Release {
  id: string;
  group?: string;
  /** Fecha de publicación en ISO 8601. */
  publishedAt?: string;
}

/** Capítulo con al menos una edición. */
export interface Chapter {
  id: string;
  title: string;
  number?: number;
  /** Al menos una edición. */
  releases: Release[];
}

/** Detalle completo de una serie (SPEC §6.2). */
export interface SeriesDetails extends SeriesSummary {
  description?: string;
  genres: string[];
  status: SeriesStatus;
  altTitles: string[];
  extra: Record<string, string>;
  /** Capítulos, más nuevo primero por defecto. */
  chapters: Chapter[];
}

/** Páginas de un capítulo en una edición concreta. */
export interface ChapterPages {
  title?: string;
  images: ImageRef[];
}

/** Manifest de un módulo (SPEC §6.1). */
export interface ModuleManifest {
  /** `[a-z0-9-]`, único dentro del repo. */
  id: string;
  name: string;
  /** Versión semver del módulo. */
  version: string;
  /** Versión del contrato que implementa. */
  apiVersion: 1;
  runtime: "declarative" | "script";
  kinds: MediaKind[];
  /** Idioma BCP 47, por ejemplo "es" o "en". */
  lang: string;
  /** El módulo completo es NSFW. */
  nsfw: boolean;
  /** El sitio a veces pide resolver un reto anti-bot (Cloudflare o similar); se avisa antes (#183). */
  antiBot?: boolean;
  baseUrl: string;
  /**
   * Métodos que declara el módulo. `search`, `details` y `pages` siempre son
   * obligatorios en la `ModuleApi` (SPEC §6.3); declararlos es informativo y
   * se admite por compatibilidad con módulos publicados (P-82). `popular` y
   * `latest` son las únicas que cambian qué ofrece la API.
   */
  capabilities: ModuleCapability[];
  /** Dominios a los que el módulo puede llamar. */
  permissions: { domains: string[] };
  /**
   * Política de red propia (G6). `minDelayMs`: pausa mínima entre peticiones al
   * mismo dominio, entera y dentro de `MODULE_MIN_DELAY_RANGE`; sin ella, la del host.
   */
  network?: { minDelayMs?: number };
  /** Archivo de entrada dentro del paquete. */
  entry: string;
  minAppVersion?: string;
  author?: string;
  homepage?: string;
  /** T45: pista del buscador (sintaxis que entiende el sitio); sustituye al texto por defecto. */
  searchHint?: string;
  license?: string;
}

/** Sección del inicio de un sitio (`home()`, T43). */
export interface HomeSection extends Page<SeriesSummary> {
  id: string;
  title: string;
  kind?: "list" | "carousel" | "genres";
}

/** Inicio propio de un sitio (`home()`, T43). */
export interface ModuleHome {
  sections: HomeSection[];
}

/** Filtro que admite el buscador del sitio (`filters()`, T43). */
export interface SearchFilter {
  id: string;
  label: string;
  type: "text" | "select" | "multi" | "tags";
  options?: { value: string; label: string }[];
}

/** Filtros activos de una búsqueda: `{ [filterId]: valor }` (T43). */
export type SearchFilterValues = Record<string, string | string[]>;

/** Interfaz que implementa un módulo (SPEC §6.3). */
export interface ModuleApi {
  popular?(page: number): Promise<Page<SeriesSummary>>;
  latest?(page: number): Promise<Page<SeriesSummary>>;
  search(query: string, page: number, filters?: SearchFilterValues): Promise<Page<SeriesSummary>>;
  details(seriesId: string): Promise<SeriesDetails>;
  pages(chapterId: string, releaseId: string): Promise<ChapterPages>;
  /** Contrato dinámico (T43, aditivo): secciones propias del sitio. */
  home?(): Promise<ModuleHome>;
  /** Más series de una sección de `home()`. */
  list?(sectionId: string, page: number): Promise<Page<SeriesSummary>>;
  /** Filtros que admite `search`. */
  filters?(): Promise<SearchFilter[]>;
  /** Completa tarjetas `pending` (T45). Los ids que falten se omiten del resultado. */
  summaries?(ids: string[]): Promise<SeriesSummary[]>;
}

/**
 * Inicio de petición del host (SPEC §6.5). Definitivo desde T37 (ADR-0003, R4): el
 * uso real de los módulos publicados lo avala sin cambios de forma.
 */
export interface HostRequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

/**
 * Respuesta del host (SPEC §6.5). Definitivo desde T37 (ADR-0003, R4).
 */
export interface HostResponse {
  status: number;
  headers: Record<string, string>;
  /** URL final tras seguir las redirecciones; la pedida si no hubo ninguna. */
  url: string;
  text(): Promise<string>;
  /** Cuerpo sin decodificar (p. ej. listas binarias de IDs); `text()` pierde los bytes ≥ 0x80. */
  bytes(): Promise<Uint8Array>;
}

/**
 * Elemento de un documento HTML parseado (selectores CSS tipo jQuery). Definitivo
 * desde T37 (ADR-0003, R4).
 */
export interface HtmlElement {
  attr(name: string): string | undefined;
  text(): string;
  select(selector: string): HtmlElement[];
}

/**
 * Documento HTML con selectores CSS (SPEC §6.5). Definitivo desde T37 (ADR-0003, R4).
 */
export interface HtmlDocument {
  select(selector: string): HtmlElement[];
  find(selector: string): HtmlElement[];
}

/**
 * API del host para módulos script (SPEC §6.5). El host aplica por defecto
 * permiso por dominio, tiempo límite, límite de concurrencia y pausa mínima.
 */
export interface Host {
  fetch(url: string, init?: HostRequestInit): Promise<HostResponse>;
  html(text: string): HtmlDocument;
  log(level: "debug" | "info" | "warn" | "error", message: string, data?: unknown): void;
  settings: { get(key: string): string | undefined; set(key: string, value: string): void };
}
