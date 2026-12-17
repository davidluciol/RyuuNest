# docs/MEMORY.md: RyuuNest

Memoria del proyecto para cualquier agente: estado, hitos importantes, decisiones que siguen mandando y pendientes. Alcance en `SPEC.md`; reglas en `AGENTS.md`; tareas en `tasks/todo.md`.

**Histórico:** el detalle de hitos y **todas** las decisiones P-1…P-197 está en `docs/MEMORY.archive.md` (poda del 2026-11-27). Si el código o una tarea citan un `P-n` que no aparece aquí, búscalo allí.

**Mantenimiento:** al cerrar un hito, una línea en §2. Decisión nueva: §3 con el siguiente número (P-198 en adelante); si cambia una, `Reemplazada por P-xx`. Pregunta respondida: sale de §4. No registrar comandos, conteos de tests ni errores corrientes.

## 1. Estado (2026-11-27)

- **v1 completa en código:** núcleo (Parte 1), app móvil Expo SDK 57 (con TV en código), cliente web `apps/web` con extensión de navegador, temas, lector progresivo, Acerca de, logo e iconos.
- **Release 1.0.0:** APK compilado con EAS `preview` e instalado en el POCO F5 Pro (arranca en ~0,5 s). Distribución por GitHub Releases, nunca tiendas.
- **Módulos** (repo `RyuuNest-Models`, 8 publicados): ZonaTMO, M440, YupManga, FanFox, E-Hentai, Hitomi, Luscious, Mangation. VisorManga retirado (CDN caído).
- **Falta:** verificar con el APK, TV en la MiBox 4, extensión en un navegador real, arte de artistas, splash, «Mandar reporte» (`tasks/todo.md`).

