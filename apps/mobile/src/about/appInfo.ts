import appJson from "../../app.json";

/**
 * Acerca de — datos de la app que comparten móvil y web (sin react-native: la
 * web los importa por `@ryuunest/mobile-src`). La versión sale de `app.json`,
 * la misma que lee Expo; los créditos repiten lo registrado en `docs/ASSETS.md`
 * (la prueba `tests/about/appInfo.test.ts` vigila que coincidan).
 */

export const APP_VERSION: string = appJson.expo.version;

export interface AppLink {
  readonly id: "source" | "docs" | "license";
  readonly labelKey: string;
  readonly url: string;
}

export const APP_LINKS: readonly AppLink[] = [
  { id: "source", labelKey: "about.links.source", url: "https://github.com/davidluciol/RyuuNest" },
  {
    id: "docs",
    labelKey: "about.links.docs",
    url: "https://github.com/davidluciol/RyuuNest/blob/master/README.md",
  },
  // shortcut: el repo aún no tiene LICENSE; cuando lo tenga, enlazar a `…/blob/master/LICENSE`.
  {
    id: "license",
    labelKey: "about.links.license",
    url: "https://github.com/davidluciol/RyuuNest/blob/master/LICENSE",
  },
];

export interface ThirdPartyCredit {
  readonly name: string;
  readonly license: string;
}

export const THIRD_PARTY_CREDITS: readonly ThirdPartyCredit[] = [
  { name: "Manrope", license: "OFL-1.1" },
  { name: "Inter", license: "OFL-1.1" },
  { name: "JetBrains Mono", license: "OFL-1.1" },
  { name: "Lucide", license: "ISC" },
  { name: "Tabler Icons", license: "MIT" },
];

/**
 * F103 — canales de «Mandar reporte» (P-198): GitHub (atención prioritaria,
 * requiere cuenta) y correo (más lento). Los envía el usuario a mano (RNF-5).
 */
export const REPORT_GITHUB_REPO = "https://github.com/davidluciol/RyuuNest";
export const REPORT_EMAIL = "potigameplays@gmail.com";
