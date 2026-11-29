import { describe, expect, it } from "vitest";

import type { Chapter } from "@ryuunest/core";

import {
  continueChapter,
  previousUnread,
  readerChapters,
  readingOrder,
} from "../../src/reader/readingOrder";

/**
 * F18 — `ReaderState` pide los capítulos «en orden de lectura» (del primero al último), pero
 * `SeriesDetails.chapters` llega «más nuevo primero» según el contrato (y el sitio falso lo
 * entrega ascendente). El orden se decide por el número de capítulo, no por quien llame.
 */

function chapter(id: string, number: number | undefined, groups: string[] = ["r-1"]): Chapter {
  return {
    id,
    title: `Título ${id}`,
    ...(number === undefined ? {} : { number }),
    releases: groups.map((group) => ({ id: group, group: `Grupo ${group}` })),
  };
}

describe("readingOrder", () => {
  it("ordena de menor a mayor número, venga como venga", () => {
    const newestFirst = [chapter("c3", 3), chapter("c2", 2), chapter("c1", 1)];
    const oldestFirst = [chapter("c1", 1), chapter("c2", 2), chapter("c3", 3)];
    const shuffled = [chapter("c2", 2), chapter("c3", 3), chapter("c1", 1)];

    for (const input of [newestFirst, oldestFirst, shuffled]) {
      expect(readingOrder(input).map((c) => c.id)).toEqual(["c1", "c2", "c3"]);
    }
  });

  it("respeta los decimales (capítulo 10.5 entre el 10 y el 11)", () => {
    const input = [chapter("c11", 11), chapter("c10-5", 10.5), chapter("c10", 10)];

    expect(readingOrder(input).map((c) => c.id)).toEqual(["c10", "c10-5", "c11"]);
  });

  it("sin números en todos los capítulos, invierte la lista (el contrato la entrega más nuevo primero)", () => {
    const input = [chapter("nuevo", undefined), chapter("medio", 5), chapter("viejo", undefined)];

    expect(readingOrder(input).map((c) => c.id)).toEqual(["viejo", "medio", "nuevo"]);
  });

  it("no modifica la lista original", () => {
    const input = [chapter("c2", 2), chapter("c1", 1)];
    readingOrder(input);

    expect(input.map((c) => c.id)).toEqual(["c2", "c1"]);
  });
});

describe("readerChapters", () => {
  const chapters = [chapter("c1", 1, ["r-a", "r-b"]), chapter("c2", 2, ["r-a"])];

  it("convierte cada capítulo con su título y la edición preferida (o la primera)", () => {
    expect(readerChapters(chapters, "r-b")).toEqual([
      { chapterId: "c1", title: "Título c1", releaseId: "r-b", pageTotal: null },
      { chapterId: "c2", title: "Título c2", releaseId: "r-a", pageTotal: null },
    ]);
  });

  it("sin preferencia usa la primera edición de cada capítulo", () => {
    expect(readerChapters(chapters, null).map((c) => c.releaseId)).toEqual(["r-a", "r-a"]);
  });
});

describe("previousUnread (#181)", () => {
  const items = [
    { id: "ch-1", state: "completed" as const },
    { id: "ch-2", state: "unread" as const },
    { id: "ch-3", state: "in-progress" as const },
    { id: "ch-4", state: "unread" as const },
    { id: "ch-5", state: "unread" as const },
  ];

  it("devuelve los anteriores al actual que no están terminados, en orden de lectura", () => {
    expect(previousUnread(items, "ch-4")).toEqual(["ch-2", "ch-3"]);
  });

  it("sin anteriores pendientes o con un capítulo desconocido, no hay nada", () => {
    expect(previousUnread(items, "ch-2")).toEqual([]);
    expect(previousUnread(items, "otro")).toEqual([]);
  });
});

describe("continueChapter (botón «Continuar» de la ficha)", () => {
  // Como llega del contrato: más nuevo primero.
  const chapters = [chapter("c3", 3), chapter("c2", 2), chapter("c1", 1)];
  const at = (chapterId: string) => ({ chapterId, pageIndex: 5, pageTotal: 10 });

  it("sin leer: vuelve al capítulo con progreso", () => {
    expect(continueChapter(chapters, at("c2"), new Set())?.id).toBe("c2");
  });

  it("ya leído: ofrece el siguiente en orden de lectura", () => {
    expect(continueChapter(chapters, at("c2"), new Set(["c2"]))?.id).toBe("c3");
  });

  it("el último ya leído se queda como está", () => {
    expect(continueChapter(chapters, at("c3"), new Set(["c3"]))?.id).toBe("c3");
  });

  it("sin progreso o con un capítulo que el módulo ya no entrega, no hay qué continuar", () => {
    expect(continueChapter(chapters, null, new Set())).toBeUndefined();
    expect(continueChapter(chapters, at("borrado"), new Set())).toBeUndefined();
  });
});
