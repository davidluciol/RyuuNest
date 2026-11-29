import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// QA APK 1.0.0: el teclado tapaba «Nueva carpeta» (campo y botones) en el POCO.
const src = readFileSync(new URL("../../src/components/SheetModal.tsx", import.meta.url), "utf8");

it("la hoja modal sube por encima del teclado y su contenido puede encoger", () => {
  expect(src).toMatch(/<KeyboardAvoidingView[\s\S]*?behavior="padding"/);
  expect(src).toMatch(/body: \{[^}]*flexShrink: 1/);
});
