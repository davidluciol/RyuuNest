import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import Button from "./Button";
import DragonMarker from "./DragonMarker";
import { type StateScale, messageStyle, stateColors, stateStyle, titleStyle } from "./stateStyles";
import { textStyle } from "./textStyle";

/**
 * F08 — estado vacío (SPEC §11.12): dragon mediano (biblioteca vacía, sin
 * resultados), título en Manrope, mensaje atenuado y **una acción siguiente**
 * (añadir repo, explorar…). Sin tarjetas-mascota (T4). Los textos llegan por
 * props (las cadenas van al archivo de traducciones, F10).
 */

const colors = stateColors();

export interface EmptyStateProps {
  title: string;
  /** Texto de apoyo opcional bajo el título. */
  message?: string;
  /** Acción siguiente: toda pantalla vacía lleva una; solo se omite si otro vacío de la misma pantalla ya la ofrece. */
  actionLabel?: string;
  onAction?: () => void;
  /** Escala del dragón: mediano por defecto (§11.12). */
  scale?: StateScale;
  /** Ilustración propia en lugar del dragón marcador (F56: «el dragón sin tesoros»). */
  illustration?: ReactNode;
}

export default function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  scale = "md",
  illustration,
}: EmptyStateProps) {
  const shape = stateStyle(scale);
  return (
    <View style={[styles.block, { gap: shape.gap, padding: shape.padding }]}>
      {illustration ?? <DragonMarker size={shape.dragonSize} color={colors.dragon} />}
      <Text style={[styles.title, { color: colors.title }]} numberOfLines={2}>
        {title}
      </Text>
      {message ? <Text style={[styles.message, { color: colors.message }]}>{message}</Text> : null}
      {actionLabel ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    alignItems: "center",
  },
  title: { ...textStyle(titleStyle()), textAlign: "center" },
  message: { ...textStyle(messageStyle()), textAlign: "center" },
});
