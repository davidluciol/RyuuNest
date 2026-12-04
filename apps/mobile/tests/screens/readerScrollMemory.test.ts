import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * ZonaTMO (lector que se traba al bajar rápido, arreglo preventivo pedido por el humano el
 * 2026-12-03; no se reprodujo con Expo Go):
 * - en Android, un `scrollTo` desde JS durante la inercia no recrea el fling y lo corta; la
 *   compensación al crecer una página de arriba la hace `maintainVisibleContentPosition`, que usa
 *   `scrollToPreservingMomentum`. Exige que las páginas sean hijas directas del contenido. En web
 *   (que no tiene esa prop) sigue el ancla JS;
 * - al dejar un capítulo se libera la caché de memoria de imágenes decodificadas.
 */
const reader = path.resolve(import.meta.dirname, "../..", "src/screens/reader");
const source = (file: string) => readFileSync(path.join(reader, file), "utf8");

describe("scroll del lector vertical sin cortar la inercia", () => {
  const vertical = source("ReaderVertical.tsx");

  it("la compensación nativa mantiene la posición visible", () => {
    expect(vertical).toMatch(/maintainVisibleContentPosition=/);
  });

  it("el scrollTo de compensación desde JS queda solo para web", () => {
    expect(vertical).toMatch(/if \(delta === 0 \|\| Platform\.OS !== "web"\) return;/);
  });

  it("cada página es hija directa del contenido del ScrollView", () => {
    expect(vertical).toMatch(/images\.map\(\(image, index\) => \(\s*<FocusPressable/);
  });
});

describe("memoria al dejar un capítulo", () => {
  it("se vacía la caché de memoria de expo-image al cambiar de capítulo o salir", () => {
    expect(source("useReaderPrefetch.ts")).toMatch(
      /created\.dispose\(\);\s*void Image\.clearMemoryCache\(\)/,
    );
  });
});
