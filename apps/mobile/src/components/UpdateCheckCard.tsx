import { t } from "../i18n";
import Button from "./Button";
import SettingsCard from "./SettingsCard";
import SettingsRow from "./SettingsRow";
import Switch from "./Switch";

/** #207 — Ajustes: aviso automático de versiones nuevas y búsqueda a mano. */

export type UpdateCheckStatus =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "current" }
  | { kind: "available"; version: string }
  | { kind: "error" };

export interface UpdateCheckCardProps {
  version: string;
  enabled: boolean;
  status: UpdateCheckStatus;
  onToggle?: (on: boolean) => void;
  onCheck?: () => void;
  /** Abre la página del release; la descarga y la instalación las hace la persona. */
  onOpen?: () => void;
}

function statusText(version: string, status: UpdateCheckStatus): string {
  switch (status.kind) {
    case "checking":
      return t("settings.updates.checking");
    case "current":
      return t("settings.updates.current", { version });
    case "available":
      return t("settings.updates.available", { version: status.version });
    case "error":
      return t("settings.updates.error");
    case "idle":
      return t("settings.updates.version", { version });
  }
}

export default function UpdateCheckCard({
  version,
  enabled,
  status,
  onToggle,
  onCheck,
  onOpen,
}: UpdateCheckCardProps) {
  return (
    <SettingsCard>
      <SettingsRow
        label={t("settings.updates.auto")}
        hint={t("settings.updates.autoHint")}
        right={
          <Switch
            value={enabled}
            onValueChange={(on) => onToggle?.(on)}
            accessibilityLabel={t("settings.updates.auto")}
          />
        }
      />
      <SettingsRow
        label={t("settings.updates.check")}
        hint={statusText(version, status)}
        right={
          status.kind === "available" ? (
            <Button variant="secondary" label={t("sources.updates.banner.view")} onPress={onOpen} />
          ) : (
            <Button
              variant="secondary"
              label={t("settings.updates.checkAction")}
              disabled={status.kind === "checking"}
              onPress={onCheck}
            />
          )
        }
      />
    </SettingsCard>
  );
}
