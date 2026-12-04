import { useEffect, useRef } from "react";
import { DeviceEventEmitter, Platform } from "react-native";

import { readerKeyFrom, type ReaderKey } from "./readerKeys";

/** `KeyEvent.ACTION_DOWN`: se atiende la pulsación, no la suelta. */
const KEY_DOWN = 0;

/**
 * F23 — teclas del control remoto en el lector. En Android, RN emite `onHWKeyEvent` desde
 * `ReactRootView.dispatchKeyEvent` sin `react-native-tvos` (P-43); en web, `keydown`.
 * `onKey` devuelve si atendió la tecla (en web se evita entonces la acción del navegador).
 */
export function useReaderKeys(enabled: boolean, onKey: (key: ReaderKey) => boolean): void {
  const onKeyRef = useRef(onKey);
  onKeyRef.current = onKey;
  useEffect(() => {
    if (!enabled) return;
    if (Platform.OS === "web") {
      const listener = (event: KeyboardEvent) => {
        const key = readerKeyFrom(event.key);
        if (key !== null && onKeyRef.current(key)) event.preventDefault();
      };
      window.addEventListener("keydown", listener);
      return () => window.removeEventListener("keydown", listener);
    }
    const subscription = DeviceEventEmitter.addListener(
      "onHWKeyEvent",
      (event: { eventType?: string; eventKeyAction?: number }) => {
        if (event.eventKeyAction !== KEY_DOWN || event.eventType === undefined) return;
        const key = readerKeyFrom(event.eventType);
        if (key !== null) onKeyRef.current(key);
      },
    );
    return () => subscription.remove();
  }, [enabled]);
}