- **Versión (2026-12-07):** lógicamente **1.2.1** (fix de tiras largas #245 + barra deslizable y paneo con zoom), publicada por **OTA sobre la APK 1.2.0**. `app.json` sigue en 1.2.0; subirlo a 1.2.1 (o más) en la próxima APK.
- Pruebas S25 (2026-12-07): pasada parcial; lo visto y los hallazgos están en `tasks/todo.md`. Falta casi toda la «Verificación general».
- Pruebas S25 (2026-12-08): rendimiento verificado; 3 hallazgos nuevos en `tasks/todo.md` (toque tras instalar, «Crear carpeta» con teclado, texto 200 %). Cambios sin commit.

## 2. Hitos importantes

- **Núcleo (oct 2026):** contrato y `ModuleHost` (permisos por dominio, 15 s / 4 / 250 ms), instalación verificada (HTTPS, SHA-256, zip-slip, topes), runtimes declarativo y `script`, SQLite con migraciones (hoy v6), lector headless, respaldo JSON, diagnóstico saneado, resiliencia y CI. ADR-0003 aceptado; T37–T43 cierran la API (Checkpoint I sin revisar).
- **Diseño y pantallas (oct–nov):** `ui-tokens` Dragon Night, galería, i18n compartido; Guarida, Tesoros, Aventuras, Portales, Ajustes, ficha, lector, primer uso, respaldo, diagnóstico; correcciones UX F34 y análisis F33.
- **Web y extensión (2026-11-01):** `apps/web` con datos reales (sql.js + IndexedDB) y toda la red por la extensión MV3 (Chrome/Edge y Firefox); AC-10 verificado con Playwright, falta en navegador real.
- **Datos reales en todas partes (2026-11-14/17):** Guarida y Tesoros desde la base; web de Expo con base real (`@ryuunest/web-db`); carpetas por defecto, carpetas inteligentes, búsqueda, filtros, orden y cabeceras de portada.
- **Aventuras y Portales (2026-11-19/21):** paginación declarada, scroll infinito, filtros del módulo, selector de módulo en cabecera, «Recomendados» remoto, avisos NSFW, aviso de actualizaciones, anti-bot con WebView (partes 1–2).
- **Temas (2026-11-21):** JSON validado (AA), 3 integrados e importación con confirmación.
- **Red en Android (2026-11-22):** el TIMEOUT tras minutos sin tráfico era una conexión OkHttp muerta; OkHttp con ping (plugin) y `network.minDelayMs` por módulo. Con APK, «Retomar» en ~1 s; RNF-1 ≈ 1,8 s.
- **Lector progresivo (2026-11-23):** cola de páginas con prioridad, reintentos y cancelación; estado visible por página; sin descargas dobles (−40 % de tráfico al abrir).
- **Auditoría de módulos para el release (2026-11-26/27):** arreglo del `await` de Hermes en flechas con parámetros desestructurados; montador que remonta al actualizar; luscious 0.1.4, mangation 0.1.3; títulos de capítulo sin repetir numeración.
- **Lector vertical que no se deslizaba (2026-11-27):** un `Pressable` envolvía al `ScrollView` y le robaba el arrastre en Android (P-193).
- **Capítulos leídos (2026-11-28, #181):** en vertical la última página corta nunca era la «actual» y el capítulo no se marcaba; al llegar al fondo cuenta como leída. Al terminar, hoja «¿Marcar los anteriores como leídos?» (móvil y web) si quedan anteriores sin terminar.
- **Aventuras virtualizada (2026-11-28, #182):** el catálogo pasa de `ScrollView` + `.map` (todas las tarjetas montadas) a `FlashList` 2.0.2 (versión de Expo SDK 57) con filas recicladas, `onEndReached` y `recyclingKey` en las portadas. Falta medir en el teléfono.
- **Aviso de reto anti-bot (2026-11-28, #183):** campo opcional `antiBot` en el manifiesto y en el índice (lo valida el SDK); la hoja de instalación y el aviso +18 de primer uso dicen «Este sitio a veces te pedirá resolver un reto de Cloudflare…». En Models: M440, Luscious y YupManga.
- **T45 Hitomi (2026-11-28, Models #31):** búsqueda por título y varias palabras con el índice B-tree del sitio (SHA-256 en JS puro, nodos de 464 bytes por `Range`), cruzada con el idioma; probada en vivo («ceniza» → «Nieve Color Ceniza»). La app acepta `searchHint` en el manifiesto como pista del buscador (móvil y web).
- **Cookie del módulo en Android (2026-11-28, Models #30):** OkHttp sustituía la cabecera `Cookie` del módulo por la del tarro del WebView en cuanto este tenía cookies del dominio; por eso FanFox +18 salía con 0 capítulos aunque el módulo manda `isAdult=1`. El plugin `withOkHttpPing` aparta la cookie del módulo y la vuelve a unir (primero la del módulo). Falta compilar el APK y probarlo en el teléfono.
- **Enlace `ryuunest://add-repo` (2026-11-28, G5):** la ruta `app/add-repo.tsx` solo redirige a Portales con la URL y Portales abre la hoja «Añadir repositorio» rellena (sin oyentes de `Linking`; la guarda de `deepLink.test.ts` lo vigila). ZonaTMO 30664 ya estaba resuelta en 0.3.1 (Models #35).
- **F103 restos (2026-11-28):** «Mandar reporte» en el error por página del lector; versión del módulo instalado añadida sola al reporte (`appReport` la busca en `ModuleRegistry`); «Copiar el reporte» (portapapeles) y «¿Ya está reportado?» (búsqueda de la huella en issues, en el navegador).
- **Release (2026-11-27):** Acerca de con artistas (móvil y web), raíz ordenada (`docs/`), licencias GPL-3.0 + CC BY-NC-ND 4.0, logo final, iconos de app/web/extensión y APK 1.0.0.
- **Tareas Baja (2026-11-28):** «Continuar» salta al siguiente si ya está leído y F75 (#197), F74 (#198), splash F101 en código e informe iOS F102 (`docs/ios-distribucion.md`).
- **Tareas Alta (2026-12-03, rama `feature/alta-lector-tv`):** ZonaTMO preventivo (#236), F22 decidido con lanzador de TV (#235) y F23 lector con D-pad (#237). Sin probar en TV: lista «📺 Solo en TV» en `tasks/todo.md`.
- **Tareas Baja (2026-12-03):** F74 web, panel T05 en Diagnóstico (solo desarrollo) y `PendingCard` en galería (#241); cierres de F102 y limpieza de `tasks/todo.md`.

- **Lag del lector vertical con tiras largas (2026-12-07, rama `fix/lector-tiras-largas`):** BONES (M440) trae páginas de ~800×15000; la ventana del núcleo (2 atrás, 4 delante) eran ~280 MB y la GPU los volvía a subir en cada cuadro. Ahora el vertical solo decodifica además lo cercano a lo visible (`nearViewport`). S25 Ultra, Expo Go: 100 % de cuadros atascados (400 ms) → 0,4–2 % (5 ms). Falta OTA para la APK instalada.
- **Barra deslizable y paneo con zoom (2026-12-07):** la barra del lector se arrastra y salta al soltar (invertida en D→I); con zoom un dedo mueve la imagen y en vertical, al llegar al borde, sigue el capítulo (sin inercia). Visto en el S25 (Expo Go).

## 3. Decisiones vigentes (resumen; detalle en el archivo)

**Producto y licencias**
- P-2/P-3 Todo en el dispositivo; sin servidor, cuentas ni tiendas: APK por GitHub Releases y PWA. P-7 Sin sincronización ni descargas en v1.
- P-6 Módulos `.zip` (declarativo o `script`) en el repo externo `RyuuNest-Models` (P-78); nada se instala solo (P-49).
- P-196 Código **GPL-3.0-only**; arte de artistas **CC BY-NC-ND 4.0** (`LICENSE-ART.md`, `docs/ASSETS.md`); donaciones por Ko-fi.
- P-197 Logo del humano (arte de Artista): con pupila para app e iconos, sin pupila ≤32 px; verde `#35C98A` sobre `#0B0E14`.
- P-71 Repo `davidluciol/RyuuNest`, `applicationId` `io.github.davidluciol.ryuunest`.

**Arquitectura**
- P-37/P-46 `module-sdk` → `core` (solo tipos), validadores inyectados; `core` sin dependencias de apps.
- P-118 Toda la red de la web pasa por la extensión. P-115 Lógica pura de pantallas compartida vía `@ryuunest/mobile-src`.
- P-137 Hermes admite `new Function`; los `script` se cargan en la app. P-192 Hermes falla con `await` en flechas `async` de parámetros desestructurados.
- P-184 EAS: cuenta `poti7652`, proyecto `ryuunest`, canal `preview`; script `eas-build-post-install` y parche de `@react-native-cookies/cookies`.
- P-189 Migración 6: `kv` → tablas `repo`/`module`. P-186 Transacciones en cola por `SqlDriver`.

**UI y lector**
- P-138 Secciones Guarida, Tesoros, Aventuras, Portales, Ajustes (claves y rutas sin cambio).
- P-140 T7: un texto que cabe se muestra entero; tarjetas a 3 líneas.
- P-161/P-174 «Gemas» es una vista de todas las series; «Favoritos» carpeta del sistema; el corazón alterna Favoritos ↔ Gemas.
- P-173 `nsfw` es token (borde naranja siempre con insignia «18+»). P-183 Temas solo JSON de colores; nada de `StyleSheet.create` con colores fijos (`themedStyles`).
- P-185 Webtoon: solo deslizar y pellizcar; el toque muestra/oculta barras (ocultas a los 3 s).
- P-190 Excepción a «ninguna animación en el lector»: el `ActivityIndicator` nativo del placeholder de página.
- P-193 Nunca envolver un `ScrollView` en un `Pressable`.

**Proceso y verificación**
- P-127 App nativa con agent-device; web y galería con Playwright.
- P-192 Trabajo grande: rama de integración + ramas hijas por subagente; los PR finales los fusiona el humano.
- P-44 Pruebas en POCO F5 Pro y S25 Ultra; la MiBox 4 (2 GB) es el piso de rendimiento.

**Nuevas (2026-11-27)**
- P-198 «Mandar reporte» (F103): dos botones, **GitHub** («La atención será prioritaria») y **correo** a `potigameplays@gmail.com` («Será más lenta, pero lo atenderemos»); el usuario revisa y envía a mano (cabe en RNF-5). Telegram, más adelante.
- P-199 **Habrá iOS** solo si se instala fuera de la App Store, como un APK (instalación lateral) o como extensión para iOS; sin App Store. Antes de compilar: investigar las vías y actualizar SPEC P-3.
- P-200 F42 cerrado con crítica UX/UI (design-critique, humano 2026-11-27): el botón de mantener pulsado es el **primario** (`accent`, tinta `bg`; el relleno ámbar es avance); «Idioma» sin chevrón (no hay pantalla a la que ir); en la web el h1 se queda, los permisos van en línea propia con icono, «Instalar» es secundario y el aviso de éxito es neutro.

**Nuevas (2026-11-28)**
- P-201 Permiso especial del humano para la tanda del 2026-11-28: fusiono yo cada PR tras el gate en verde (RyuuNest y RyuuNest-Models, con publicación de versión e `index.json`). Fuera de esta tanda vuelve la regla de no fusionar.
- P-202 T45: se hacen **ambas** cosas: pista de sintaxis en el buscador ya y búsqueda por el índice B-tree de Hitomi (Models issue #31).
- P-204 Dependencia nueva `@shopify/flash-list` 2.0.2 (permiso del humano, 2026-11-28) para el lag de Aventuras (#182).
- P-203 Marcar anteriores (#181): se **pregunta** con una hoja al terminar un capítulo, solo si quedan anteriores sin terminar; una vez por capítulo.
- P-205 Ficha: si el capítulo con progreso ya está leído y hay siguiente, «Continuar» ofrece el siguiente, sin porcentaje; en el último se queda.
- P-209 F100 WebView oculto (humano, 2026-11-29): **apagado** (`BROWSER_FETCH_ENABLED = false`) hasta medir el navegador visible contra un bloqueo real; SPEC §6.5 no cambia. M440 no bloqueó ese día (búsqueda, filtro «Inicial: D» y ficha, en Expo Go).
- P-208 APK **1.0.1** (2026-11-29, pedido del humano): además del universal (`preview`), `preview-arm64` y `preview-armv7` en `eas.json`. Sube la versión porque la pantalla de arranque es un cambio nativo; las APK 1.0.0 no recibirán OTA de 1.0.1.
- P-207 QA APK 1.0.0 en POCO F5 (2026-11-29). (1) El enlace de «Enviar por GitHub» se topa en **4000** (sin sesión, `/login?return_to=` da 500 desde ~5 KB y a ~6 KB pierde el reporte); «Copiar el reporte» conserva el texto completo. (2) El teclado tapaba «Nueva carpeta» en la APK: `SheetModal` usa `KeyboardAvoidingView`; en Expo Go no se reproduce (se ve igual con y sin el cambio), falta verlo en APK. El error «transaction» (P-186) no salió en los 65 eventos del registro.
- P-206 F71 (ilustraciones de error y carga) espera al artista y G3/T05 (tope de imágenes) a una sesión con APK de medición. Los módulos +18 los prueba el humano. Autorizada la dependencia `expo-splash-screen`.
- P-210 Proceso y builds (humano, 2026-11-29): Scrum solo en la creación de tareas (`AGENTS.md` §16) sobre el proyecto de GitHub #1 existente, sin workflows de Actions y con `GH_TOKEN` en `.env`. Versión por build con `pnpm release bump` y las 3 APK con `pnpm release build` (script local, opción B; `AGENTS.md` §8). G2 cerrada.
- P-211 `versionCode` (consulta a EAS, 2026-11-29): vale **1** y los builds 0.2.0 y 1.0.0 revisados salieron con 1 (`appVersionSource: remote` sin `autoIncrement`). Se deja así: con códigos distintos por perfil, cambiar entre las 3 APK de una versión podría contar como bajar de versión.
- P-212 APK **1.0.1** compiladas (pedido del humano, 2026-11-29) con `pnpm release build` desde `d2414cb`: universal, arm64 y armv7, `versionCode` 1. Sin probar en teléfono. Release [`v1.0.1`](https://github.com/davidluciol/RyuuNest/releases/tag/v1.0.1) publicado con las 3 APK (2026-11-29); la universal trae además x86 y x86_64, y el README dice que no hay APK x86 (corregir). Descargas de EAS (caducan el 2026-12-13): [universal](https://expo.dev/artifacts/eas/iTPW4Hj2mYfCqqBTyjSbriR9Czr7yfPMfqXQ35D7V88.apk) · [arm64](https://expo.dev/artifacts/eas/mIYuJK6Jzt10PWK7hxi2V4Bm_YDnbFJEeGYBAOjdt80.apk) · [armv7](https://expo.dev/artifacts/eas/Odq6r9NExJLjwkj6T3Qhs2VIIHRGWRzaj22B5qJx3hM.apk). PR #206 fusionado. Pendiente: historia #207 (avisos toast de actualización) en *Por hacer*.
- P-213 Tanda #207–#211 (humano, 2026-11-30; #212 en otra sesión): rama `feature/integracion-207-211` con un PR por issue; las pruebas en el POCO van al final (Expo Go y después APK, solo si la pide). **#207:** avisa de APK (GitHub Releases, 1/día, con interruptor; nueva excepción de RNF-5) y de módulos; el OTA se documenta. **#208:** ojo en ficha y hoja del lector; desmarcar el capítulo en curso lo deja «Sin leer». **#209:** además se mide F100. **#210:** informativo más instalar, solo móvil, 4 temas reales, artista sin foto, capturas las toma el humano. **#211:** historial como fuente, títulos sin cambiar, una sola acción (hecho). #208 hecho en código (`ChapterReadStore.setRead`, núcleo compartido).
- P-214 #209 (2026-11-30, POCO, Expo Go): el `BLOCKED` es el 403 del sitio en `/filterList`; la consulta está bien construida. El navegador visible carga esa lista, pero el cliente HTTP de la app sigue en 403 después (**inferencia:** el sitio distingue al cliente; no comprobado si emite `cf_clearance`). En la app: mensaje de bloqueo, «Limpiar filtros» y sin pedir las filas ocultas al buscar o filtrar (móvil y web). `RyuuNest-Models` no cambia. ~~P-209 sigue vigente~~ (reemplazada por P-215).
- P-215 **Reemplaza P-209** (humano, 2026-11-30): WebView oculto **encendido** (opción b), SPEC §6.4 cambiado. Decisión de implementación del agente, más estrecha que activarlo sin más: solo en el host cuya verificación se terminó **en esa sesión** de la app; no se persiste. En APK, «Listo» sin `cf_clearance` también cuenta. En Expo Go (POCO) el filtro «Adventure» sin texto de M440 **cargó**. Falta la prueba en la APK.
- P-216 #207 hecho en código: toast neutro de APK nueva (GitHub `releases/latest`, 1/día, una vez por versión, interruptor y «Buscar» en Ajustes; solo Android móvil) y de módulos (último sync, una vez por sesión; banner y punto siguen). RNF-5 con segunda excepción. El aviso solo funciona si cada release se publica con tag `vX.Y.Z` (el script de release no lo publica).
- P-217 **OTA** (humano, 2026-11-30): se mantiene la búsqueda y descarga automática y se declara como excepción en RNF-5, con lo que envía `expo-updates` (`EAS-Client-ID`, IP, IDs de actualización, último error fatal). Descartadas: solo a petición, o desactivarlo.
- P-218 #210 hecho en código: recorrido de 9 pasos que conserva añadir repo e instalar (AC-1); se repite desde Ajustes sin instalar; confirmación +18 también en Ajustes; paso en memoria para sobrevivir al cambio de tema; artista sin foto. Faltan las capturas y la prueba de primer uso real. Con #207–#211 implementados, sigue la verificación final en la APK.
- P-219 **Bienvenida rediseñada y cierre de #207–#211** (humano, 2026-12-01; revisa P-218). 8 pasos: temas segundo (con miniatura); «repo» y «módulos» unidos en «Abre tus portales» (oficial registrado solo, enlace propio opcional, lista con `ModuleRow`, +18 al final); consejo de verificación en una frase; filas con el icono de cada pestaña; «Tú decides…»; artista con foto y redes solo con icono; barra de progreso, flecha, transición de 180 ms; último paso sin «Saltar» y «Descubrir mi primera historia» → Aventuras. El repaso usa las fuentes reales y permite instalar con confirmación. La puerta del primer uso no cuenta el repo oficial. La foto de Sweetkllrvane se empaqueta por decisión del humano. `about.privacy` y README ya no dicen «sin telemetría». Versión **1.1.0**. Verificado en el POCO (Expo Go, con datos borrados): #208, #209, #210 (primer uso y repaso), #211 con y sin carpetas, y en #207 el interruptor y «Buscar». **Datos de Expo Go: son de prueba y se pueden borrar.**
- P-220 **Insignia «18+» solo para NSFW** (humano, 2026-12-01; ajusta P-172/P-173 en Aventuras): hentai, seinen y josei conservan el borde naranja (F97), sin insignia ni texto accesible de adultos.
- P-222 #212 restos (2026-12-01): `carouselCardWidth` (`cardCapacity.ts`): si hay más tarjetas de las que caben, la siguiente asoma entre 25 % y 75 % (si no, se estira hasta 40 %), nunca bajo el ancho mínimo; usado en «Recientes» (Inicio) y en las filas de Aventuras. Sin indicador de puntos: el avance parcial basta. ChipScroller no cambia.
- P-223 F74 iconos (2026-12-01): token `iconSize` {sm 14, md 16, lg 20} en `ui-tokens` y opción `jsxSize` de `ryuunest/no-design-literals` (solo `apps/mobile`): `size={N}` ya no se escribe. La web queda fuera: usa 14–96 (botones y `DragonMarker`); pendiente decidir su escala.
- P-224 E2E móviles arreglados (2026-12-01): causa raíz = `LibraryCard` anidaba el botón del menú dentro del botón de la tarjeta (HTML inválido en web → error de consola → LogBox tapaba la barra y fallaban `home`, `shell`, `library`, `settings`, `persistence`, `narrow273`, `chipScroller`, `tvRail`); el menú ahora es hermano de la tarjeta. Además `discoverNsfw` (la insignia «18+» ya es solo NSFW, #220) y `reader` (la fila no repite «Capítulo 3»; `click({ force: true })` en los botones dentro de `reader-canvas`, que Playwright ve deshabilitados por `aria-disabled` heredado). Los scripts de galería usan `GALLERY_URL` (8081 por defecto).
- P-225 T45 coste de listas (2026-12-01, Models #38): hitomi 0.2.2 cachea galerías (200, FIFO) y `gg.js` (5 min) por instancia; no reduce la primera carga. `galleryblock` da 404 y `Range` corto no sirve. Tarjetas perezosas descartadas por ahora (cambio de contrato). **Versión de la app 1.1.1** (`pnpm release bump fix`, sin tag, APK, release ni OTA: publicación suspendida).
- P-226 Cargas perezosas de Hitomi (humano, 2026-12-01): «tarjeta mínima + completar al ver». Medido en el POCO con hitomi 0.2.2: «Ver más» de la misma lista = 1 petición (antes ~25); la primera carga de Aventuras sigue en 77 peticiones y ~20 s. Contrato en SPEC §6.3 (`pending`, `summaries?`).
- P-227 T45 implementado (2026-12-01): núcleo (`pending`, `summaries?`, `guardApi`), Descubrir móvil (esqueleto, lotes de 6, caché, reintento, carruseles con FlatList) y hitomi 0.3.0 (`minAppVersion` 1.2.0); app 1.2.0 sin publicar. Medido en el POCO: primera carga de Aventuras con Hitomi 77 → 29 peticiones (~7 s por el espaciado de 250 ms del host); «Ver más» de la misma lista sigue en 1 petición. Pendiente: Models PR y probar el reintento de una tarjeta fallida a mano.
- P-228 F22 (agente por encargo del humano, 2026-12-03): riel TV 240 (`breakpoints.desktopRail`, sin token propio), márgenes 48×32, ×1,25 sin zoom al enfocar (coste en la MiBox, sin animación), ×1,25 solo en shell y lector (Android TV ya da ~960×540 dp; el resto se juzga en la MiBox), detección única `IS_TV` (`src/tv/isTv.ts`) y plugin `withAndroidTv` (`LEANBACK_LAUNCHER`, leanback y táctil opcionales; sin banner). `orientation: portrait` no se toca.
- P-229 ZonaTMO «se traba al bajar rápido» (2026-12-03): no se reprodujo en Expo Go (ver `tasks/todo.md`). Arreglo preventivo a petición del humano: en Android la compensación de altura la hace `maintainVisibleContentPosition` (`scrollToPreservingMomentum`; un `scrollTo` de JS corta el fling), con cada página hija directa del ScrollView y separador de 1 px solo en nativo; en web sigue el ancla JS. Al cambiar de capítulo o salir, `Image.clearMemoryCache()`.
- P-230 F23 (2026-12-03): D-pad sin `react-native-tvos`: RN 0.86 emite `onHWKeyEvent` desde `ReactRootView` (también en Fabric). En Android el ScrollView del lector retiene el foco: con las barras visibles en TV deja de ser enfocable (`scrollEnabled`) y el foco pasa a ellas («Cerrar lector» primero). `focus()` imperativo está tras un flag desactivado.
- P-221 **NSFW apagado = visible y difuminado** (humano, 2026-12-01; reemplaza RF-35/RF-36 y la regla «oculto» de P-172): con el interruptor apagado las obras NSFW salen difuminadas en Inicio, Tesoros, Aventuras (y web); tocarlas abre la ficha, también difuminada; encendido, nítidas. El chip de Tesoros pasa a «Solo NSFW». Por etapas: PR móvil (Inicio, Tesoros, Ver todas) → PR Aventuras y web. Fuera: vista de apps recientes (nativo).
- P-231 **Sin iOS por ahora** (humano, 2026-12-03): opción 3 de `docs/ios-distribucion.md`; cierra el abierto de P-199.
- P-232 R2 (2026-12-03): no se implementa la descarga sin decodificar; pasa a Intermedia (detalle en `tasks/todo.md`).
- P-233 **Publicación 1.2.0** (humano, 2026-12-04): se levanta la suspensión; sale **sin la foto** de Sweetkllrvane (quedan nombre y enlaces, con el dragón marcador). APK, Release `v1.2.0` y OTA en `preview`. Permiso para que el agente fusione solo los PR de esta publicación. El OTA 1.2.0 no llega a las APK 1.0.x (`runtimeVersion`). **Hecho** (2026-12-04): APK universal, arm64 y armv7 desde `2c2788a`; [Release v1.2.0](https://github.com/davidluciol/RyuuNest/releases/tag/v1.2.0); OTA `4fa4bd35` (runtime 1.2.0). armv7 falló al enviarse y se relanzó con EAS directo. APK sin probar en dispositivo.

## 4. Pendientes y preguntas abiertas

- ~~⛔ Publicación suspendida (2026-12-01)~~ reemplazada por P-233.
- 🧍 **Artista:** la aceptación escrita de Sweetkllrvane sigue pendiente; su foto no se publica hasta tenerla (P-233). `docs/artists/sweetkllrvane.PNG` sigue en el repo: decidir si se retira.


- 🧍 #209: en la APK, filtro de M440 sin texto (verificar → «Listo» → carga), también tras reiniciar la app, y `adb logcat -s RyuuNestCookie`.

- ▶️ **Retomar:** sección «Retomar aquí» de `tasks/todo.md` (falta el QA con la APK; PR #197, #198 y el de F101 sin fusionar).
- 🧍 F101: verlo en la próxima APK y decidir si sube la versión.
- 🐞 `series.cjs` y `library.cjs` fallan en `master` (detalle en `tasks/todo.md`).

- 🧍 **Verificar con el APK 1.0.0** todo lo hecho sin prueba en el teléfono (lista en `tasks/todo.md`).
- **Tanda del 2026-11-28 (P-201), estado para retomar:**
  - Hecho y fusionado: #180 (F103 núcleo y hoja), #184 leídos + «marcar anteriores» (issue #181), #185 Aventuras con FlashList (#182), #186 `antiBot` + nota de Cloudflare (#183), #187 `searchHint` (T45), #188 cookie del módulo en Android (FanFox +18), #189 enlace `ryuunest://add-repo` (G5), y el PR de F103 restos (rama `feature/F103-restos`). Models: #32 antiBot (m440 0.2.3, luscious 0.1.5, yupmanga 0.2.1), #33 hitomi 0.2.0 búsqueda por título (cierra #31), #34 fanfox 0.1.3 (cierra #30), #35 ZonaTMO 30664 ya resuelta.
  - **Tanda cerrada en código:** tarea 9 hecha (logcat `RyuuNestCookie` en el plugin OkHttp: por host, `jar`/`module` = de dónde llega `cf_clearance`; sin valores; la librería sigue); tarea 10 hecha (plural `library.folder.count.one/other` en la tarjeta y en «Gestionar»; AB4 «Documentación» → README, móvil y web).
  - **Prueba en el teléfono (al final, con APK nuevo):** ver la sección «Verificar con el APK» de `tasks/todo.md` (#181, #182, #183, T45/Hitomi `Range`, FanFox +18, G5 con `adb shell am start -d`, ZonaTMO 30664, reporte por página y «Copiar»). El Kotlin del plugin OkHttp (#188) solo se compila en el APK: si el build falla, empezar por ahí.
  - Issues cerrados por los PR: #181, #182, #183 (RyuuNest); #30, #31 (Models).
- **Release v1.0.0 (2026-11-28):** APK de EAS (build `88bc7dd8`) publicada en GitHub con su SHA-256 e instalada en el POCO; pruebas de la tanda verificadas (detalle en `tasks/todo.archive.md`). FanFox +18 resuelto.
- ✅ **Hitomi no montaba** («Code point out of bounds», 2026-11-28): resuelto en los dos lados. Models#36: hitomi 0.2.1 sin pruebas ni fixtures, y regla «nada binario en el `.zip`». #195: `utf8Decode` da U+FFFD por encima de U+10FFFF. Primer OTA publicado (`ac57c8cd`); verificado en el POCO junto con T45 (búsqueda y `Range`). Los OTA en modo no interactivo exigen `--environment preview`.
- 🧍 **ZonaTMO (P-229):** no reproducido en Expo Go; arreglo preventivo sin confirmar con gesto real y APK.
- 🧍 **FA3:** quizá entre el primer artista el 2026-11-28.
- 🧍 **Extensión:** probarla en Chrome y Firefox reales, AC-10, origen de producción de la PWA (P-116) y textos `extension.*` (P-120).
- 🧍 **MiBox 4:** F22/F23 en código (P-228, P-230) sin probar en TV: lista «📺 Solo en TV» de `tasks/todo.md`; además F37, AC-6, AC-12.
- 🧍 **Checkpoints** G, H, P-A, I, P-C, P-D y J sin revisar.
- 🧍 Tope de imágenes (P-45) y cierre de T05; org npm `@ryuunest` (se crea en la web de npm).
- 🧍 F103 «Ocurrencias»: aplazado hasta que exista un PAT con permiso de proyectos.
- ¿Debe ZonaTMO marcar `nsfw` obras como «¡Es hora de entrenar a las chicas malas!»? Hoy salen nítidas con NSFW apagado.
- VisorManga: republicarlo cuando vuelva `imgvtmo.com`.

## 5. Avisos operativos

- `pnpm add --filter X` poda los `node_modules` de otros paquetes: correr `pnpm install` completo después.
- Metro y la web usan el `dist` de `@ryuunest/core` y `ui-tokens`: tras tocarlos, `pnpm --filter <paquete> build` y reiniciar Metro (`--clear` si no recoge el cambio o tras cambiar de rama).
- Metro con `CI=1` no vigila ficheros: reiniciarlo tras editar `src/`.
- Nativo: `adb reverse tcp:8081 tcp:8081` y abrir `exp://127.0.0.1:8081` en Expo Go. Expo Go no trae el OkHttp con ping: los cuelgues de red tras minutos sin tráfico solo se juzgan con APK.
- Un `x.native.ts` **nunca** importa `./x` (Metro lo resuelve a sí mismo); comprobar el bundle con `npx expo export -p android --no-minify --no-bytecode -s external`.
- `typecheck` de mobile usa `--stack-size=32000`. Export, typecheck, lint y tests pesados **en secuencia**.
- **Prettier siempre por archivo** con `--end-of-line auto` (con `core.autocrlf`, formatear carpetas reescribe todo).
- Playwright: `PLAYWRIGHT_MODULE=%APPDATA%\npm\node_modules\@playwright\cli\node_modules\playwright`. La extensión real va con el Chromium de Playwright (Chrome de marca ignora `--load-extension`); `vite preview` escucha en `localhost`, no en `127.0.0.1`.
- Los e2e reescriben capturas en `docs/capturas*`: revisarlas antes de incluirlas.
- Vitest no parsea `.tsx` de React Native: la lógica de color/forma va en `*Styles.ts` puros. No escribir `apps/*/src` dentro de un JSDoc.
- La puerta de i18n compara subcadenas («Error», «JSON» chocan con identificadores).
- El scrubber de secretos reemplaza por `"***"` literales como `NOMBRE_KEY = "…"`: usar `*_SETTING`.
- No nombrar dos archivos que solo difieran en mayúsculas (TS1149 en Windows).
- El aviso `configLoader: 'native'` de Vite al construir web/extensión no es una regresión.
- Graphify: `graphify update .` tras tareas grandes.
