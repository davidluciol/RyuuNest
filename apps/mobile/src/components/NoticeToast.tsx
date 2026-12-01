import { StyleSheet, View } from "react-native";
import { spacing } from "@ryuunest/ui-tokens";

import type { ToastSeverity } from "./errorNoticeStyles";
import Toast from "./Toast";

/**
 * F34.2 — único patrón de aviso transitorio de las pantallas: un `Toast`
 * anclado abajo, sin el bloque ad hoc con «Cerrar». Nada si no hay aviso.
 */

export interface NoticeToastProps {
  notice: {
    message: string;
    severity: ToastSeverity;
    actionLabel?: string;
    onAction?: () => void;
  } | null;
  onClose?: (() => void) | undefined;
  /** Distancia al borde inferior; la sube quien tiene debajo la barra de pestañas. */
  bottom?: number;
  testID?: string;
}

const noop = () => {};

export default function NoticeToast({ notice, onClose, bottom, testID }: NoticeToastProps) {
  if (notice === null) return null;
  return (
    <View style={[styles.wrap, bottom === undefined ? null : { bottom }]} pointerEvents="box-none">
      <Toast
        {...notice}
        // Estable a propósito: el temporizador del toast se reinicia si cambia.
        onClose={onClose ?? noop}
        {...(testID !== undefined ? { testID } : {})}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: spacing.md, right: spacing.md, bottom: spacing.lg },
});
