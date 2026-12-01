// single-use: anfitrión de los avisos de actualización; solo lo monta el marco de pestañas.
import { useCallback, useEffect, useState } from "react";
import { Linking } from "react-native";
import { spacing } from "@ryuunest/ui-tokens";

import NoticeToast from "../components/NoticeToast";
import { NAV_BAR_HEIGHT } from "../components/shellStyles";
import type { AppRelease } from "../data/appUpdate";
import { SUPPORTS_APP_UPDATE, checkForAppUpdate, rememberNotified } from "../data/appUpdateRuntime";
import { t } from "../i18n";
import { pickNotice } from "./updateNoticeLogic";

/**
 * #207 — toast de versión nueva (APK) y de módulos con actualización (lo que dejó el último
 * sync, sin red). Cada uno sale una vez; ninguno descarga ni instala nada.
 */

/** El aviso de módulos sale una vez por sesión; el banner y el punto (F99) se quedan. */
let modulesShown = false;

export default function UpdateNotices({
  modules,
  onViewModules,
}: {
  modules: number;
  onViewModules: () => void;
}) {
  const [app, setApp] = useState<AppRelease | null | undefined>(
    SUPPORTS_APP_UPDATE ? undefined : null,
  );
  const [appClosed, setAppClosed] = useState(false);
  const [modulesClosed, setModulesClosed] = useState(() => modulesShown);

  useEffect(() => {
    if (!SUPPORTS_APP_UPDATE) return;
    let alive = true;
    checkForAppUpdate()
      .then((result) => {
        if (alive) setApp(result.status === "available" ? result : null);
      })
      .catch(() => {
        if (alive) setApp(null);
      });
    return () => {
      alive = false;
    };
  }, []);

  const notice = pickNotice({ app, appClosed, modules, modulesClosed });
  const kind = notice?.kind;
  const version = notice?.kind === "app" ? notice.release.version : undefined;

  useEffect(() => {
    if (version !== undefined) void rememberNotified(version).catch(() => {});
    if (kind === "modules") modulesShown = true;
  }, [kind, version]);

  const close = useCallback(() => {
    if (kind === "app") setAppClosed(true);
    else setModulesClosed(true);
  }, [kind]);

  if (notice === null) return null;
  return (
    <NoticeToast
      testID="update-toast"
      bottom={NAV_BAR_HEIGHT + spacing.lg}
      onClose={close}
      notice={{
        severity: "neutral",
        message:
          notice.kind === "app"
            ? t("updates.toast.app", { version: notice.release.version })
            : notice.count === 1
              ? t("sources.updates.banner.one")
              : t("sources.updates.banner.other", { count: notice.count }),
        actionLabel: t("sources.updates.banner.view"),
        onAction: () => {
          close();
          if (notice.kind === "app") void Linking.openURL(notice.release.url).catch(() => {});
          else onViewModules();
        },
      }}
    />
  );
}
