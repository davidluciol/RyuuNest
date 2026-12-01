import { t } from "../../src/i18n";
import { describe, expect, it } from "vitest";

import {
  EMPTY_DISCOVER_PAGE,
  hasNsfwBorder,
  discoverCardMarks,
  countHiddenNsfwModules,
  moduleErrorView,
  moduleErrorCopy,
  sameDiscoverModules,
  countActiveFilters,
  showDiscoverRows,
  toggleFilterValue,
  viewWhileReloading,
  withActiveFilters,
  SAMPLE_DISCOVER_VIEW,
  type DiscoverView,
  reconcileSelectedModuleId,
  resolveSelectedModuleId,
  SAMPLE_DISCOVER_MODULES,
  blursDiscoverCover,
  visibleDiscoverFilters,
  visibleDiscoverModules,
  type DiscoverEntry,
  type DiscoverFilter,
  type DiscoverModule,
} from "../../src/screens/discover/discoverFixtures";

describe("visibleDiscoverFilters (F87, RF-35)", () => {
  const groups: DiscoverFilter[] = [
    {
      id: "content",
      label: "Contenido",
      multi: false,
      options: [
        { value: "sfw", label: "SFW" },
        { value: "nsfw", label: "NSFW (+18)" },
      ],
    },
    { id: "adult", label: "Adultos", multi: false, options: [{ value: "x", label: "+18" }] },
    { id: "genre", label: "Género", multi: true, options: [{ value: "horror", label: "Terror" }] },
  ];

  it("con el ajuste NSFW encendido deja todas las opciones", () => {
    expect(visibleDiscoverFilters(groups, true)).toEqual(groups);
  });

  it("con el ajuste apagado quita las opciones NSFW y los grupos que quedan vacíos", () => {
    expect(visibleDiscoverFilters(groups, false)).toEqual([
      { ...groups[0], options: [{ value: "sfw", label: "SFW" }] },
      groups[2],
    ]);
  });
});

/**
 * F15 — lógica pura de la pantalla Descubrir (RF-9 a RF-11, RF-35):
 * visibilidad NSFW del selector y de las listas, selección recordada del
 * último módulo y forma de la página del catálogo.
 */

const MODULES: DiscoverModule[] = [
  {
    id: "m-a",
    name: "Módulo de ejemplo A",
    nsfw: false,
    hasPopular: true,
    hasLatest: true,
    paginates: true,
  },
  {
    id: "m-b",
    name: "Módulo de ejemplo B",
    nsfw: false,
    hasPopular: false,
    hasLatest: true,
    paginates: true,
  },
  {
    id: "m-x",
    name: "Módulo para mayores",
    nsfw: true,
    hasPopular: true,
    hasLatest: true,
    paginates: true,
  },
];

function entry(overrides: Partial<DiscoverEntry> & { seriesId: string }): DiscoverEntry {
  return {
    moduleId: "m-a",
    title: `Serie ${overrides.seriesId}`,
    kind: null,
    nsfw: false,
    hint: null,
    ...overrides,
  };
}

describe("visibleDiscoverModules (RF-35)", () => {
  it("apagado el filtro, un módulo NSFW no aparece en el selector", () => {
    const ids = visibleDiscoverModules(MODULES, false).map((m) => m.id);
    expect(ids).toEqual(["m-a", "m-b"]);
  });

  it("encendido el filtro, el módulo NSFW sí aparece", () => {
    const ids = visibleDiscoverModules(MODULES, true).map((m) => m.id);
    expect(ids).toEqual(["m-a", "m-b", "m-x"]);
  });
});

describe("resolveSelectedModuleId (RF-9: se recuerda el último)", () => {
  it("si el módulo recordado está visible, se conserva", () => {
    expect(resolveSelectedModuleId(MODULES, "m-b")).toBe("m-b");
  });

  it("el módulo recordado NSFW no vale con el filtro apagado: cae al primer visible", () => {
    const visible = visibleDiscoverModules(MODULES, false);
    expect(resolveSelectedModuleId(visible, "m-x")).toBe("m-a");
  });

  it("sin recuerdo (o módulo desinstalado), se elige el primero visible", () => {
    const visible = visibleDiscoverModules(MODULES, false);
    expect(resolveSelectedModuleId(visible, null)).toBe("m-a");
    expect(resolveSelectedModuleId(visible, "m-fantasma")).toBe("m-a");
  });

  it("sin módulos visibles no hay selección", () => {
    expect(resolveSelectedModuleId([], null)).toBeNull();
  });
});

describe("blursDiscoverCover (RF-36 en las listas)", () => {
  it("apagado el interruptor, las series NSFW se ven difuminadas; encendido, nítidas", () => {
    const plus = entry({ seriesId: "plus", nsfw: true });
    expect(blursDiscoverCover(plus, false)).toBe(true);
    expect(blursDiscoverCover(plus, true)).toBe(false);
    expect(blursDiscoverCover(entry({ seriesId: "ok" }), false)).toBe(false);
  });
});

