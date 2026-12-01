/**
 * Declaraciones que tsc no emite y Metro sí resuelve: los assets importados desde
 * TypeScript (el equivalente a `expo-env.d.ts`, pero mínimo y a mano).
 */
declare module "*.webp" {
  const asset: number;
  export default asset;
}

declare module "*.png" {
  const source: number;
  export default source;
}

declare module "*.ttf" {
  const source: number;
  export default source;
}

declare module "*.wasm" {
  const source: number;
  export default source;
}

declare module "*.svg" {
  const source: number;
  export default source;
}
