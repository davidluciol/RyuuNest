import { describe, expect, it } from "vitest";
import { dragonNightColors } from "@ryuunest/ui-tokens";

import {
  FOLDER_CARD_ICON_SIZE,
  folderCardColors,
  folderCardContainer,
  folderCardIcon,
  folderCardStyle,
  folderCountLabel,
} from "../../src/components/folderCardStyles";

/**
 * F13 — tarjeta de carpeta ("Tesoros Guardados", SPEC §11.10, V1/V4/V6):
 * fondo `surface`, radio 12, borde `border`, icono monocromo `text-secondary`
 * en cuadrado de 36 px (V4: un icono por significado, sin color por carpeta),
 * contador de obras en pill `elevated`, nombre y descripción. Área táctil
 * mínima de 48 dp (RNF-7). Un solo acceso a carpetas por pantalla (V6).
 */
describe("folderCardStyle (tarjeta de carpeta)", () => {
  it("fondo surface, radio 12, borde border, sin sombra", () => {
    const style = folderCardStyle();
    expect(style.backgroundColor).toBe("#141923");
    expect(style.borderRadius).toBe(12);
    expect(style.borderWidth).toBe(1);
    expect(style.borderColor).toBe("#263147");
    expect(style.elevation).toBe(0);
    expect(style.shadowOpacity).toBe(0);
  });

  it("seleccionada (F52): fondo y borde de chip seleccionado, el resto igual", () => {
    const normal = folderCardStyle();
    const elegida = folderCardStyle(true);
    expect(elegida.borderColor).toBe(dragonNightColors.accent);
    expect(elegida.backgroundColor).not.toBe(normal.backgroundColor);
    expect(elegida.padding).toBe(normal.padding);
    expect(elegida.borderWidth).toBe(normal.borderWidth);
  });

  it("relleno interno de 16 px (múltiplo de 4)", () => {
    expect(folderCardStyle().padding).toBe(16);
  });

  it("área táctil mínima de 48 dp (RNF-7)", () => {
    expect(folderCardStyle().minHeight).toBeGreaterThanOrEqual(48);
  });

  it("icono en cuadrado de 36 px con radio 8", () => {
    expect(FOLDER_CARD_ICON_SIZE).toBe(36);
    expect(folderCardStyle().iconBorderRadius).toBe(8);
  });

  it("separación interna de 12 px entre elementos", () => {
    expect(folderCardStyle().gap).toBe(12);
  });
});

describe("folderCardColors (paleta, V1/V4)", () => {
  it("nombre en text-primary, descripción en text-secondary", () => {
    const colors = folderCardColors();
    expect(colors.name).toBe("#F2F0EA");
    expect(colors.description).toBe("#9BA5B5");
  });

  it("icono monocromo en text-secondary (V4: sin color por carpeta)", () => {
    const colors = folderCardColors();
    expect(colors.icon).toBe("#9BA5B5");
    expect(colors.icon).not.toBe("#35C98A");
  });

  it("fondo del icono en elevated, contador en pill elevated", () => {
    const colors = folderCardColors();
    expect(colors.iconBackground).toBe("#1B2230");
    expect(colors.countBackground).toBe("#1B2230");
    expect(colors.countText).toBe("#9BA5B5");
  });
});

/**
 * Corrección (2026-11-17): dentro de la fila que se desplaza de Tesoros la tarjeta se quedaba en
 * su `minHeight` (con `flex: 1` el `flexBasis` es 0) y el icono y el nombre se salían. La
 * tarjeta crece con su contenido; `flex: 1` no.
 */
describe("folderCardContainer (alto según el contenido)", () => {
  it("crece sin partir de un alto 0 y no se encoge", () => {
    const container = folderCardContainer();
    expect(container.flexGrow).toBe(1);
    expect(container.flexShrink).toBe(0);
    expect("flex" in container).toBe(false);
  });
});

describe("folderCountLabel (contador de obras)", () => {
  it("singular con 1 y plural con el resto", () => {
    expect(folderCountLabel(1)).toBe("1 obra");
    expect(folderCountLabel(0)).toBe("0 obras");
    expect(folderCountLabel(24)).toBe("24 obras");
  });
});

describe("folderCardIcon (F75: un icono por significado, V4)", () => {
  it("estrella para Favoritos, gema para Gemas y carpeta para las propias", () => {
    expect(folderCardIcon("favorites")).toBe("star");
    expect(folderCardIcon("gems")).toBe("gem");
    expect(folderCardIcon(undefined)).toBe("folder");
  });
});
