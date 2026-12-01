# todo.md — RyuuNest (solo pendientes) · 2026-11-27

> Lo terminado está en `tasks/todo.archive.md` (última poda: 2026-11-27, con copia íntegra del archivo anterior al final). Contexto → `tasks/plan.md`; decisiones → `docs/MEMORY.md` (vigentes) y `docs/MEMORY.archive.md` (P-1…P-197).
> **Identificadores sin renumerar.** Al iniciar sesión leer `tasks/complexity.md` §1. Si fallas 2 veces el mismo error: **«modelo con poca potencia cambiar.»**
> Autoridad: SPEC → `docs/DESIGN_RULES.md` → `docs/DESIGN.md` → PNG/HTML de `design/` → `IDEA.md`.
> Etiqueta: `[tipo · complejidad · nivel]`. 🧍 = paso humano (no inventar mediciones).

**Estado:** v1 completa en código (núcleo, móvil, web, extensión, temas, lector progresivo, Acerca de, logo e iconos). **1.0.0** compilada con EAS `preview` e instalada en el POCO. Queda: verificaciones en dispositivo, TV (MiBox 4), extensión en navegador, arte de artistas y las tareas de abajo.

## ▶️ Retomar aquí (cierre del 2026-11-29)

PR #197–#199 fusionados. QA con la APK 1.0.0 en el POCO F5 hecho en parte (P-207); dos fallos corregidos en `fix/qa-apk-reporte-y-teclado`.

**Falta:**
1. 🧍 Con la próxima APK u OTA: «Nueva carpeta» con el teclado abierto (en Expo Go el fallo no se reproduce, así que el arreglo **no está probado en APK**) y «Enviar por GitHub» con el enlace corto.
2. QA sin ver: F52 y F45 (primer arranque sin datos), F73, F47, F94/F97/F98 (borde NSFW), F99, F42, F103 desde una página rota, F17.
3. 🧍 M440 muestra aviso NSFW y no se aceptó: F47 y F17 con ese módulo, y los módulos +18, los prueba el humano.

## Cómo está organizado (Regla 15 de `AGENTS.md`)

Por sección de la app: **Guarida**, **Tesoros**, **Aventuras**, **Portales**, **Ajustes**, más **Lector y ficha**, **Web y extensión**, **Recursos** y **General**. Solo tareas con algún `- [ ]`; al terminar, se archivan en `todo.archive.md`.

| Sección | Lote sugerido (una sesión) |
|---|---|
| Recursos | F101 → F75 → F74 → F70 → F71 (FA3 y F102 son 🧍) |
| Portales | bug FanFox → hallazgo ZonaTMO → T45 (decidir) → F100 (cuando Cloudflare bloquee) |
| Ajustes | cookies |
| Lector | R2 (APK) → F17 (grupo) |
| General | F103 (restos) → G5 → G3/T05 |

---

## 📱 Verificar con el APK 1.0.0 `[QA · Baja · N2]` 🧍

> Hecho en código y en Playwright; falta verlo en el teléfono. Una sola sesión con el APK cubre casi todo.

