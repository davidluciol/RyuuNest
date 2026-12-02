import { describe, expect, it } from "vitest";

import { blursSeriesCover } from "../../src/screens/series/seriesLogic";
import {
  chapterState,
  preferredRelease,
  type SeriesProgress,
} from "../../src/screens/series/seriesFixtures";

describe("blursSeriesCover (RF-36 en la ficha)", () => {
  it("difumina la portada NSFW solo con el interruptor apagado", () => {
    expect(blursSeriesCover({ nsfw: true }, false)).toBe(true);
    expect(blursSeriesCover({ nsfw: true }, true)).toBe(false);
    expect(blursSeriesCover({ nsfw: false }, false)).toBe(false);
  });
});

describe("series detail fixture helpers", () => {
  it("derives the three chapter states from progress and read ids", () => {
    const progress: SeriesProgress = {
      chapterId: "ch-2",
      pageIndex: 4,
      pageTotal: 10,
    };

    expect(chapterState("ch-1", progress, new Set(["ch-1"]))).toBe("completed");
    expect(chapterState("ch-2", progress, new Set())).toBe("in-progress");
    expect(chapterState("ch-3", progress, new Set())).toBe("unread");
  });

  it("keeps the preferred release when a chapter offers it", () => {
    const releases = [
      { id: "r-oficial", group: "Equipo Ryuu" },
      { id: "r-alt", group: "Escuadrón Noche" },
    ];

    expect(preferredRelease(releases, "r-alt")).toEqual(releases[1]);
    expect(preferredRelease(releases, "missing")).toEqual(releases[0]);
    expect(preferredRelease(releases, null)).toEqual(releases[0]);
    // F17: lo guardado es el grupo, así vale en cualquier capítulo de la serie.
    expect(preferredRelease(releases, "Escuadrón Noche")).toEqual(releases[1]);
  });
});
