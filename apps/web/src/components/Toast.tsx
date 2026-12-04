import { useEffect } from "react";

import { type ErrorSeverity } from "@ryuunest/mobile-src/components/errorNoticeStyles";

import { X } from "../icons";
import "./toast.css";
import { t } from "@ryuunest/i18n";
import { iconSize } from "@ryuunest/ui-tokens";

/**
 * F25 — aviso transitorio (P-72): se cierra solo a los 4 s y no bloquea. Para
 * errores de acciones puntuales (F31: también se registran en `log` desde
 * quien los produce). El punto de color marca la severidad (nunca solo el
 * color: el mensaje también lo dice); el mensaje se muestra completo (T7).
 */
export interface ToastProps {
  message: string;
  severity?: ErrorSeverity | undefined;
  onClose?: (() => void) | undefined;
  testID?: string | undefined;
}

export default function Toast({ message, severity = "error", onClose, testID }: ToastProps) {
  useEffect(() => {
    if (onClose === undefined) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${severity}`} role="status" data-testid={testID}>
      <span className="toast-dot" aria-hidden />
      <span className="t-body-md toast-message">{message}</span>
      {onClose !== undefined && (
        <button type="button" className="toast-close" onClick={onClose} aria-label={t("toast.close")}>
          <X size={iconSize.md} aria-hidden />
        </button>
      )}
    </div>
  );
}
