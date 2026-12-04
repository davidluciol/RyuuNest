import { Platform } from "react-native";

import { isTvDevice } from "./tvShell";

/** F22: TV nativa (`Platform.isTV`) o navegador de TV; una sola detección para toda la app. */
export const IS_TV = isTvDevice(
  Platform.isTV,
  typeof navigator === "undefined" ? undefined : navigator.userAgent,
);