- [ ] Cajón de apps (icono adaptativo y monocromo) y arranque en frío (F73)
- [ ] Tesoros: carpetas por defecto en el primer arranque (F52), «+» y «Nueva carpeta» (F53), pulsación larga (F54), búsqueda y filtros (F55, F57, F58), vacío de búsqueda (F56, y que el humano revise el texto, P-165), chips en una fila (F92), «Gestionar» (F93), borde NSFW (F94)
- [x] APK, Tesoros (2026-11-29): crear y editar carpeta (F53), pulsación larga abre el menú (F54), búsqueda y su vacío (F55, F56; el texto lo revisa el humano), filtro sin resultados y orden (F57, F58), chips en una fila (F92), «Gestionar» (F93)
- [x] APK, ficha (2026-11-29): corazón Favoritos ↔ Gemas (F95) y hoja «Guardar en…» (F96)
- [ ] Portadas de ZonaTMO, M440 y YupManga en Guarida y Tesoros (F47)
- [x] «Gestionar» con una carpeta propia de 1 obra: dice «1 obra» (2026-11-29, carpeta temporal «QA», ya borrada)
- [x] Ficha: «Continuar» ofrece el siguiente si el capítulo ya está leído (P-205, #197; verificado en Expo Go con Blue Lock: «cap. 2 · 16 %» → leído → «cap. 3», y abre el 3)
- [ ] Ficha: corazón → Favoritos/Gemas (F95) y «Guardar» con carpeta (F96); borde NSFW en Aventuras (F97) y en Portales/Recomendados (F98)
- [ ] Banner y punto de actualizaciones de módulo (F99), aviso neutro de éxito (F42), primer uso sin datos: barra oculta e «Ir a leer» deshabilitado (F45)
- [ ] Módulos: repasar FanFox y E-Hentai de punta a punta (Hitomi hecho el 2026-11-28: inicio, búsqueda, ficha y lector); Luscious pasa Cloudflare; el primer toque tras instalar un módulo no se pierde; una instalación no se cuelga (hallazgos de P-192)
- [ ] El error «cannot start a transaction within a transaction» no vuelve (P-186)
- [ ] Quitar del S25 el repo de prueba `…/audit-release/index.json` si sigue y reinstalar desde `main`

---

## 🏠 Guarida (Inicio)

> ⛔ **Publicación suspendida** (2026-12-01): sin APK, release ni OTA hasta el permiso escrito de Sweetkllrvane. Las tareas «en la APK» esperan.

### #210 Bienvenida: pendientes `[FE/QA · Baja · N2]` 🧍

- [x] Primer uso real con datos limpios en Expo Go (2026-12-01): tema a mitad, instalar ZonaTMO y terminar en Aventuras (P-219)
- [ ] 🧍 Repetirlo en la APK 1.1.0
- [ ] 🧍 Revisar los textos del recorrido (`onboarding.*` en `es.json`)
- [ ] 🧍 Aceptación escrita de Sweetkllrvane (`LICENSE-ART.md`)
- [ ] Cuando haya capturas reales (datos ficticios, WebP < 60 KB), carrusel de una sección por vista en «Conoce tu guarida»

### Web: restos vistos en el #211 `[FE · Intermedia · N3]`

- [ ] Inicio web no pinta carpetas (móvil sí)
- [ ] Tesoros web oculta el NSFW aunque el ajuste esté encendido
- [ ] No hay desenfoque de portadas NSFW (RF-36) en móvil ni web

### F34 Inicio al 200 % del texto del sistema `[FE · Intermedia · N3]` 🧍

- [ ] 🧍 Comprobar en el S25 con `font_scale 2.0` (el arreglo de código ya está)

---

## 🚪 Portales (Fuentes y módulos)

### #207 Avisos: verificar en la APK `[QA · Baja · N2]` 🧍

- [ ] Toast de módulos sobre la barra (hace falta un módulo con actualización) y que «Ver» abra la hoja
- [ ] Toast de APK: solo se ve cuando haya un release más nuevo que la versión instalada
- [ ] Publicar cada release con tag `vX.Y.Z`

### T45 Hitomi.la: buscador limitado `[BE/Ops · Intermedia · N3]` 🧍

- [x] Decidido (P-202): ambas. Pista `searchHint` en el buscador y búsqueda por el índice B-tree (título y varias palabras, cruzada con el idioma), Models issue #31
- [ ] Coste de listas: una petición a `galleries/<id>.js` por tarjeta (24 por página); valorar `galleryblock` o tarjetas perezosas
- [x] 🧍 Comprobado en el POCO (2026-11-28, hitomi 0.2.1 + OTA): «ceniza» → «Hai no Yuki | Nieve Color Ceniza» en 1,6 s y ~300 KB por Wi-Fi; «sensei maid» → resultados en ~10 s y ~2,1 MB, portadas incluidas. Sin `Range` se bajaría el índice entero (cientos de MB), así que el adaptador lo respeta. La ficha y el lector abren
- [ ] 416 (página fuera de rango en listas `.nozomi`) sin probar a mano: lo cubren las pruebas del módulo

### F100 Anti-bot con navegador nativo: medición `[BE/FE · Alta · N4]` 🧍

> Partes 1 y 2 hechas (PR #152, #157). Cloudflare no bloqueó m440 al probar, así que no se vio la hoja ni el WebView.

- [x] **Decidido (humano, 2026-11-29): opción (a)**, dejarlo apagado hasta medir la parte 2 contra un bloqueo real. Prueba del mismo día (Expo Go, M440 en el POCO): la búsqueda «Blue Lock», el filtro «Inicial: D» y una ficha respondieron **sin reto**
- [x] **Medido (2026-11-30, #209, Expo Go, POCO, «modo tarro»):** M440, filtro «Adventure» sin texto → `BLOCKED`, 403 en `/filterList?page=1&sortBy=name&asc=true&cat=2`. «Reintentar» abrió la hoja y el navegador visible, que mostró la lista **sin pedir comprobación**; tras «Listo», la app volvió a recibir 403. Texto solo y texto + categoría funcionan. No se midió la duración porque nunca se obtuvo un permiso que sirviera
- [ ] 🧍 Repetir en la APK (`adb logcat -s RyuuNestCookie`): ¿se emite `cf_clearance`? Ojo: en APK, si no la hay, «Listo» no guarda nada
- [x] **Parte 3 encendida** (humano, 2026-11-30, P-215): solo tras terminar la verificación en esa sesión. Expo Go: el filtro de M440 sin texto cargó
- [ ] ~~Parte 3 (en espera):~~ histórico: repetir los GET con reto por un WebView **oculto** (código listo y apagado, `BROWSER_FETCH_ENABLED`) contradice SPEC §6.5 (solo navegador visible y con confirmación). (a) No activarlo hasta medir la parte 2 (recomendado); (b) activarlo con confirmación por dominio y cambiar §6.5; (c) descartarlo y borrar el código. Sin probar en teléfono ni contra un reto real
- [ ] 🧍 Cuando vuelva a bloquear (`m440.in/manga-list`): Expo Go y luego APK; medir si Cloudflare acepta la cookie con la huella TLS del cliente de RN y cuánto dura `cf_clearance` (procedimiento en el PR #157). Vigilar que `onShouldStartLoadWithRequest` no bloquee `challenges.cloudflare.com`

### F62 Puertos futuros de `legacyModulos/` (deuda) `[BE/Ops · Alta · N4]`

- [ ] Priorizar solo cuando el host soporte navegador o cambie el sitio (bloqueos en `todo.archive.md`, T31)

### 🐞 Bug · Hitomi no monta: «Code point out of bounds: 1117921» `[BE · Baja · N2]` (app + `RyuuNest-Models`)

> Visto en el POCO el 2026-11-28 con la APK 1.0.0 nueva: Aventuras → Hitomi falla siempre, antes de pedir nada a la red.

> ✅ Cerrado el 2026-11-28: fusionado, publicado y verificado en el POCO. Archivar en la próxima limpieza.

- [x] Models: hitomi 0.2.1 sin `bin/hitomi.test.js` ni `bin/fixtures/` (12 archivos, 12003 B) y regla «nada binario en el `.zip`» en su AGENTS.md §2.1 → Models#36, fusionado
- [x] App: `utf8Decode` (`packages/core/src/bytes.ts`) da U+FFFD por encima de U+10FFFF en vez de lanzar; rojo → verde con `[0xF4, 0x90, 0x80, 0x80, 0x61]` → #195, fusionado
- [x] OTA publicado (EAS Update, canal `preview`, grupo `ac57c8cd`, commit `66208d2`); el POCO lo descargó y lo aplicó al reiniciar
- [x] 🧍 Con el OTA y **hitomi 0.2.0 aún instalado**, Aventuras → Hitomi monta («Más recientes», «Popular: semana»)
- [x] 🧍 Portales → «Sincronizar» → «Actualización» → «Actualizar a v0.2.1» → instalado; Hitomi sigue montando
- [x] 🧍 T45 repetido: ver la sección T45

### Posible bug · ZonaTMO: el lector se traba al bajar rápido `[FE · Alta · N4]` 🧍

- [ ] Al deslizar rápido hacia abajo justo cuando el capítulo termina de cargar, el lector vertical se vuelve lento y se «traba» (visto en 3 mangas; más en dos largos: «Es hora de entrenar a las chicas malas» y «¡Nunca me doblegaré!»). Medir antes de tocar: cuadros (`dumpsys gfxinfo`), memoria y descargas con APK; comparar con otro módulo para saber si es del lector o de ZonaTMO (tamaño de las imágenes)

### 🐞 E2E web rotos en `master` `[QA · Intermedia · N3]`

- [ ] `apps/mobile/tests/e2e/home.cjs`: el aviso de desarrollo de Expo (`#error-toast`) tapa la pestaña «Guarida» y el clic caduca; igual sin los cambios del #211 (2026-11-30)
- [ ] `apps/mobile/tests/e2e/series.cjs` (no aparece «Capítulo 1: Capítulo 1», línea 34) y `library.cjs` (no encuentra la carpeta «Lectura Nocturna», línea 57) fallan igual en `master` sin los cambios del 2026-11-28, con export web y con Metro. Probable guion desfasado; sin diagnosticar. (`gallery-shell.cjs` solo pasa contra Metro, como dice su cabecera.)

### VisorManga fuera del índice `[Ops · Baja · N1]` 🧍

- [ ] Republicarlo (entrada con el `.zip` 0.1.1) cuando vuelva su CDN `imgvtmo.com`

---

## 💡 Sugerencias (no bloqueantes)

> No son tareas hasta que el humano las suba.

- **Barra inferior a 360 dp con texto al 200 %:** las etiquetas se tocan (S25 y POCO).
- **Portadas en blanco (YupManga y m440):** no se reprodujeron. Si reaparecen, leer el registro `cover.load` (PR #150): 403 ⇒ cargar con `host.fetch`; error de decodificación ⇒ formato.
- **YupManga:** si vuelve `UNSUPPORTED` en el reto, correr el canario y ampliar `miniJs.js`/`boxStyle.js` («Depurar el reto» en `tools/README.md` de Models).
- **F63:** instalar un módulo **declarativo** y probar el bloqueo de dispositivo con la protección activada.
- **Diseños sin Stitch:** primer uso, confirmación de instalación y hoja de filtros; validar los textos `state.error.library.*`.
- **EAS:** añadir `.easignore` (archivo de 156 MB en la subida, P-184).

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

### F17 Hoja «Elegir grupo» en el teléfono `[FE · Baja · N2]` 🧍

- [ ] 🧍 Probarla con un módulo real que tenga ≥ 2 grupos por capítulo (m440 solo trae uno, P-147)

### F23 Lector para TV (D-pad) `[FE · Alta · N4]`

Dep: F22 · `apps/mobile/src/screens/reader/tv/*`

- [ ] Todas las acciones del lector solo con control remoto (AC-9); controles grandes; sin animaciones
- Verif: 🧍 leer un capítulo completo en la MiBox 4 (AC-9, AC-6)

### R2 Estados por página: restos `[FE · Intermedia · N3]` 🧍

- [ ] 🧍 Medir cuadros y memoria con APK y en un capítulo de ~100 páginas
- [ ] «Vaciar caché de imágenes» no vació la caché de disco en Expo Go: comprobar con APK
- [ ] (upstream) `Image.prefetch` de expo-image decodifica cada página a tamaño original solo para dejarla en disco; no hay opción «solo descargar»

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
- [ ] Foto en `apps/mobile/assets/artists/<id>.webp` importada con `import` (no `require`: la web reutiliza `ARTISTS`), entrada en `ARTISTS`, texto en `es.json` (`about.artists.<id>.bio`), registro en `docs/ASSETS.md`
- Verif: `tests/about/artists.test.ts` + galería + 🧍 teléfono (cada red abre el navegador)

### F70 Ilustraciones propias por estado vacío `[FE/Arte · Intermedia · N3]`

- [ ] Una ilustración distinta por vacío (hoy todos muestran el logo): Guarida, Tesoros, Aventuras (sin módulos / sin resultados), Portales, Diagnóstico
- [ ] `EmptyState` acepta la ilustración por prop; todas en la galería (dos escalas)
- Verif: Playwright 426/1440 px + 🧍 teléfono

### F71 Ilustraciones de error y de carga `[FE/Arte · Baja · N2]`

- [ ] `ErrorState` y `LoadingState` con ilustración propia; sin animación en el lector
- Verif: Playwright + galería

### F74 Auditoría de iconos `[FE · Baja · N2]`

- [x] (#198) Barra inferior y cabecera: un solo juego (`lucide`), tamaños y colores por estado (activo/inactivo/foco) de `ui-tokens`; sustituir por el arte del artista cuando llegue
- [ ] Resto fuera de barra/cabecera: tamaños literales de iconos (14/16/20) en filas, chips, banners y la ficha; falta decidir si van a un token en `ui-tokens`
- Verif: Playwright + galería

### F75 Iconos de las carpetas por defecto y del botón «+» `[FE/Arte · Baja · N2]`

- [x] (#197; galería 426/1440 px y Expo Go en el POCO) «Favoritos» (estrella) y «Gemas» (gema) en `FolderCard`, y el «+» verde del botón flotante, con tokens
- Verif: galería + Playwright

### F101 Pantalla de bienvenida (splash) con el logo `[FE/Arte · Baja · N2]` 🧍

- [x] Código hecho (rama `feature/F101-splash-y-cierre`; `expo-splash-screen` ~57.0.12, logo adaptativo, fondo `dragonNightColors.bg`). La app no configuraba `expo-splash-screen` (posible destello blanco en Android 12+). Splash con el logo con pupila sobre `#0B0E14` (`dragonNightColors.bg`), Android e iPhone; Context7 para el plugin de SDK 57 y **pedir permiso** si hay que instalar el paquete
- [ ] Sin animación ni texto; el color sale del tema
- [ ] 🧍 Verlo en la próxima APK (Expo Go no muestra el splash propio). Es cambio **nativo**: no llega por OTA; al compilar, decidir si se sube la versión (`runtimeVersion` = `appVersion`)
- Verif: test de `app.json` + 🧍 APK (arranque en frío sin destello blanco)

### F102 Configuración para iPhone (iOS) `[Ops · Baja · N2]` 🧍

> **Decidido (P-199, humano 2026-11-27):** sí habrá iOS, **solo** si se puede instalar fuera de la App Store como un APK (instalación lateral) o como extensión para iOS. Sin App Store.

- [x] (2026-11-28, `docs/ios-distribucion.md`) Investigar (con fuentes, sin suponer) las vías de instalación lateral de un `.ipa` y de una extensión de Safari en iOS fuera de la App Store: requisitos, coste (cuenta de Apple Developer), caducidad de la firma y países donde aplica. Presentar 2–3 opciones al humano
- [ ] 🧍 Elegir una de las 3 opciones del informe
- [ ] Si alguna es viable: actualizar SPEC P-3, luego `ios.bundleIdentifier` (propuesta: `io.github.davidluciol.ryuunest`), `supportsTablet` y perfil de EAS para iOS
- Verif: `eas build -p ios --profile preview` (o `expo prebuild -p ios`) sin errores de configuración

---

## 🗂️ General

### F103 «Mandar reporte»: restos `[FE/Ops · Baja · N2]` 🧍

> Hecho en el PR #180 (P-198): núcleo (limpieza, huella, enlaces con tope), hoja con dos canales (GitHub prioritario, correo más lento), botón en `ErrorBanner`/`ErrorDialog` (lector y respaldo) y en Diagnóstico, galería, Playwright 426/1440 y Action `reportes.yml` que agrupa duplicados por huella.

- [x] APK (2026-11-29): «Copiar el reporte» desde Diagnóstico y los dos canales abiertos sin enviar; Gmail recibe el texto sin dominios (borrador descartado). GitHub daba error 500: tope del enlace bajado de 8000 a 4000
- [ ] 🧍 En el teléfono: mandar un reporte de prueba por cada canal (GitHub abre `issues/new` relleno; correo abre la app con asunto y cuerpo); comprobar que la Action etiqueta o cierra el duplicado
- [x] Botón en el error por página del lector y versión del módulo en el reporte (2026-11-28)
- [x] «Copiar el reporte» y «¿Ya está reportado?» (búsqueda de la huella) (2026-11-28)
- [ ] 🧍 En el teléfono: reporte desde una página rota y «Copiar»
- [ ] GitHub Projects con campo «Ocurrencias» (la Action necesita un token con permiso de proyectos; pedirlo al humano)
- [ ] (después) Bot de Telegram: sin token en el APK; solo si el correo funciona bien

### G5 Manejador del enlace `ryuunest://add-repo` `[FE · Intermedia · N3]`

- [x] Ruta `app/add-repo.tsx` → Portales con la hoja rellena, sin instalar; `deepLink.test.ts` ampliado (2026-11-28)
- [ ] 🧍 En el teléfono: `adb shell am start -d "ryuunest://add-repo?url=https://…"` abre la hoja con la URL

### G3 / T05 Tope de imágenes y cierre de T05 `[Ops · Baja · N2]` 🧍

- [ ] 🧍 Medir el tope de imágenes (P-45): `ImageCapPanel` no está montado; decidir dónde exponerlo
- [ ] 🧍 Confirmar que `ADR-0002` fija versiones Expo/RN/RNTV y el tope medido; marcar T05 ✅

### F22 Riel lateral TV: preguntas abiertas `[FE · Alta · N4]` 🧍

- [ ] Decidir (PR #165): ancho del riel TV (hoy 240), márgenes seguros (48×32), zoom del enfocado vs escalar tamaños, ×1,25 en el resto de pantallas, `isTvLike()` → `isTvDevice`
- Verif: 🧍 recorrer los 5 destinos en la MiBox 4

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
- 2026-11-29: `eas-cli@27.11.0` (la última) aún trae `inflight`, `rimraf@2`, `glob@6/10`, `http-call` y `uuid@7/8`. Sigue abierta.

### 🚩 Checkpoints `[Ops · Baja · N1]` 🧍

- [ ] **G, H y P-A:** revisión humana
- [ ] **I:** API 1.0 congelable (T37–T41 hechas; lo decide el humano)
- [ ] **P-C:** AC-9 (TV)
- [ ] **P-D:** AC-10 en tu navegador (ver F26/F27)
- [ ] **J — Fin de la Parte 1:** suite y CI en verde · cobertura del contrato completa → cierre formal
