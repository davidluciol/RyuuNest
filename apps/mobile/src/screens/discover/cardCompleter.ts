import type { SeriesSummary } from "@ryuunest/core";

/**
 * T45 — completa tarjetas `pending` con `summaries` (SPEC §6.3): lotes de `batchSize`,
 * un lote en vuelo y caché por `(moduleId, id)` que sobrevive a la pantalla. Una tarjeta
 * que sale de vista antes de pedirse se cancela; un id que el módulo no devuelve, o un lote
 * que falla, queda fallido hasta `retry`.
 */

export const COMPLETION_BATCH = 6;

const cache = new Map<string, SeriesSummary>();

export interface CardCompleterOptions {
  moduleId: string;
  batchSize?: number;
  complete: (ids: string[]) => Promise<SeriesSummary[]>;
  onChange: () => void;
}

export interface CardCompleter {
  get(id: string): SeriesSummary | undefined;
  failed(id: string): boolean;
  request(id: string): void;
  cancel(id: string): void;
  retry(id: string): void;
}

export function createCardCompleter(options: CardCompleterOptions): CardCompleter {
  const { moduleId, complete, onChange, batchSize = COMPLETION_BATCH } = options;
  const key = (id: string): string => JSON.stringify([moduleId, id]);
  let queue: string[] = [];
  const requested = new Set<string>();
  const failedIds = new Set<string>();
  let inFlight = false;

  const pump = async (): Promise<void> => {
    if (inFlight || queue.length === 0) return;
    inFlight = true;
    const ids = queue.splice(0, batchSize);
    try {
      const done = await complete(ids);
      for (const summary of done) cache.set(key(summary.id), summary);
      for (const id of ids) if (!cache.has(key(id))) failedIds.add(id);
    } catch {
      for (const id of ids) failedIds.add(id);
    }
    inFlight = false;
    onChange();
    void pump();
  };

  const request = (id: string): void => {
    if (cache.has(key(id)) || requested.has(id)) return;
    requested.add(id);
    queue.push(id);
    void Promise.resolve().then(pump);
  };

  return {
    get: (id) => cache.get(key(id)),
    failed: (id) => failedIds.has(id),
    request,
    cancel(id) {
      // Solo sale de la cola lo que aún no viajó.
      if (queue.includes(id)) {
        queue = queue.filter((queued) => queued !== id);
        requested.delete(id);
      }
    },
    retry(id) {
      failedIds.delete(id);
      requested.delete(id);
      request(id);
      onChange();
    },
  };
}
