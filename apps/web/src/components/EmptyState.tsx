import type { ReactNode } from "react";
import { defaultTheme, markers } from "@ryuunest/ui-tokens";

import Button from "./Button";
import DragonMarker from "./DragonMarker";
import "./emptyState.css";

/**
 * F24 — estado vacío web (SPEC §11.12): dragón mediano, título en Manrope,
 * mensaje atenuado y **una acción siguiente**. Sin tarjetas-mascota. Los textos
 * llegan ya traducidos por props (las cadenas viven en el catálogo, F10/P-112).
 */
export interface EmptyStateProps {
  title: string;
  /** Texto de apoyo opcional bajo el título. */
  message?: string | undefined;
  /** Acción siguiente; solo se omite si otro vacío de la misma pantalla ya la ofrece. */
  actionLabel?: string | undefined;
  /** Ilustración propia en lugar del dragón marcador. */
  illustration?: ReactNode;
  onAction?: (() => void) | undefined;
  testID?: string | undefined;
}

export default function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  illustration,
  testID,
}: EmptyStateProps) {
  return (
    <div className="empty-state" data-testid={testID}>
      {illustration ?? <DragonMarker size={markers.md} color={defaultTheme.colors.accent} />}
      <p className="t-headline-sm empty-title">{title}</p>
      {message ? <p className="t-body-md empty-message">{message}</p> : null}
      {actionLabel ? <Button label={actionLabel} onClick={onAction} /> : null}
    </div>
  );
}
