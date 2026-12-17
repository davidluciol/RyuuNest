# todo.md — RyuuNest (solo pendientes) · 2026-11-27

> Lo terminado está en `tasks/todo.archive.md` (última poda: 2026-11-27, con copia íntegra del archivo anterior al final). Contexto → `tasks/plan.md`; decisiones → `docs/MEMORY.md` (vigentes) y `docs/MEMORY.archive.md` (P-1…P-197).
> **Identificadores sin renumerar.** Al iniciar sesión leer `tasks/complexity.md` §1. Si fallas 2 veces el mismo error: **«modelo con poca potencia cambiar.»**
> Autoridad: SPEC → `docs/DESIGN_RULES.md` → `docs/DESIGN.md` → PNG/HTML de `design/` → `IDEA.md`.
> Etiqueta: `[tipo · complejidad · nivel]`. 🧍 = paso humano (no inventar mediciones).

**Estado:** v1 completa en código (núcleo, móvil, web, extensión, temas, lector progresivo, Acerca de, logo e iconos). **1.0.0** compilada con EAS `preview` e instalada en el POCO. Queda: verificaciones en dispositivo, TV (MiBox 4), extensión en navegador, arte de artistas y las tareas de abajo.

## ▶️ Retomar aquí (cierre del 2026-12-01)

PR #213–#217 y #219 fusionados (#207–#211, v1.1.0); #220 (insignia «18+» solo NSFW) abierto. Publicación reanudada sin la foto del artista (P-233).

