# Diseño corto: proceso, builds por versión y manual en el README

**Intención:** que cada build tenga una versión coherente y sus 3 APK, que el trabajo se organice en un tablero y que cualquiera pueda instalar o levantar RyuuNest.

## Enfoques (builds)
- A. GitHub Actions manual: queda registrado en GitHub, pero exige el secreto `EXPO_TOKEN`.
- **B. Script local (elegido por el humano):** sin secretos; depende de usarlo.
- C. Solo regla escrita: nada la aplica.

## Builds
- `pnpm release bump fix|feature|major`: sube `version` en `apps/mobile/app.json` (1.0.1 → 1.0.2 / 1.1.0 / 2.0.0). Va en el PR del trabajo. El tipo lo elige quien lanza: el mayor del lote; `major` = varias features y fixes que cambian el núcleo.
- `pnpm release build`: exige `master` limpio y al día; lanza `preview`, `preview-arm64` y `preview-armv7` con `eas-cli@27.10.0`. Si uno falla, se detiene y lo dice.
- La 1.0.1 pendiente se compila con `build` sin `bump`.
- Un OTA nunca sube la versión (`runtimeVersion` = versión).
- Script en `scripts/release.mjs`, sin dependencias, con prueba. `appIcons.test.ts` deja de fijar «1.0.1».
- La regla se escribe en `AGENTS.md` §8. Los builds solo se lanzan cuando el humano lo pide.

## Scrum (solo creación de tareas)
- Feature → issue **Historia**, dividida en sub-issues **Tarea** si hace falta.
- Fix → una sola issue **Fix** (tarea sencilla).
- Tres formularios en `.github/ISSUE_TEMPLATE/`, etiquetas `historia`, `tarea`, `fix`.
- Tablero GitHub Projects (Por hacer / En curso / Hecho) con sus automatizaciones integradas: issue nueva → Por hacer; cerrada → Hecho. **Decisión propuesta:** no usar un workflow de Actions, porque necesitaría un token personal guardado como secreto.
- Regla en `AGENTS.md` §16. `todo.md` no se migra: las issues aplican a las tareas nuevas.

## README
Dos bloques `<details>`: (1) instalar la APK en cualquier Android (qué archivo elegir, permiso de origen, actualizar encima); (2) levantar web y extensión (Chrome/Edge y Firefox). El bloque de desarrollo actual no repite esos pasos.

## G2, G4, V2
- G2: se cierra y se archiva (ningún `tsconfig` usa `paths`; `react-native-tvos` sigue cubierto por P-43).
- G4: Scrum definido. Ramas fusionadas locales borradas (2026-11-29). Org npm `@ryuunest`: solo se crea en la web de npm (humano).
- V2: sigue abierta; `eas-cli@27.11.0` aún trae las dependencias obsoletas.

## No objetivos
CI de builds, migrar `todo.md` a issues, publicar paquetes en npm y lanzar builds en esta tarea.