describe("página del catálogo", () => {
  it("la página vacía es la página 1 sin entradas y sin siguiente", () => {
    expect(EMPTY_DISCOVER_PAGE).toEqual({ page: 1, entries: [], hasNext: false });
  });

  it("los datos de ejemplo nombran solo módulos conocidos", () => {
    const ids = new Set(SAMPLE_DISCOVER_MODULES.map((m) => m.id));
    expect(ids.has("m-ejemplo-a")).toBe(true);
    expect(ids.has("m-ejemplo-b")).toBe(true);
  });
});

describe("reconcileSelectedModuleId (RF-35: el selector sigue al ajuste NSFW)", () => {
  const ONLY_NSFW: DiscoverModule[] = [
    {
      id: "m-x",
      name: "Solo adultos",
      nsfw: true,
      hasPopular: true,
      hasLatest: true,
      paginates: true,
    },
  ];

  it("con solo módulos NSFW y el filtro apagado no hay selección", () => {
    expect(reconcileSelectedModuleId(ONLY_NSFW, false, null, null)).toBeNull();
  });

  it("al encender NSFW elige el módulo que antes estaba oculto", () => {
    expect(reconcileSelectedModuleId(ONLY_NSFW, true, null, null)).toBe("m-x");
  });

  it("conserva la selección actual mientras siga visible", () => {
    expect(reconcileSelectedModuleId(MODULES, false, "m-b", "m-a")).toBe("m-b");
  });

  it("si la selección actual queda oculta al apagar NSFW, cae al recordado o al primero visible", () => {
    expect(reconcileSelectedModuleId(MODULES, false, "m-x", "m-b")).toBe("m-b");
    expect(reconcileSelectedModuleId(MODULES, false, "m-x", null)).toBe("m-a");
  });
});

describe("countHiddenNsfwModules (aviso de módulos ocultos por NSFW)", () => {
  it("con el filtro apagado cuenta los módulos NSFW instalados", () => {
    expect(countHiddenNsfwModules(MODULES, false)).toBe(1);
  });

  it("con el filtro encendido no hay ninguno oculto", () => {
    expect(countHiddenNsfwModules(MODULES, true)).toBe(0);
  });
});

describe("moduleErrorView · el error de un módulo conserva el selector (F32)", () => {
  const error = { moduleName: "Módulo A", cause: "Tiempo agotado", code: "TIMEOUT" };

  it("lleva los módulos y el elegido para poder cambiar de módulo", () => {
    expect(moduleErrorView(error, MODULES, "m-a")).toEqual({
      status: "error",
      error,
      modules: MODULES,
      selectedModuleId: "m-a",
    });
  });

  it("sin módulos (fallo de arranque) no añade selector", () => {
    expect(moduleErrorView(error, [], null)).toEqual({ status: "error", error });
  });
});

describe("#209 · error de módulo con filtros", () => {
  const blocked = { moduleName: "M", cause: "El sitio respondió 403", code: "BLOCKED" };

  it("con filtros activos la vista de error permite limpiarlos", () => {
    expect(moduleErrorView(blocked, MODULES, "m-a", true)).toMatchObject({ canClearFilters: true });
    expect(moduleErrorView(blocked, [], null, true)).toMatchObject({ canClearFilters: true });
    expect(moduleErrorView(blocked, MODULES, "m-a")).not.toHaveProperty("canClearFilters");
  });

  it("BLOCKED se explica como protección del sitio; el resto conserva su causa", () => {
    expect(moduleErrorCopy(blocked)).toEqual({
      title: t("state.error.blocked.title"),
      message: t("state.error.blocked.message"),
    });
    expect(moduleErrorCopy({ ...blocked, code: "PARSE" })).toEqual({
      title: t("state.error.module.title"),
      message: blocked.cause,
    });
  });
});

describe("sameDiscoverModules · releer los módulos al volver a Aventuras (F32)", () => {
  it("la misma lista (mismo orden y datos) no cuenta como cambio", () => {
    expect(sameDiscoverModules(MODULES, [...MODULES])).toBe(true);
  });

  it("un módulo desactivado, instalado o desinstalado sí cuenta como cambio", () => {
    expect(sameDiscoverModules(MODULES, MODULES.slice(1))).toBe(false);
    expect(sameDiscoverModules(MODULES.slice(1), MODULES)).toBe(false);
  });

  it("cambiar el nombre o los indicadores del módulo también cuenta", () => {
    const renamed = MODULES.map((m, i) => (i === 0 ? { ...m, name: "Otro nombre" } : m));
    const noLatest = MODULES.map((m, i) => (i === 0 ? { ...m, hasLatest: false } : m));
    expect(sameDiscoverModules(MODULES, renamed)).toBe(false);
    expect(sameDiscoverModules(MODULES, noLatest)).toBe(false);
  });
});

