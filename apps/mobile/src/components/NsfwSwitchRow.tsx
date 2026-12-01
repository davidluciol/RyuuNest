import { useState } from "react";

import { t } from "../i18n";
import ConfirmSheet from "./ConfirmSheet";
import SettingsRow from "./SettingsRow";
import Switch from "./Switch";

/** #210 — interruptor NSFW: encenderlo pide confirmar la mayoría de edad; apagarlo, no. */
export interface NsfwSwitchRowProps {
  value: boolean;
  disabled?: boolean;
  onChange?: ((value: boolean) => void) | undefined;
  testID?: string;
}

export default function NsfwSwitchRow({
  value,
  disabled = false,
  onChange,
  testID,
}: NsfwSwitchRowProps) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <SettingsRow
        label={t("settings.security.nsfw")}
        hint={t("settings.security.nsfwHint")}
        right={
          <Switch
            value={value}
            disabled={disabled}
            onValueChange={(on) => (on ? setAsking(true) : onChange?.(false))}
            accessibilityLabel={t("settings.security.nsfw")}
            {...(testID === undefined ? {} : { testID })}
          />
        }
      />
      <ConfirmSheet
        visible={asking}
        title={t("nsfw.adult.title")}
        message={t("nsfw.adult.message")}
        confirmLabel={t("nsfw.adult.confirm")}
        confirmIcon={null}
        onConfirm={() => {
          setAsking(false);
          onChange?.(true);
        }}
        onCancel={() => setAsking(false)}
        confirmTestID="nsfw-adult-confirm"
        cancelTestID="nsfw-adult-cancel"
      />
    </>
  );
}
