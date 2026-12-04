import { t } from "@ryuunest/i18n";
import { iconSize } from "@ryuunest/ui-tokens";

import { Eye, EyeOff } from "../icons";
import "./readToggle.css";

/**
 * #208 — ojo de la fila de capítulo. El icono muestra la acción: abierto marca como visto,
 * tachado lo quita. Va junto a la fila, nunca dentro de su botón.
 */
export default function ReadToggle({
  read,
  chapter,
  onToggle,
  testID,
}: {
  read: boolean;
  /** Título del capítulo, para la etiqueta accesible. */
  chapter: string;
  onToggle: (read: boolean) => void;
  testID?: string | undefined;
}) {
  const label = t(read ? "series.markUnread" : "series.markRead", { chapter });
  const Icon = read ? EyeOff : Eye;
  return (
    <button
      type="button"
      className="read-toggle"
      aria-label={label}
      title={label}
      onClick={() => onToggle(!read)}
      data-testid={testID}
    >
      <Icon size={iconSize.lg} aria-hidden />
    </button>
  );
}