describe("showDiscoverRows (F38)", () => {
  it("con consulta solo se ven los resultados: las filas «Más recientes/Populares» se ocultan", () => {
    expect(showDiscoverRows("")).toBe(true);
    expect(showDiscoverRows("   ")).toBe(true);
    expect(showDiscoverRows("dragon")).toBe(false);
  });
});

describe("filtros de etiquetas (F50)", () => {
  it("toggleFilterValue añade, quita y borra el grupo vacío", () => {
    const a = toggleFilterValue({}, "genre", "horror");
    expect(a).toEqual({ genre: ["horror"] });
    const b = toggleFilterValue(a, "genre", "seinen");
    expect(b).toEqual({ genre: ["horror", "seinen"] });
    expect(toggleFilterValue(b, "genre", "horror")).toEqual({ genre: ["seinen"] });
    expect(toggleFilterValue({ genre: ["horror"] }, "genre", "horror")).toEqual({});
  });

  it("en un grupo de elección única (select) elegir otra opción reemplaza y repetir deselecciona", () => {
    const a = toggleFilterValue({}, "sort", "name", false);
    expect(a).toEqual({ sort: ["name"] });
    expect(toggleFilterValue(a, "sort", "views", false)).toEqual({ sort: ["views"] });
    expect(toggleFilterValue(a, "sort", "name", false)).toEqual({});
  });

  it("countActiveFilters suma las etiquetas elegidas de todos los grupos", () => {
    expect(countActiveFilters({})).toBe(0);
    expect(countActiveFilters({ genre: ["a", "b"], demo: ["c"] })).toBe(3);
  });

  it("con filtros activos se ocultan las filas, igual que con consulta", () => {
    expect(showDiscoverRows("", {})).toBe(true);
    expect(showDiscoverRows("", { genre: ["horror"] })).toBe(false);
    expect(showDiscoverRows("x", {})).toBe(false);
  });
});

describe("recarga al cambiar filtros (F50)", () => {
  const ready: DiscoverView = SAMPLE_DISCOVER_VIEW;

  it("al cambiar filtros se conserva la pantalla (y la hoja abierta) mientras recarga", () => {
    expect(viewWhileReloading(ready, true)).toBe(ready);
    expect(viewWhileReloading(ready, false)).toEqual({ status: "loading" });
    expect(viewWhileReloading({ status: "loading" }, true)).toEqual({ status: "loading" });
  });

  it("la selección se refleja al instante en la vista, sin esperar a los datos", () => {
    const next = withActiveFilters(ready, { genre: ["horror"] });
    expect(next.status === "ready" && next.ready.activeFilters).toEqual({ genre: ["horror"] });
    expect(withActiveFilters({ status: "loading" }, { genre: ["a"] })).toEqual({
      status: "loading",
    });
  });
});

describe("discoverCardMarks · la insignia «18+» es solo para obras NSFW", () => {
  const base = { seriesId: "s", moduleId: "m", title: "T", kind: null, nsfw: false, hint: null };

  it("una obra NSFW lleva insignia y borde", () => {
    expect(discoverCardMarks({ ...base, nsfw: true })).toEqual({ nsfw: true, nsfwBorder: true });
  });

  it("seinen, josei o hentai sin marca NSFW conservan el borde (F97) pero no la insignia", () => {
    for (const badge of ["Seinen", "Josei", "Hentai"]) {
      expect(discoverCardMarks({ ...base, badges: [badge] })).toEqual({
        nsfw: false,
        nsfwBorder: true,
      });
    }
  });

  it("sin nada de eso no lleva marca", () => {
    expect(discoverCardMarks(base)).toEqual({ nsfw: false, nsfwBorder: false });
  });
});

describe("hasNsfwBorder · borde naranja en Aventuras (F97)", () => {
  const base = { seriesId: "s", moduleId: "m", title: "T", kind: null, nsfw: false, hint: null };

  it("lleva borde si el módulo lo marca nsfw o trae hentai, seinen o josei (sin mayúsculas ni acentos)", () => {
    expect(hasNsfwBorder({ ...base, nsfw: true })).toBe(true);
    expect(hasNsfwBorder({ ...base, badges: ["Acción", "SEINEN"] })).toBe(true);
    expect(hasNsfwBorder({ ...base, badges: ["Hentai"] })).toBe(true);
    expect(hasNsfwBorder({ ...base, badges: [" josei "] })).toBe(true);
  });

  it("sin esas etiquetas ni nsfw no lleva borde, y no inventa etiquetas parecidas", () => {
    expect(hasNsfwBorder(base)).toBe(false);
    expect(hasNsfwBorder({ ...base, badges: ["Shounen", "★ 8.1", "Seinen Plus"] })).toBe(false);
  });
});
