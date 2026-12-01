// single-use: une la tarjeta de actualizaciones con el dispositivo; solo vive en Ajustes.
import { useEffect, useState } from "react";
import { Linking, View } from "react-native";
import { spacing } from "@ryuunest/ui-tokens";

import SectionHeader from "../../components/SectionHeader";
import UpdateCheckCard, { type UpdateCheckStatus } from "../../components/UpdateCheckCard";
import {
  APP_VERSION,
  checkForAppUpdate,
  isAutoCheckEnabled,
  setAutoCheckEnabled,
} from "../../data/appUpdateRuntime";
import { t } from "../../i18n";

export default function UpdateSettings() {
  const [enabled, setEnabled] = useState(true);
  const [status, setStatus] = useState<UpdateCheckStatus>({ kind: "idle" });
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    void isAutoCheckEnabled()
      .then(setEnabled)
      .catch(() => {});
  }, []);

  const check = () => {
    setStatus({ kind: "checking" });
    checkForAppUpdate(true)
      .then((result) => {
        if (result.status === "available") {
          setUrl(result.url);
          setStatus({ kind: "available", version: result.version });
        } else {
          setStatus({ kind: result.status === "current" ? "current" : "error" });
        }
      })
      .catch(() => setStatus({ kind: "error" }));
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader title={t("settings.section.updates")} />
      <UpdateCheckCard
        version={APP_VERSION}
        enabled={enabled}
        status={status}
        onToggle={(on) => {
          setEnabled(on);
          setAutoCheckEnabled(on).catch(() => setEnabled(!on));
        }}
        onCheck={check}
        onOpen={() => {
          if (url !== null) void Linking.openURL(url).catch(() => {});
        }}
      />
    </View>
  );
}
