import type { ReaderMode } from "@ryuunest/core";

import { tapActionFor } from "../../../reader/readerLayout";

/**
 * F23 — lector con control remoto (RF-25, AC-9). Puro: traduce una tecla a una acción del lector.
 * Con los controles visibles las flechas y OK son del foco nativo, que recorre las barras.
 */

export type ReaderKey = "up" | "down" | "left" | "right" | "select";
export type ReaderKeyAction = "scrollUp" | "scrollDown" | "previous" | "next" | "toggleControls";

/** `eventType` de `onHWKeyEvent` (D-pad nativo de RN) o `KeyboardEvent.key` del navegador. */
const KEYS: Readonly<Record<string, ReaderKey>> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  select: "select",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "select",
};

/** Fracción del alto visible que avanza ↑/↓ en vertical: deja una franja para no perder el hilo. */
export const KEY_SCROLL_FRACTION = 0.8;

export function readerKeyFrom(name: string): ReaderKey | null {
  return KEYS[name] ?? null;
}

export function readerKeyAction(
  key: ReaderKey,
  mode: ReaderMode,
  controlsVisible: boolean,
): ReaderKeyAction | null {
  if (controlsVisible) return null;
  if (key === "select") return "toggleControls";
  if (mode === "vertical") {
    if (key === "up") return "scrollUp";
    if (key === "down") return "scrollDown";
    return key === "right" ? "next" : "previous";
  }
  if (key === "up") return "previous";
  if (key === "down") return "next";
  // Los lados, como las zonas táctiles (invertidas en D→I).
  const action = tapActionFor(key, mode, false);
  return action === "next" || action === "previous" ? action : null;
}
