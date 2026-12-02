import { RuleTester } from "eslint";

import plugin from "../index.js";

/**
 * F74 — `ryuunest/no-design-literals` también marca `size={N}` (iconos): el tamaño sale de
 * `iconSize` o `spacing` de @ryuunest/ui-tokens. `0` y `1` siguen siendo estructurales.
 */
const rule = plugin.rules["no-design-literals"];

const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run("no-design-literals (size de icono)", rule, {
  valid: [
    // Sin la opción (web) no se marca.
    { code: `const a = <X size={18} />;` },
    { options: [{ jsxSize: true }], code: `const a = <Check size={iconSize.md} color={colors.bg} />;` },
    { options: [{ jsxSize: true }], code: `const a = <ChevronLeft size={spacing.lg} />;` },
    { options: [{ jsxSize: true }], code: `const a = <ActivityIndicator size="small" />;` },
    { options: [{ jsxSize: true }], code: `const a = <Dot size={1} />;` },
  ],
  invalid: [
    { options: [{ jsxSize: true }], code: `const a = <Check size={14} />;`, errors: [{ messageId: "measure" }] },
    { options: [{ jsxSize: true }], code: `const a = <Search size={20} color={c} />;`, errors: [{ messageId: "measure" }] },
  ],
});
