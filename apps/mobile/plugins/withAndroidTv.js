// F22 — sin LEANBACK_LAUNCHER la app no aparece en la pantalla de inicio de Android TV
// (MiBox 4). leanback y pantalla táctil van como opcionales para que el teléfono no cambie.
// shortcut: sin `android:banner` (320×180); el lanzador usa el icono. Añadirlo cuando haya arte.
// Plugin de Expo: no corre en Expo Go, solo en builds (APK).
const { withAndroidManifest } = require("expo/config-plugins");

const LAUNCHER = "android.intent.category.LAUNCHER";
const LEANBACK = "android.intent.category.LEANBACK_LAUNCHER";
const OPTIONAL_FEATURES = ["android.software.leanback", "android.hardware.touchscreen"];

const nameOf = (item) => item.$["android:name"];

function addTvLauncher(androidManifest) {
  const root = androidManifest.manifest;
  const features = (root["uses-feature"] ??= []);
  for (const name of OPTIONAL_FEATURES) {
    if (!features.some((item) => nameOf(item) === name)) {
      features.push({ $: { "android:name": name, "android:required": "false" } });
    }
  }
  const activities = root.application?.[0]?.activity ?? [];
  const filter = activities
    .flatMap((activity) => activity["intent-filter"] ?? [])
    .find((item) => (item.category ?? []).some((category) => nameOf(category) === LAUNCHER));
  if (filter === undefined) {
    throw new Error("withAndroidTv: no se encontró la actividad con LAUNCHER");
  }
  if (!filter.category.some((category) => nameOf(category) === LEANBACK)) {
    filter.category.push({ $: { "android:name": LEANBACK } });
  }
  return androidManifest;
}

function withAndroidTv(config) {
  return withAndroidManifest(config, (mod) => {
    mod.modResults = addTvLauncher(mod.modResults);
    return mod;
  });
}

module.exports = withAndroidTv;
module.exports.addTvLauncher = addTvLauncher;
