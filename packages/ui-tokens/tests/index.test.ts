import { describe, expect, it } from "vitest";

import * as uiTokens from "../src/index";

/**
 * F01 — `index.ts` es la única puerta de los componentes: todo token de
 * SPEC §11.9 debe ser alcanzable desde aquí (Regla 3 de AGENTS.md).
 */
describe("superficie pública de @ryuunest/ui-tokens", () => {
  it("exporta todos los grupos de tokens", () => {
    expect(Object.keys(uiTokens).sort()).toEqual(
      [
        "THEME_COLOR_KEYS",
        "THEME_SCHEMA_VERSION",
        "UI_TOKENS_VERSION",
        "WCAG_AA",
        "activeColors",
        "applyTheme",
        "breakpoints",
        "breakpointForWidth",
        "contrastRatio",
        "coverAspectRatio",
        "defaultTheme",
        "densityLayout",
        "densities",
        "dragonNight",
        "dragonNightColors",
        "fontFiles",
        "contentMaxWidth",
        "gridMaxWidth",
        "fontLicenses",
        "fonts",
        "getTheme",
        "getThemeVersion",
        "hexToRgb",
        "iconSize",
        "layoutForWidth",
        "markers",
        "nsfwCoverBlurRadius",
        "radii",
        "relativeLuminance",
        "scaleSize",
        "scaleStyle",
        "scaleTypography",
        "progressBarHeight",
        "readerMaxWidth",
        "spacing",
        "themes",
        "validateTheme",
        "touchTarget",
        "typography",
        "withAlpha",
      ].sort(),
    );
  });

  it("exporta las utilidades de contraste de F02 (AC-13)", () => {
    expect(uiTokens.contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(uiTokens.WCAG_AA.text).toBe(4.5);
  });

  it("los valores vuelven a ser los del SPEC cuando se importan desde el índice", () => {
    expect(uiTokens.dragonNight.colors.accent).toBe("#35C98A");
    expect(uiTokens.typography.displayLgMobile.fontSize).toBe(30);
    expect(uiTokens.spacing.md).toBe(16);
    expect(uiTokens.radii.cover).toBe(12);
    expect(uiTokens.densities.tv.fontScale).toBe(1.25);
  });
});