**Falta:**
1. 🧍 La pasada de «📱 Verificación general con Expo Go» (las comprobaciones en teléfono están ahí).
2. 🧍 Aceptación escrita de Sweetkllrvane (desbloquea su foto en la app).
3. Código pendiente: web (#211: carpetas en Inicio, NSFW en Tesoros), ilustraciones (F70/F71), R2, cookies, icono de «Favoritos» en Guarida y 3 e2e web que fallan.

---

## Cómo está organizado (Regla 15 de `AGENTS.md`)

Por sección de la app: **Guarida**, **Tesoros**, **Aventuras**, **Portales**, **Ajustes**, más **Lector y ficha**, **Web y extensión**, **Recursos** y **General**. Solo tareas con algún `- [ ]`; al terminar, se archivan en `todo.archive.md`.

| Sección | Lote sugerido (una sesión) |
|---|---|
| Recursos | F70 → F71 (FA3 es 🧍) |
| Portales | bug FanFox → hallazgo ZonaTMO → T45 (decidir) → F100 (cuando Cloudflare bloquee) |
| Ajustes | cookies |
| Lector | R2 (descarga sin decodificar) |
| General | F103 (restos) → G3/T05 |

---

## 📱 Verificación general con Expo Go `[QA · Baja · N2]` 🧍

> **Una sola sesión** en el POCO con Expo Go; aquí van todas las comprobaciones en teléfono (ya hechas en código y en Playwright). Marcar cada línea al verla.

- [ ] **NSFW difuminado (P-221):** con el interruptor apagado las portadas NSFW salen difuminadas en Guarida, Tesoros, «Ver todas» y Aventuras; encendido, nítidas; el chip de Tesoros es «Solo NSFW»
- [ ] **Carpetas de Guarida (#212):** con 3 carpetas, el nombre se lee entero; 1/2/3/4 tarjetas según el ancho (rotar el teléfono, texto al 200 %); en «Recientes» y en las filas de Aventuras la siguiente portada asoma a medias
- [ ] **Guarida y Tesoros:** primer arranque sin datos: carpetas por defecto, barra oculta e «Ir a leer» deshabilitado (F52, F45); portadas de ZonaTMO, M440 y YupManga (F47); borde NSFW (F94, F97, F98) e insignia «18+» solo en obras NSFW (#220); banner y punto de actualizaciones de módulo (F99); aviso neutro de éxito (F42)
- [ ] **Ficha y lector:** ojo de visto/no visto, incluido desmarcar el capítulo en curso (#208); hoja «Elegir grupo» con un módulo de ≥ 2 grupos (F17, P-147); error por página del lector y su reporte (F103)
- [ ] **Módulos:** FanFox y E-Hentai de punta a punta; Luscious pasa Cloudflare; el primer toque tras instalar no se pierde; una instalación no se cuelga; no vuelve «cannot start a transaction within a transaction» (P-186); M440: filtro «Adventure» sin texto (#209); quitar del S25 el repo de prueba `…/audit-release/index.json` y reinstalar desde `main`
- [ ] **Avisos (#207):** toast de módulos con actualización sobre la barra y que «Ver» abra la hoja (hace falta un módulo con actualización)
- [ ] **Bienvenida (#210):** revisar los textos `onboarding.*` de `es.json`; añadir un repositorio propio; «reducir movimiento»; texto al 200 % (también F34 en el S25 con `font_scale 2.0`)
- [ ] **Reportes y enlaces:** mandar un reporte por GitHub y otro por correo y que la Action etiquete o cierre el duplicado (F103); `adb shell am start -d "ryuunest://add-repo?url=https://…"` abre la hoja (G5)
- [x] **Rendimiento:** cuadros (`dumpsys gfxinfo`) y memoria en un capítulo de ~100 páginas (R2)
- [ ] **ZonaTMO (#236):** deslizar rápido con el dedo justo cuando termina de cargar un capítulo largo («¡Nunca me doblegaré!»): no se traba ni salta; leer 8 capítulos seguidos y que no se vuelva lento (`dumpsys meminfo host.exp.exponent` antes y después); en vertical, tocar oculta las barras y mantener las muestra; abrir en la página 0 no salta al final de esa página

Visto por el agente en el POCO (2026-12-03, Expo Go, rama de #241): NSFW apagado difumina en Guarida las obras marcadas `nsfw`; «¡Es hora de entrenar a las chicas malas!» (ZonaTMO) **no** viene marcada y sale nítida; ojo visto/no visto; la bienvenida abre; en Aventuras la siguiente portada asoma.

Visto por el agente en el S25 (2026-12-08, Expo Go, `master` con #246): Guarida y Tesoros sin datos; FanFox de punta a punta (instalar, Aventuras, ficha, lector) y E-Hentai solo instalado; ojo visto/no visto, también en el capítulo en curso; vertical: mantener muestra las barras; carpetas nuevas desde Tesoros y ficha, nombre largo legible al 100 %; rendimiento en One Piece cap. 1–1.2 (61 + 46 pág.): 1,48 % de cuadros lentos, p99 10 ms, PSS 1404 → 1470 MB. Sin ver: NSFW, Luscious, M440 (con NSFW apagado no sale en Aventuras), ZonaTMO, Hitomi, tope de imágenes, rotación, reducir movimiento, reporte por correo.

**Solo con APK** (esperan a que se levante la suspensión; Expo Go no los cubre):
- [ ] Icono adaptativo/monocromo y arranque en frío (F73); splash sin destello blanco (F101, cambio nativo: no llega por OTA)
- [ ] «Nueva carpeta» con el teclado abierto y «Enviar por GitHub» con el enlace corto
- [x] «Vaciar caché de imágenes» vacía la caché de disco (R2)
- [ ] Anti-bot (F100): `adb logcat -s RyuuNestCookie` emite `cf_clearance` en la APK
- [ ] Toast de APK nueva (solo con un release más nuevo) y primer uso en la APK 1.1.0

Visto por el agente en el S25 (2026-12-07, APK 1.2.0 + OTA 1.2.1): caché 288 → 25 MB; splash oscuro sin destello e icono en info de la app (falta el monocromo); en «Nueva carpeta» el campo se ve con teclado (falta probar el botón); «Mandar reporte» abre la hoja, «Enviar por GitHub» sin pulsar; `ryuunest://add-repo` abre la hoja (también en Expo Go); BONES 0,57 % de cuadros lentos; barra deslizable y paneo con zoom bien. Bienvenida al 200 %: pasos 1–3 sin cortes graves (el ejemplo del enlace se recorta).

**Hallazgos (2026-12-08), sin arreglar:**
- [ ] Portales: el primer toque tras instalar un módulo se pierde (2 de 2, pestaña «Aventuras»)
- [ ] Ficha → «Nueva carpeta»: con el teclado abierto, el primer toque en «Crear carpeta» solo cierra el teclado (probable `keyboardShouldPersistTaps` en `NewFolderSheet.tsx`)
- [ ] Texto al 200 %: «Favoritos» se parte en «Favori/tos» en la Guarida y «gema» sale recortada por abajo

**Hallazgos (2026-12-07), sin arreglar:**
- [ ] Ficha: el teclado tapa el buscador de capítulos
- [ ] «Nueva carpeta»: el título queda bajo la barra de estado
- [ ] Lector: `reader.image.internal` «Invalid URL host: aHR0cHMl…» (URL de blogspot en base64 sin decodificar; revisar el módulo)
- [ ] Diagnóstico: `reader.open.parse` «La ficha no trae los datos de la serie» (m440, isshou-senkin)

**📺 Solo en TV (MiBox 4, APK)** (F22/F23; nada de esto se ha visto en una TV):
- [ ] La app aparece en la pantalla de inicio de Android TV (plugin `withAndroidTv`, sin banner: usa el icono) y se ve en horizontal pese a `orientation: portrait`; si sale girada o con bandas, abrir tarea
- [ ] Riel de 240 y márgenes 48×32 sin recorte por overscan; foco inicial visible y anillo 2 px `accent` en cada paso
- [ ] Recorrer los 5 destinos y todas las pantallas solo con el mando (AC-9), incluidas hojas y el primer uso, que ofrece «Importar respaldo»
- [ ] Legibilidad a 3 m sin el ×1,25 en el resto de pantallas (solo shell y lector lo llevan, P-228); si se lee pequeño, tarea aparte
- [ ] Lector vertical: ↑/↓ bajan y suben un 80 % de pantalla; ←/→ página; OK muestra las barras con el foco en «Cerrar lector», el D-pad las recorre y se ocultan solas a los 3 s sin tocar nada; Atrás sale. Ojo: dos OK seguidos cierran el lector
- [ ] Lector paginado (I→D y D→I): ←/→ y ↑/↓ cambian de página; tarjeta de fin y siguiente capítulo con el mando
- [ ] Capítulo vertical de 60 imágenes completo sin cierres (AC-6) con `dumpsys meminfo`; y RNF-3: foco sin retrasos perceptibles


---

## 🏠 Guarida (Inicio)

> Publicación reanudada (P-233): la foto del artista no vuelve sin su aceptación escrita.

### #210 Bienvenida: pendientes `[FE/QA · Baja · N2]` 🧍

- [x] Primer uso real con datos limpios en Expo Go (2026-12-01): tema a mitad, instalar ZonaTMO y terminar en Aventuras (P-219)
- [ ] 🧍 Aceptación escrita de Sweetkllrvane (`LICENSE-ART.md`)
- [ ] Cuando haya capturas reales (datos ficticios, WebP < 60 KB), carrusel de una sección por vista en «Conoce tu guarida»

---

## 🚪 Portales (Fuentes y módulos)

### #207 Avisos `[Ops · Baja · N1]`

- [ ] Publicar cada release con tag `vX.Y.Z` (los avisos de APK lo leen; `v1.2.0` publicado el 2026-12-04, regla permanente)

### T45 Hitomi.la: buscador limitado `[BE/Ops · Intermedia · N3]` 🧍

- [x] Decidido (P-202): ambas. Pista `searchHint` en el buscador y búsqueda por el índice B-tree (título y varias palabras, cruzada con el idioma), Models issue #31
- [x] Coste de listas (2026-12-01, Models #38, hitomi 0.2.2): `galleryblock` da 404 y un `Range` corto no sirve (`files` va antes del título); se cachea por instancia (galerías y `gg.js`) para no repetir en «Ver todas», al volver y al abrir la ficha
- [x] Decidido (humano, 2026-12-01): tarjetas perezosas, «tarjeta mínima + completar al ver». Contrato en SPEC §6.3 (aprobado al pedir su implementación)
- [x] Núcleo: `pending` y `summaries?` en `types.ts`, `guardApi` y pruebas del contrato
- [x] Móvil (Descubrir): esqueleto de altura fija, lotes de 6 de lo montado, caché por `(moduleId, id)`, reintento; carruseles virtualizados. POCO medido con `[host-timing]`
- [x] `PendingCard` en la galería (#241). La Descubrir web no cambia (módulos de ejemplo sin `pending`)
- [x] Models: hitomi 0.3.0 (rama `feature/hitomi-0.3.0`, `minAppVersion` 1.2.0). POCO: primera carga de Aventuras 77 → 29 peticiones (25 galerías de las tarjetas montadas en una pantalla de 3200 px + 3 listas + `gg.js`); la meta de ~5 no se alcanza porque cada tarjeta montada cuesta una galería
- [x] Versión de la app 1.2.0 (sin publicar)
- [ ] 🧍 Medir en el POCO con hitomi 0.2.2 (cuando se fusione Models #38): segunda vista de la misma lista sin tráfico de galerías
- [x] 🧍 Comprobado en el POCO (2026-11-28, hitomi 0.2.1 + OTA): «ceniza» → «Hai no Yuki | Nieve Color Ceniza» en 1,6 s y ~300 KB por Wi-Fi; «sensei maid» → resultados en ~10 s y ~2,1 MB, portadas incluidas. Sin `Range` se bajaría el índice entero (cientos de MB), así que el adaptador lo respeta. La ficha y el lector abren
- [ ] 416 (página fuera de rango en listas `.nozomi`) sin probar a mano: lo cubren las pruebas del módulo

### F100 Anti-bot con navegador nativo: medición `[BE/FE · Alta · N4]` 🧍

> Partes 1 y 2 hechas (PR #152, #157). Cloudflare no bloqueó m440 al probar, así que no se vio la hoja ni el WebView.

- [x] **Decidido (humano, 2026-11-29): opción (a)**, dejarlo apagado hasta medir la parte 2 contra un bloqueo real. Prueba del mismo día (Expo Go, M440 en el POCO): la búsqueda «Blue Lock», el filtro «Inicial: D» y una ficha respondieron **sin reto**
- [x] **Medido (2026-11-30, #209, Expo Go, POCO, «modo tarro»):** M440, filtro «Adventure» sin texto → `BLOCKED`, 403 en `/filterList?page=1&sortBy=name&asc=true&cat=2`. «Reintentar» abrió la hoja y el navegador visible, que mostró la lista **sin pedir comprobación**; tras «Listo», la app volvió a recibir 403. Texto solo y texto + categoría funcionan. No se midió la duración porque nunca se obtuvo un permiso que sirviera
- [x] **Parte 3 encendida** (humano, 2026-11-30, P-215): solo tras terminar la verificación en esa sesión. Expo Go: el filtro de M440 sin texto cargó
- [ ] ~~Parte 3 (en espera):~~ histórico: repetir los GET con reto por un WebView **oculto** (código listo y apagado, `BROWSER_FETCH_ENABLED`) contradice SPEC §6.5 (solo navegador visible y con confirmación). (a) No activarlo hasta medir la parte 2 (recomendado); (b) activarlo con confirmación por dominio y cambiar §6.5; (c) descartarlo y borrar el código. Sin probar en teléfono ni contra un reto real
- [ ] 🧍 Cuando vuelva a bloquear (`m440.in/manga-list`): Expo Go y luego APK; medir si Cloudflare acepta la cookie con la huella TLS del cliente de RN y cuánto dura `cf_clearance` (procedimiento en el PR #157). Vigilar que `onShouldStartLoadWithRequest` no bloquee `challenges.cloudflare.com`

### F62 Puertos futuros de `legacyModulos/` (deuda) `[BE/Ops · Alta · N4]`

- [ ] Priorizar solo cuando el host soporte navegador o cambie el sitio (bloqueos en `todo.archive.md`, T31)

### Posible bug · ZonaTMO: el lector se traba al bajar rápido `[FE · Alta · N4]` 🧍

- [x] Medido en el POCO con Expo Go (2026-12-03, 8 capítulos de «¡Es hora de entrenar a las chicas malas!» con `adb input swipe` rápido): tirones 0,4–0,9 %, **0** correcciones de scroll, memoria estable entre capítulos (PSS 711 → 845–955 MB leyendo, ~703 MB al salir). **No se reprodujo.** Arreglo preventivo pedido por el humano (#236, P-229): compensación nativa del scroll sin cortar la inercia y caché de memoria de imágenes vaciada al dejar el capítulo (Native Heap 625 → 355 MB al salir). Falta probarlo con gesto real y APK (ver «📱 Verificación general»)

### VisorManga fuera del índice `[Ops · Baja · N1]` 🧍

- [ ] Republicarlo (entrada con el `.zip` 0.1.1) cuando vuelva su CDN `imgvtmo.com`
- 2026-12-03: `imgvtmo.com` sigue fallando en el saludo TLS

---

## 💡 Sugerencias (no bloqueantes)

> No son tareas hasta que el humano las suba.

- **Barra inferior a 360 dp con texto al 200 %:** las etiquetas se tocan (S25 y POCO).
- **Portadas en blanco (YupManga y m440):** no se reprodujeron. Si reaparecen, leer el registro `cover.load` (PR #150): 403 ⇒ cargar con `host.fetch`; error de decodificación ⇒ formato.
- **YupManga:** si vuelve `UNSUPPORTED` en el reto, correr el canario y ampliar `miniJs.js`/`boxStyle.js` («Depurar el reto» en `tools/README.md` de Models).
- **F63:** instalar un módulo **declarativo** y probar el bloqueo de dispositivo con la protección activada.
- **Diseños sin Stitch:** primer uso, confirmación de instalación y hoja de filtros; validar los textos `state.error.library.*`.

---

## ⚙️ Ajustes (incluye Respaldo y Diagnóstico)

### Reemplazar `@react-native-cookies/cookies` `[Ops · Intermedia · N3]` 🧍

> Deprecado; solo compila gracias al parche de pnpm (`jcenter()` → `mavenCentral()`).

- [x] Preparar la medición: el plugin `withOkHttpPing` escribe en logcat (`RyuuNestCookie`) por host si `cf_clearance` llega del tarro (`jar`) o del módulo (`module`); solo booleanos
- [x] Registro comprobado en el POCO (2026-11-28): sale `fanfox.net`/`zonatmo.org jar=false module=false`; Luscious cargó sin reto, así que aún no hay caso con `cf_clearance`
- [ ] Medir: con el APK actual, tras resolver F100, `adb logcat -s RyuuNestCookie` debe dar `module=true` (la librería copia la cookie y la borra del WebView, así que lo normal es `jar=false`). Ya se sabe por #188 que OkHttp lee el tarro del WebView; falta ver que sin la librería («modo tarro», `cfClearance: null`) sale `jar=true` y el sitio carga. Si es así, basta sin librería; si no, alternativa con New Architecture (candidata: `@preeternal/react-native-cookie-manager`; pedir permiso)
- [ ] Quitar el parche y la dependencia vieja; repetir build `preview` y F100 en el teléfono

---

## 📖 Lector y ficha

### R2 Estados por página: restos `[FE · Intermedia · N3]`

- [ ] (upstream) `Image.prefetch` de expo-image decodifica cada página a tamaño original solo para dejarla en disco; no hay opción «solo descargar»
- Investigado (2026-12-03, expo-image 57.0.5): única vía sin decodificar = bajar con `expo-file-system`, sembrar con `Image.writeToCacheAsync(file, cacheKey)` y pintar con ese `cacheKey`. Cambia de cliente HTTP (cabeceras, cookies/anti-bot y espaciado quedan fuera de expo-image), exige separar la web y toca el origen del lector. Medir memoria antes de decidir

---

## 🌐 Web y extensión

### F26/F27 Extensión y puente — restos `[FE/BE · Baja · N2]` 🧍

- [ ] 🧍 Cargar la extensión **en Chrome y en Firefox** y autorizar un dominio con el aviso real del navegador (`apps/extension/README.md`)
- [ ] 🧍 Leer un capítulo con la extensión y un sitio real (AC-10; cierra el Checkpoint P-D)
- [ ] 🧍 Decidir el origen de producción de la PWA (hoy solo `localhost`, P-116), la ficha de las tiendas y validar los textos `extension.*` (P-120)

---

## 🎨 Recursos (arte, iconos e ilustraciones)

> **Regla para el arte de artistas (FA3, F70–F75):** el artista se acredita en Ajustes → Acerca de añadiéndolo a `ARTISTS` (`apps/mobile/src/about/artists.ts`) y cada recurso se registra en `docs/ASSETS.md` (CC BY-NC-ND 4.0, P-196). Solo tokens de color, sin recursos externos (RNF-5).

### FA3 Alta de artista en «Acerca de» `[Datos · Baja · N1]` 🧍

- [ ] 🧍 Pasar nombre artístico, foto, redes y agradecimiento de cada artista
- [x] (#210) Sweetkllrvane en `ARTISTS` con los datos del README, sin foto
- [ ] 🧍 Aceptación escrita de Sweetkllrvane para empaquetar su ilustración (CC BY-NC-ND 4.0)
- [x] (2026-12-01, #210) Foto en `apps/mobile/assets/artists/<id>.webp` importada con `import` (no `require`: la web reutiliza `ARTISTS`), entrada en `ARTISTS`, texto en `es.json` (`about.artists.<id>.bio`), registro en `docs/ASSETS.md` — empaquetada por decisión del humano; la aceptación escrita sigue pendiente
- Verif: `tests/about/artists.test.ts` + galería + 🧍 teléfono (cada red abre el navegador)

### F70 Ilustraciones propias por estado vacío `[FE/Arte · Intermedia · N3]`

- [ ] Una ilustración distinta por vacío (hoy todos muestran el logo): Guarida, Tesoros, Aventuras (sin módulos / sin resultados), Portales, Diagnóstico
- [ ] `EmptyState` acepta la ilustración por prop; todas en la galería (dos escalas)
- Verif: Playwright 426/1440 px + 🧍 teléfono

### F71 Ilustraciones de error y de carga `[FE/Arte · Baja · N2]`

- [ ] `ErrorState` y `LoadingState` con ilustración propia; sin animación en el lector
- Verif: Playwright + galería

---

## 🗂️ General

### Restos vistos el 2026-12-03 `[FE/QA · Baja · N2]`

- [ ] Guarida: la carpeta «Favoritos» muestra el icono genérico y en Tesoros la estrella (F75): `HomeScreen` no pasa `kind` a `FolderCard`
- [ ] e2e web que fallan igual en `master`: `about.cjs` (espera «sin artistas»), `discover.cjs` y `qaw3.cjs` (no aparece «Popular…»)


### F103 «Mandar reporte»: restos `[FE/Ops · Baja · N2]` 🧍

> Hecho en el PR #180 (P-198): núcleo (limpieza, huella, enlaces con tope), hoja con dos canales (GitHub prioritario, correo más lento), botón en `ErrorBanner`/`ErrorDialog` (lector y respaldo) y en Diagnóstico, galería, Playwright 426/1440 y Action `reportes.yml` que agrupa duplicados por huella.

- [x] APK (2026-11-29): «Copiar el reporte» desde Diagnóstico y los dos canales abiertos sin enviar; Gmail recibe el texto sin dominios (borrador descartado). GitHub daba error 500: tope del enlace bajado de 8000 a 4000
- [x] Botón en el error por página del lector y versión del módulo en el reporte (2026-11-28)
- [x] «Copiar el reporte» y «¿Ya está reportado?» (búsqueda de la huella) (2026-11-28)
- [ ] (aplazado 2026-12-03: falta el PAT) GitHub Projects con campo «Ocurrencias» (la Action necesita un token con permiso de proyectos; pedirlo al humano)
- [ ] (después) Bot de Telegram: sin token en el APK; solo si el correo funciona bien

### G3 / T05 Tope de imágenes y cierre de T05 `[Ops · Baja · N2]` 🧍

- [x] `ImageCapPanel` en Diagnóstico, solo en desarrollo (#241)
- [ ] 🧍 Medir el tope de imágenes (P-45) con ese panel en Expo Go
- [ ] 🧍 Confirmar que `ADR-0002` fija versiones Expo/RN/RNTV y el tope medido; marcar T05 ✅

### F37 / F28 Recorrido y capturas en la MiBox 4 `[FE/QA · Baja · N2]` 🧍

- [ ] Recorrido de F32 en la MiBox 4 (Android 9, 2 GB); anotar diferencias frente al S25
- [ ] Memoria del lector con `dumpsys meminfo` en precarga (fija `READER_IMAGE_BUDGET_MB`, P-90) y AC-6 (60 páginas verticales sin cierres)
- [ ] Capturas para AC-12 (no se cierra sin ella)

### G4 Proceso `[Ops · Baja · N1]` 🧍

- [x] Scrum definido: solo cómo se crean las tareas (`AGENTS.md` §16), formularios, etiquetas y tablero de GitHub Projects (2026-11-29)
- [x] Ramas fusionadas: borradas las 2 locales que quedaban (2026-11-29)
- [ ] 🧍 Reservar el org npm `@ryuunest` en https://www.npmjs.com/org/create (solo se puede desde la web)

### V2 · Dependencias obsoletas de `eas-cli` `[Ops · Baja · N1]` (v2)

> Avisos de npm al usar `npx eas-cli`: son de `eas-cli`, no de RyuuNest (ninguno está en `pnpm-lock.yaml`). Revisar cuando Expo publique una versión que las actualice.

- [ ] `inflight@1.0.6`, `rimraf@2.4.5`, `glob@6/10`, `http-call@5.3.0`, `uuid@7/8`
- 2026-12-03: la última sigue siendo `eas-cli@27.11.0`
- 2026-11-29: `eas-cli@27.11.0` (la última) aún trae `inflight`, `rimraf@2`, `glob@6/10`, `http-call` y `uuid@7/8`. Sigue abierta.

### 🚩 Checkpoints `[Ops · Baja · N1]` 🧍

- [ ] **G, H y P-A:** revisión humana
- [ ] **I:** API 1.0 congelable (T37–T41 hechas; lo decide el humano)
- [ ] **P-C:** AC-9 (TV)
- [ ] **P-D:** AC-10 en tu navegador (ver F26/F27)
- [ ] **J — Fin de la Parte 1:** suite y CI en verde · cobertura del contrato completa → cierre formal
