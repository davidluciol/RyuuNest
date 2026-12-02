import { describe, expect, it } from "vitest";

import { createCardCompleter } from "../../src/screens/discover/cardCompleter";

/** T45 — completa tarjetas `pending` en lotes de 6, un lote en vuelo, con caché. */

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const card = (id: string) => ({ id, title: "T" + id });

function setup(options: { fail?: boolean } = {}) {
  const calls: string[][] = [];
  const gates: (() => void)[] = [];
  const completer = createCardCompleter({
    moduleId: "m" + Math.random(),
    batchSize: 6,
    complete: (ids) => {
      calls.push(ids);
      return new Promise((resolve, reject) => {
        gates.push(() => (options.fail === true ? reject(new Error("x")) : resolve(ids.map(card))));
      });
    },
    onChange: () => undefined,
  });
  return { calls, gates, completer };
}

describe("createCardCompleter", () => {
  it("pide de 6 en 6 y solo un lote a la vez", async () => {
    const { calls, gates, completer } = setup();
    for (let i = 1; i <= 8; i += 1) completer.request(String(i));
    await flush();
    expect(calls).toEqual([["1", "2", "3", "4", "5", "6"]]);
    gates[0]?.();
    await flush();
    expect(calls).toHaveLength(2);
    expect(calls[1]).toEqual(["7", "8"]);
    expect(completer.get("3")).toEqual(card("3"));
  });

  it("no repite lo ya pedido ni lo cancelado antes de salir", async () => {
    const { calls, completer } = setup();
    completer.request("1");
    completer.request("1");
    completer.request("2");
    completer.cancel("2");
    await flush();
    expect(calls).toEqual([["1"]]);
  });

  it("un id que el módulo no devuelve queda fallido y se reintenta", async () => {
    const calls: string[][] = [];
    const completer = createCardCompleter({
      moduleId: "falta",
      batchSize: 6,
      complete: async (ids) => {
        calls.push(ids);
        return calls.length === 1 ? [] : ids.map(card);
      },
      onChange: () => undefined,
    });
    completer.request("9");
    await flush();
    expect(completer.failed("9")).toBe(true);
    completer.retry("9");
    await flush();
    expect(completer.get("9")).toEqual(card("9"));
    expect(completer.failed("9")).toBe(false);
  });

  it("un lote que lanza marca todos como fallidos sin romper", async () => {
    const { gates, completer } = setup({ fail: true });
    completer.request("1");
    await flush();
    gates[0]?.();
    await flush();
    expect(completer.failed("1")).toBe(true);
  });
});
