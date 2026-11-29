# Proceso, builds y README — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans o superpowers:subagent-driven-development.

**Goal:** versión coherente y 3 APK por build, tareas en GitHub Projects y manual plegable en el README.
**Architecture:** un script Node sin dependencias; el resto es configuración y documentación.
**Tech Stack:** Node ≥22 (`node:test`), `gh`, GitHub issue forms.
**Spec:** `docs/superpowers/specs/2026-11-29-proceso-builds-readme-design.md`

## Global Constraints
- Sin dependencias nuevas. No lanzar ningún build ni OTA.
- `eas-cli@27.10.0`; perfiles `preview`, `preview-arm64`, `preview-armv7`.
- `GH_TOKEN` solo desde `.env` (`set -a; . ./.env; set +a`); nunca se imprime ni se versiona.
- Textos y commits en español, identificadores en inglés. Sin push a `master`.

## Review Focus
- Tipo de bump ausente o desconocido: error y `app.json` intacto.
- Versión que no es `X.Y.Z`: error y archivo intacto.
- `build` con cambios sin commit, fuera de `master` o desfasado de `origin/master`: no lanza nada.
- Falla el primer o segundo build: no lanza los siguientes y sale con código ≠ 0.
- `bump` no reformatea el resto de `app.json`.

### Task 1: script de versión y build
**Files:** crear `scripts/release.mjs`, `scripts/release.test.mjs`; modificar `package.json` (`"release": "node scripts/release.mjs"`), `.github/workflows/ci.yml` (paso `node --test scripts/release.test.mjs`), `apps/mobile/tests/appIcons.test.ts:39` (`toMatch(/^\d+\.\d+\.\d+$/)`), `AGENTS.md` §8.
**Interfaces:** `nextVersion(version: string, type: string): string` (lanza si algo no vale); `bumpAppJson(text: string, type: string): string`; `build(run: (cmd: string) => string): void` (`run` lanza si el comando falla).
- [ ] Tests rojos: `nextVersion("1.0.1","fix")==="1.0.2"`, `"feature"→"1.1.0"`, `"major"→"2.0.0"`; lanza con `"x"`, `undefined` y versión `"1.0"`; `bumpAppJson` solo cambia la versión; `build` con `run` falso: árbol sucio, rama distinta o HEAD≠`origin/master` → lanza sin llamar a eas; éxito → 3 llamadas en orden con `--non-interactive` omitido; fallo en la 2.ª → no hay 3.ª.
- [ ] `node --test scripts/release.test.mjs` → FAIL.
- [ ] Implementar; los builds corren con `cwd` `apps/mobile` y salida en vivo; la CLI solo escribe tras validar.
- [ ] El mismo comando → PASS; `pnpm lint` y `pnpm --filter @ryuunest/mobile test` en verde.
- [ ] Commit `feat: script de versión y build con las tres APK`.

### Task 2: Scrum y tablero
**Files:** crear `.github/ISSUE_TEMPLATE/{historia,tarea,fix}.yml`; modificar `AGENTS.md` §16.
- [ ] Formularios con etiquetas `historia`, `tarea`, `fix`. Historia: objetivo y criterios de aceptación; tarea: historia padre y criterio; fix: qué falla, pasos, esperado.
- [ ] Crear las 3 etiquetas con `gh label create`.
- [ ] Crear el proyecto «RyuuNest», enlazarlo al repo y dejar Status = Por hacer / En curso / Hecho (`gh project` o GraphQL).
- [ ] Automatizaciones integradas (alta → Por hacer, cierre → Hecho, auto-add del repo): lo que la API no permita se documenta en §16 con los pasos web para el humano.
- [ ] Verificar con `gh project view` y `gh label list`. Commit `docs: proceso de tareas con historias y tablero`.

### Task 3: README
**Files:** modificar `README.md`.
- [ ] `<details>` «Instalar la APK en Android»: universal si hay duda, arm64 (64 bits, casi todos los móviles actuales), armv7 (32 bits); descarga desde Releases; permiso «instalar apps desconocidas»; actualizar encima conserva datos; error «app no instalada» → probar la universal. Sustituye la sección «Instalar en Android».
- [ ] `<details>` «Levantar la web y la extensión»: pasos de `apps/extension/README.md`; el bloque de desarrollo pierde lo duplicado.
- [ ] Verificar etiquetas `<details>` balanceadas y enlaces locales existentes. Commit `docs: manual plegable de instalación y arranque`.

### Task 4: cierre G2/G4/V2
**Files:** `tasks/todo.md`, `tasks/todo.archive.md`, `docs/MEMORY.md`; añadir `.env.example`, spec y plan.
- [ ] Archivar G2. G4: Scrum y ramas `[x]`; org npm queda `[ ]`. V2 sigue abierta con nota de `eas-cli@27.11.0`.
- [ ] Anotar las decisiones en `docs/MEMORY.md` §3.
- [ ] Gate: `pnpm lint && pnpm -r typecheck && pnpm -r test && pnpm -r build`. `git status` sin `.env`.
- [ ] Commit `docs: cierra G2 y actualiza G4 y V2`; push y `gh pr create`, sin fusionar.
