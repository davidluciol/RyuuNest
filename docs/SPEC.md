# SPEC: RyuuNest

> Lector personal y de código abierto de manga, manhua y cómics, con módulos de scraping que se instalan como paquetes.
> Estado: borrador para revisión · Octubre 2026
> Documentos relacionados: `IDEA.md` (visión y hoja de ruta) · `docs/DESIGN.md` (sistema de diseño «Dragon Night») · `docs/DESIGN_RULES.md` (reglas contra el diseño genérico) · `design/stitch/` (7 pantallas exportadas: `screen.png` y `code.html` por pantalla) · `AGENTS.md` (reglas para agentes) · `docs/MEMORY.md` (decisiones e hitos)
> Licencia: GPL-3.0

**Cómo leer este documento.** Los requisitos llevan prioridad **M** (debe), **S** (debería) o **C** (podría). Los números de rendimiento son **objetivos a validar** con mediciones en los dispositivos reales, no promesas. Las versiones exactas de Expo, React Native y librerías se fijan en la Fase 0 y no se inventan aquí.

**Orden de autoridad.** Si dos documentos se contradicen: (1) este SPEC manda sobre **qué** hace la app; (2) `docs/DESIGN_RULES.md` sobre qué se toma del diseño y cómo se usa el color; (3) `docs/DESIGN.md` sobre **cómo se ve** cada componente; (4) los PNG de `design/stitch/` sobre la composición; (5) los HTML solo como referencia; (6) `IDEA.md` es contexto. El PRD y la especificación visual anteriores se eliminaron del repo por contradecir este SPEC. Detalle en la sección 11.1.

---

## 1. Resumen

> **Nombres de sección (decisión del humano, 2026-11-06):** en la interfaz las secciones se llaman **Guarida** (antes Inicio), **Tesoros** (Biblioteca), **Aventuras** (Descubrir) y **Portales** (Fuentes). Este documento y el código conservan los nombres antiguos y las rutas internas (`/`, `/library`, `/discover`, `/sources`) por claridad; cuando un requisito diga «Biblioteca» o «Fuentes», se refiere a Tesoros o Portales.

### 1.1 Problema

Las apps de lectura que usaba el autor dejan de funcionar cuando los sitios cambian o la app deja de mantenerse, y los sitios están llenos de anuncios.

### 1.2 Solución

RyuuNest es solo el **núcleo**: lector, biblioteca, progreso y gestor de paquetes. Todo lo que sabe de un sitio concreto vive en **módulos** que el usuario instala desde repositorios cuya URL añade él mismo. El scraping corre en el dispositivo, sin servidor propio.

### 1.3 Objetivos de la v1

1. Buscar y leer capítulos con módulos instalados.
2. Organizar miles de series favoritas con carpetas y filtros.
3. Guardar el progreso y retomar la lectura en la página exacta.
4. Instalar módulos desde la URL de un repositorio, con verificación de integridad.
5. Funcionar en Android, Android TV y web (con extensión de navegador).

### 1.4 Fuera de la v1

Sincronización entre dispositivos (v2), descargas sin conexión (v2), anime, libros EPUB, cómics locales y noticias (v3 o después), contador de no leídos y filtro «Completado» (v2), iOS, publicación en tiendas y cualquier servidor propio. La hoja de ruta completa está en `IDEA.md`, sección 9.

### 1.5 Usuarios y contexto

- Autor y primer usuario: lector intensivo con miles de series.
- Comunidad pública con contribuciones: exige documentación del SDK, API estable y políticas claras (sección 15).
- Un usuario por instalación; sin cuentas ni backend.

### 1.6 Cambios respecto a `IDEA.md`

- Stack: **React Native (Expo)** en lugar de Capacitor; la web pasa a ser un **cliente separado** que comparte el núcleo.
- Los módulos se distribuyen como **paquetes `.zip`** con manifest y hash.
- Se añade la tabla `chapter_read` en la v1 para marcar capítulos leídos; el historial de la v2 se apoya en ella.
- Un capítulo puede tener varias **versiones de publicación** (por ejemplo, distintos grupos), porque el código de referencia (`logicTMO.py`) ya las maneja.
- El diseño pasa de propuesta a **fuente de verdad**: `docs/DESIGN.md` y `design/` (sección 11). Los wireframes ASCII solo se conservan para las pantallas que no tienen diseño.
- Se añade `progress.page_total`, necesario para la barra de progreso y el porcentaje del capítulo en curso que muestra el diseño.
- Se añade el tipo `manhwa` al contrato (D-13): el diseño filtra por Manga, Manhwa y Cómic.
- Nueva **Fase 6a** (sistema de diseño y galería de componentes) antes de las pantallas; el total sube a 49 puntos.

---

## 2. Criterios de aceptación de la v1

| ID | Criterio | Objetivo medible |
|---|---|---|
| AC-1 | Instalar sin módulos y completar el primer uso | El flujo guía hasta añadir un repo y activar un módulo |
| AC-2 | Instalar un paquete desde un repo | Un hash incorrecto o un manifest inválido se rechaza con mensaje claro |
| AC-3 | Buscar y leer un capítulo con un módulo real | Tras cerrar y reabrir la app, el lector vuelve a la página exacta |
| AC-4 | Filtros sobre biblioteca grande | Con 3 000 series sintéticas, filtrar o buscar responde en < 300 ms en el POCO F5 Pro y < 1 s en la MiBox 4 |
| AC-5 | Capacidad de módulos | Con 5 módulos sintéticos instalados, el arranque y la memoria se mantienen dentro de los objetivos RNF-1 y RNF-2 |
| AC-6 | Lector en el equipo más limitado | Un capítulo vertical de 60 imágenes se lee completo en la MiBox 4 sin cierres por memoria |
| AC-7 | Respaldo JSON | Exportar e importar reproduce biblioteca, carpetas, progreso y repos sin pérdidas |
| AC-8 | Instalación solo con confirmación | Ningún enlace profundo, importación de respaldo ni intent instala algo sin confirmación manual |
| AC-9 | TV | Todas las pantallas de la v1 se usan solo con el control remoto (D-pad), con anillo de foco visible (2 px `accent`, separación de 2 px) |
| AC-10 | Web | Con la extensión instalada, se lee un capítulo desde el navegador |
| AC-11 | Calidad | CI en verde: lint, tipos estrictos, pruebas del contrato y compilación del APK |
| AC-12 | Fidelidad al diseño | Cada pantalla de la v1 que tiene diseño se compara en el POCO F5 Pro con su `screen.png` usando la lista del apéndice B; no hay diferencias de color, tipografía, radio ni espaciado, y el resto se registra en `design/stitch/DIFFS.md` |
| AC-13 | Reglas del sistema de diseño | Una prueba automática verifica que `ui-tokens` coincide con `docs/DESIGN.md`, que los pares de color usados cumplen WCAG AA y que ningún relleno de acento lleva texto claro; el lint rechaza colores y medidas literales en `apps/*` |

---

## 3. Requisitos funcionales

### 3.1 Fuentes, repositorios y módulos

- **RF-1 (M)** La app se instala **sin módulos**. Mientras no haya ninguno, las pantallas muestran el estado vacío que lleva a "Añadir repositorio".
- **RF-2 (M)** Añadir un repositorio por URL HTTPS. La app descarga y valida `index.json` y lo guarda como `repo`.
- **RF-2b (S)** «Recomendados» (F44, P-179): Portales lista los repositorios del `recommended.json` del repo oficial (junto a su `index.json`; cada entrada `{ name, indexUrl, description, nsfw }`, las NSFW marcadas). Se descarga **solo al abrir Portales o al pulsar «Actualizar recomendados»**, nunca en segundo plano; sin red o con un archivo inválido muestra «sin conexión» sin bloquear la pantalla. «Añadir» abre «Añadir repositorio» con la URL rellena y exige confirmarlo (RF-2, RF-7): nada se instala solo.
- **RF-3 (M)** Listar los módulos de un repo con nombre, tipo, idioma, marca NSFW, runtime (declarativo o script) y permisos.
- **RF-4 (M)** Instalar un módulo con el flujo de la sección 7, con confirmación manual.
- **RF-5 (M)** Activar, desactivar y desinstalar módulos. Mostrar el último error de cada módulo.
- **RF-6 (M)** Actualizar un módulo manualmente. Si la actualización amplía permisos o cambia de declarativo a script, vuelve a pedir confirmación.
- **RF-7 (S)** "Protección de instalación": exigir el bloqueo del dispositivo (PIN o biometría) para añadir repos o instalar módulos script.
- **RF-8 (M)** Eliminar un repo no desinstala sus módulos, pero se avisa de que ya no recibirán actualizaciones.

### 3.2 Descubrir y buscar

- **RF-9 (M)** Pantalla Descubrir con selector de módulo (se recuerda el último) y filas `popular` y `latest` si el módulo las ofrece.
- **RF-10 (M)** Búsqueda por texto dentro del módulo seleccionado, con paginación.
- **RF-11 (M)** Errores de módulo mostrados con mensaje temático breve y detalle técnico desplegable (módulo, URL, código, selector).
- **RF-12 (C)** Búsqueda en todos los módulos a la vez (v2).

### 3.3 Pantalla de serie

- **RF-13 (M)** Mostrar portada, título, tipo, fuente, estado, descripción colapsable, géneros y títulos alternativos.
- **RF-14 (M)** Botón principal "Continuar cap. N" o "Empezar" según haya progreso.
- **RF-15 (M)** Lista de capítulos con marca de leído, capítulo en curso, orden ascendente o descendente y salto al último leído. Tres estados visuales (sin leer, en curso con porcentaje, completado) según `docs/DESIGN.md`; el porcentaje sale de `page_index / page_total`.
- **RF-16 (M)** Si un capítulo tiene varias versiones de publicación, elegir una; recordar la preferida por serie.
- **RF-17 (M)** Favorito con un toque; elegir carpeta desde el menú o al mantener pulsado.

### 3.4 Lector

- **RF-18 (M)** Dos modos: **vertical continuo** y **paginado**. Predeterminado por tipo: manhua y manhwa vertical, manga paginado de derecha a izquierda, cómic paginado de izquierda a derecha. El modo se recuerda **por serie**.
- **RF-19 (M)** Zonas táctiles izquierda, centro y derecha; el centro muestra u oculta los controles; las laterales se invierten en derecha a izquierda.
- **RF-20 (M)** Guardar el progreso al cambiar de página (con retraso corto) y al salir, junto con el total de páginas del capítulo. Reabrir lleva a la página exacta.
- **RF-21 (M)** Al final del capítulo, tarjeta "Siguiente capítulo" y precarga de sus primeras imágenes.
- **RF-22 (M)** Controles mínimos: cerrar, título, selector de capítulo, modo de lectura. Nada decorativo sobre el contenido: barras superior e inferior con fondo `elevated` al 95 % y borde `border`, sin marca, sombras ni mascota.
- **RF-23 (M)** Zoom con pellizco, pantalla encendida mientras se lee y reintento por imagen con detalle técnico del error.
- **RF-24 (M)** Las imágenes se piden con las cabeceras que indique el módulo (`Referer`, `User-Agent`), porque muchos sitios bloquean enlaces directos.
- **RF-25 (M)** En TV: arriba y abajo desplazan o cambian de página, izquierda y derecha cambian de página, OK muestra u oculta los controles, Atrás sale.

### 3.5 Biblioteca, carpetas y filtros

- **RF-26 (M)** Biblioteca única de favoritos con búsqueda por nombre siempre visible y chips: Todo · Leyendo · Carpetas (confirmado por la captura de Biblioteca; «Completado» queda para la v2).
- **RF-27 (M)** Filtros por tipo, fuente, carpeta y NSFW/SFW. Hoja de filtros con tipo, fuente y «Solo NSFW» (F57; el interruptor global ya no oculta, #221: P-221); chips para la carpeta.
- **RF-28 (M)** Ordenar por nombre, último leído y fecha de adición.
- **RF-29 (M)** Crear, renombrar, reordenar y borrar carpetas. Un favorito pertenece a una carpeta o a ninguna (decisión D-12). **Carpetas por defecto (F52, P-161):** «Favoritos» es una carpeta real del sistema (no se borra ni se renombra); «Gemas» no es pertenencia, es la vista de todas las series.
- **RF-30 (M)** Quitar un favorito no borra su progreso.

### 3.6 Progreso

- **RF-31 (M)** Un registro de progreso por serie: capítulo, versión de publicación y página.
- **RF-32 (M)** Marcar capítulos leídos (tabla `chapter_read`), manualmente o al terminar el capítulo. A mano, con un ojo por capítulo en la ficha y en la lista de capítulos del lector (salvo en el abierto): abierto marca como visto, tachado lo quita (#208). Desmarcar deja el capítulo «Sin leer»: si el progreso de la serie estaba en él, se borra. Importar un respaldo antiguo en modo «combinar» puede devolver la marca.
- **RF-33 (M)** Inicio muestra "Continuar" con la lectura más reciente y una fila de recientes. Las dos secciones se muestran siempre, haya o no carpetas o historial; sin datos, cada una enseña «el dragón sin tesoros» y «Esperando tu primera gema» (#211). Ambas salen del historial de lectura, en móvil y web; las obras NSFW salen con la portada difuminada si el ajuste está apagado (RF-36).

### 3.7 NSFW

- **RF-34 (M)** Interruptor global "Mostrar contenido NSFW", **apagado por defecto**.
- **RF-35 (M)** *(reemplaza la versión anterior, P-221)* Con el interruptor apagado, las obras NSFW **sí aparecen** en Inicio, Tesoros y Aventuras, siempre con la portada difuminada (RF-36); tocarlas abre la ficha, que conserva la portada difuminada. Encendido, se ven nítidas. Un módulo NSFW sigue sin aparecer en el selector.
- **RF-36 (M)** *(P-221)* Las portadas NSFW se difuminan con `blurRadius` (token `nsfwCoverBlurRadius`) **solo con el interruptor apagado**, en móvil y web. La vista de apps recientes del sistema queda fuera (requiere cambio nativo).

### 3.8 Respaldo y ajustes

- **RF-37 (M)** Exportar un respaldo JSON (sección 8.3) a un archivo y compartirlo.
- **RF-38 (M)** Importar un respaldo: validar el esquema, fusionar por `updated_at` o reemplazar. Los módulos y repos del respaldo **no se instalan solos**; se muestran en una lista para confirmar uno por uno.
- **RF-39 (M)** Ajustes: idioma de la interfaz, NSFW, protección de instalación, modo de lectura predeterminado, gestión de caché.
- **RF-40 (M)** Interfaz en español; las cadenas viven en un archivo de traducciones desde el inicio para añadir inglés después.

### 3.9 Requisitos que nacen del diseño

- **RF-41 (S)** Barra de progreso de 3 px en el borde inferior de la portada de una serie con capítulo en curso, rellena con `progress`. Porcentaje = `page_index / page_total` del progreso guardado.
- **RF-42 (C)** Contador de no leídos y filtro «Completado» (v2): requieren conocer el total de capítulos y refrescarlo en segundo plano. El diseño los muestra y la v1 los omite (`docs/DESIGN_RULES.md` §4).
- **RF-43 (M)** Ningún estado (completado, en curso, fallido, bloqueado) depende solo del color: lleva icono SVG y texto.
- **RF-44 (M)** Las pantallas de la v1 se construyen siguiendo las secciones 11.1 a 11.4. Lo que un diseño muestre fuera del alcance de la v1 (descargas, sincronización, noticias, anime, cuentas, estadísticas, notificaciones) **se omite**; no se deja como botón muerto. Lista de referencia: `docs/DESIGN_RULES.md` §4.

---

## 4. Requisitos no funcionales

| ID | Requisito | Objetivo (a validar) |
|---|---|---|
| RNF-1 | Arranque en frío hasta pantalla útil | < 3 s en POCO F5 Pro; < 8 s en MiBox 4 |
| RNF-2 | Memoria del proceso | Sin cierres por memoria en la MiBox 4 (2 GB) leyendo 60 imágenes seguidas; presupuesto medido y registrado en la Fase 0 |
| RNF-3 | Fluidez | Desplazamiento de listas sin pérdidas visibles de cuadros en el teléfono; en TV, navegación con foco sin retrasos perceptibles |
| RNF-4 | Almacenamiento | Caché de imágenes con tope configurable (por defecto menor en TV) y botón para vaciarla |
| RNF-5 | Privacidad | Sin telemetría, sin cuentas, sin servicios de terceros; los datos solo salen del dispositivo por exportación manual. Fuentes e iconos van empaquetados: nunca se cargan desde un CDN (tampoco en la web). Peticiones de red permitidas: los repositorios y módulos que el usuario añade o instala y, como **única excepción** de primera parte, `recommended.json` del repo oficial (RF-2b), solo al abrir Portales o a petición del usuario y nunca en segundo plano. **Segunda excepción (#207, decisión del humano 2026-11-30):** solo en Android móvil, `GET https://api.github.com/repos/davidluciol/RyuuNest/releases/latest` para saber si hay una APK nueva: al abrir la app como mucho una vez al día (interruptor en Ajustes, encendido por defecto) o al pulsar «Buscar». No envía datos de la app ni del usuario (GitHub ve la IP, como en cualquier petición). Avisa con un toast una vez por versión; «Ver» abre la página del release y **nada se descarga ni se instala solo**. Requiere publicar el release con tag `vX.Y.Z`. El aviso de módulos con actualización usa solo lo guardado en el último sync, sin red. **Tercera excepción: actualizaciones OTA (decisión del humano 2026-11-30; excepción expresa a «sin telemetría» y «sin servicios de terceros»).** En la APK, `expo-updates` consulta Expo (`u.expo.dev`) en cada arranque, descarga sola la actualización de JavaScript si la hay y la aplica en el siguiente arranque. Cada petición lleva: `EAS-Client-ID` (identificador aleatorio por instalación, no derivado del hardware ni de una cuenta), plataforma, versión de ejecución, versiones del protocolo, canal, IDs de la actualización en uso, de la incluida en la APK y de hasta cinco que fallaron, y una vez el texto (hasta 1024 caracteres) del último error que impidió arrancar. Expo guarda ese identificador y la IP, y los usa para contar instalaciones y fallos. La app no añade nombre, correo ni datos de lectura. No ocurre en web ni en Expo Go. Fuente: <https://docs.expo.dev/eas-update/store-privacy-declarations/> |
| RNF-6 | Seguridad | Modelo de la sección 7; nada se instala sin confirmación |
| RNF-7 | Accesibilidad | Contraste WCAG AA; áreas táctiles de al menos 48 × 48 dp (con `hitSlop` cuando el elemento visible es menor, como los chips de 36 px o las insignias de 24 px); etiquetas accesibles en botones con icono; estados nunca solo por color; `prefers-reduced-motion` |
| RNF-8 | Resiliencia | Un módulo roto, lento o bloqueado no tumba la app: tiempo límite, errores contenidos y reintento manual |
| RNF-9 | Compatibilidad | Ver sección 14 |
| RNF-10 | Mantenibilidad | TypeScript en modo estricto, núcleo sin dependencias de plataforma y cobertura del contrato con pruebas |
| RNF-11 | Internacionalización | Todas las cadenas externalizadas; fechas y números con formato local |
| RNF-12 | Coherencia visual | Todo valor visual sale de `ui-tokens` (derivado de `docs/DESIGN.md`). Cero sombras difusas y cero `backdrop-filter`: la profundidad se logra con escalones de superficie, lo que además protege el rendimiento en la MiBox 4 |

---

## 5. Arquitectura

### 5.1 Estructura del monorepo

```text
ryuunest/
  packages/core         TS puro: contrato, runtimes, instalador, biblioteca, lector (estado)
  packages/module-sdk   tipos públicos, validador de manifest, CLI y plantilla de módulos
  packages/ui-tokens    tokens derivados de docs/DESIGN.md (colores, tipografía, espaciado, radios)
  packages/extension-protocol  mensajes web ↔ extensión (tipos, validación estricta y base64; SPEC §10)
  apps/mobile           React Native (Expo) para móvil y variante TV
  apps/web              React + Vite + puente a la extensión
  apps/extension        extensión de navegador (realiza las peticiones de la web)
  docs/                 decisiones (ADR), guía de módulos, CONTRIBUTING
  assets/placeholder/   marcadores temporales (ver sección 12)
  docs/DESIGN.md             sistema de diseño Dragon Night: tokens y componentes
  docs/DESIGN_RULES.md       reglas contra el diseño genérico (se leen antes de tocar una pantalla)
  design/stitch/        pantallas exportadas (<pantalla>/screen.png y code.html) y DIFFS.md
  design/themes/        docs/DESIGN.md de otros temas (referencia futura, no se implementan)
  AGENTS.md             reglas para quien trabaje en el repo (humano o agente)
  docs/MEMORY.md             decisiones, elecciones e hitos; se actualiza en cada sesión
```

### 5.2 Diagrama lógico

```text
┌──────────── UI (mobile / TV / web) ────────────┐
│  Inicio · Biblioteca · Descubrir · Fuentes · Lector │
└───────────────────┬─────────────────────────────┘
                    │ casos de uso
┌───────────────────▼─────────────────────────────┐
│ core                                             │
│  Library · Progress · Reader state · Backup      │
│  PackageInstaller · ModuleRegistry · ModuleHost  │
│        ├─ DeclarativeRuntime                     │
│        └─ ScriptRuntime (interfaz ModuleRuntime) │
└───────┬───────────┬───────────┬───────────┬──────┘
   Storage      Http         Archive      Clock      ← puertos (adaptadores por plataforma)
 SQLite/IDB   nativo/ext.     unzip        reloj
```

### 5.3 Puertos

| Puerto | Móvil y TV | Web |
|---|---|---|
| `Storage` | SQLite | IndexedDB |
| `Http` | Cliente nativo (sin CORS) | Mensajes a la extensión |
| `Archive` | Descompresión `.zip` en JS | Igual |
| `SecureLock` (opcional) | Autenticación del dispositivo | No disponible |

### 5.4 Decisiones de arquitectura

| ID | Decisión | Alternativas descartadas |
|---|---|---|
| D-1 | Monorepo con núcleo TS puro | Todo dentro de la app móvil |
| D-2 | React Native (Expo) con variante TV | Capacitor; Flutter |
| D-3 | Cliente web separado | React Native Web |
| D-4 | Módulos en dos niveles (declarativo y script) | Solo scripts; solo declarativos |
| D-5 | Script con confianza total en la v1, tras interfaz `ModuleRuntime` | Motor aislado desde el inicio (se deja como mejora futura) |
| D-6 | Paquete `.zip` con manifest y hash | Archivo único; paquetes npm |
| D-7 | SQLite en móvil e IndexedDB en web | Almacén de documentos |
| D-8 | Sin servidor ni cuentas | Backend gestionado |
| D-9 | Android 9 como mínimo (para cubrir la MiBox 4), pruebas principales en Android 12 a 15 | Mínimo Android 12 (dejaría fuera la TV) |
| D-10 | Respaldo JSON en la v1; sincronización en la v2 | Sincronización desde la v1 |
| D-11 | Licencia GPL-3.0 | MIT; Apache-2.0 |
| D-12 | Un favorito pertenece a **una** carpeta o a ninguna. «Gemas» es una vista de todo, no una carpeta (F52, P-161) | Varias carpetas por favorito (se reevalúa si hace falta) |
| D-13 | Tipos de obra: manga, manhua, manhwa y cómic | Quitar manhua porque el diseño no lo muestra (pregunta abierta 8) |

---

## 6. Contrato de módulo (API v1)

### 6.1 Manifest

```ts
export type MediaKind = "manga" | "manhua" | "manhwa" | "comic";  // manhwa añadido por el diseño (D-13)

export interface ModuleManifest {
  id: string;                    // [a-z0-9-], único dentro del repo
  name: string;
  version: string;               // semver del módulo
  apiVersion: 1;                 // versión del contrato que implementa
  runtime: "declarative" | "script";
  kinds: MediaKind[];
  lang: string;                  // BCP 47: "es", "en"
  nsfw: boolean;                 // el módulo completo es NSFW
  baseUrl: string;
  capabilities: Array<"popular" | "latest" | "search" | "details" | "pages" | "home" | "list" | "filters">;
  permissions: { domains: string[] };   // dominios a los que puede llamar
  entry: string;                 // archivo de entrada dentro del paquete
  network?: { minDelayMs?: number };   // G6: pausa entre peticiones al mismo dominio, entero 250–5000 ms (sin ella, la del host)
  minAppVersion?: string;
  author?: string;
  homepage?: string;
  license?: string;
}
```

**Sobre `capabilities` (P-82).** `search`, `details` y `pages` son obligatorios siempre en la `ModuleApi` (§6.3); declararlas en `capabilities` es informativo y se admite, porque así publican módulos ya existentes (el `zonatmo` del repo externo). Las que cambian de verdad lo que ofrece la API son `popular` y `latest` (§6.3) y, desde T43, `home`, `list` y `filters` (contrato dinámico; los declaran `m440` 0.2.0 y `zonatmo` 0.3.0). Cualquier valor fuera de estos ocho se rechaza.

### 6.2 Tipos de datos

```ts
export interface Page<T> { items: T[]; hasNext: boolean }

export interface ImageRef { url: string; headers?: Record<string, string> }

export interface SeriesSummary {
  id: string;            // estable y relativo al sitio (p. ej. una ruta), no una URL absoluta
  title: string;
  cover?: ImageRef;
  kind?: MediaKind;
  nsfw?: boolean;
  badges?: string[];     // etiquetas cortas ("Seinen", "★ 8.1")
  hint?: string;         // texto secundario ("hace 2 h · Grupo X")
  pending?: boolean;     // Carga perezosa (T45): tarjeta incompleta, solo `id`; ver §6.3
}

export interface Release { id: string; group?: string; publishedAt?: string /* ISO */ }

export interface Chapter {
  id: string;
  title: string;
  number?: number;
  releases: Release[];   // al menos una
}

export interface SeriesDetails extends SeriesSummary {
  description?: string;
  genres: string[];
  status: "ongoing" | "completed" | "hiatus" | "cancelled" | "unknown";
  altTitles: string[];
  extra: Record<string, string>;
  chapters: Chapter[];   // más nuevo primero por defecto
}

export interface ChapterPages { title?: string; images: ImageRef[] }
```
**Por qué `id` relativo:** los sitios cambian de dominio. Si el identificador fuera una URL absoluta, cada cambio rompería favoritos y progreso. La clave de una serie en la app es `(moduleId, series.id)`.

**Reglas del modelo (ADR-0003).** Los ids (`SeriesSummary.id`, `Chapter.id`, `Release.id`) son cadenas **opacas**: pueden llevar `/`, `?` y `=`, y la app se los devuelve al módulo sin modificarlos. `Release.publishedAt` es ISO 8601 cuando el módulo lo informa. La app **ignora los campos desconocidos** de lo que devuelve un módulo, del manifest, del índice y de `index.json`: añadir un campo opcional no rompe a nadie. En runtime la app valida la forma mínima (campos obligatorios y tipos básicos) y un módulo que devuelve otra cosa recibe `PARSE`.

### 6.3 Interfaz

```ts
export interface ModuleApi {
  popular?(page: number): Promise<Page<SeriesSummary>>;
  latest?(page: number): Promise<Page<SeriesSummary>>;
  search(query: string, page: number, filters?: SearchFilterValues): Promise<Page<SeriesSummary>>;
  details(seriesId: string): Promise<SeriesDetails>;
  pages(chapterId: string, releaseId: string): Promise<ChapterPages>;
  // Contrato dinámico (T43, opcional y aditivo):
  home?(): Promise<{ sections: HomeSection[] }>; // HomeSection = Page<SeriesSummary> + { id, title, kind? }
  list?(sectionId: string, page: number): Promise<Page<SeriesSummary>>;
  filters?(): Promise<SearchFilter[]>; // { id, label, type: "text"|"select"|"multi"|"tags", options? }
  // Carga perezosa (T45, opcional y aditivo):
  summaries?(ids: string[]): Promise<SeriesSummary[]>; // completa tarjetas `pending` en lote
}
type SearchFilterValues = Record<string, string | string[]>; // { [filterId]: valor }
```
`page` empieza en **1**. `hasNext` puede ser una **estimación** válida: la app no debe asumir que `hasNext: true` garantiza una página siguiente no vacía. `search(query, page)` sigue siendo válida; el tercer parámetro `filters` es opcional (T43).

**Contrato dinámico (T43).** `home()`, `list(sectionId, page)` y `filters()` dejan que cada módulo describa las secciones y el buscador de **su** sitio (formato del repo `RyuuNest-Models`, `AGENTS.md` §7). El núcleo los pasa y valida su forma mínima (`guardApi`: secciones con `id` y `title`; filtros con `id`, `label` y `type` de texto; un `type` o un `kind` nuevos no rompen nada). Llegan con la app **0.2.0**: un módulo que los declare debería declarar `"minAppVersion": "0.2.0"` (una app anterior rechaza su manifest). **La app aún no los usa en ninguna pantalla:** eso es otra tarea (UI).

**Carga perezosa de tarjetas (T45, vigente desde la app 1.2.0; Hitomi 0.3.0).** Hay sitios donde el listado solo da ids y cada tarjeta cuesta una petición (Hitomi: 24 por página, unas 77 en la primera carga de Aventuras). Contrato aditivo, sin capability nueva (se detecta por la función):
- Una lista (`popular`, `latest`, `search`, `home`, `list`) puede devolver tarjetas **incompletas**: `{ id, title: id, pending: true }` (`title` es el id como texto provisional, para que una app que ignora `pending` siga funcionando).
- `summaries(ids)` recibe ids de tarjetas `pending` y devuelve las tarjetas completas que pudo (mismo `id`); las que falten o fallen se omiten y no rompen el lote. El módulo decide cuántas peticiones hace y las cachea.
- La app muestra un **esqueleto** de la altura de la tarjeta (sin saltos de diseño), pide `summaries` en lotes de 6 **solo de las tarjetas montadas** (las visibles más el margen de la lista virtualizada; las que salen antes de pedirse se cancelan), con un lote en vuelo como máximo, y guarda lo recibido en memoria por `(moduleId, id)`. Una tarjeta fallida queda como esqueleto con «Reintentar» al tocarla; tocar una `pending` abre la ficha igualmente.
- NSFW: mientras una tarjeta está `pending` se trata como NSFW si el manifest lo declara (portada difuminada con el interruptor apagado, RF-36).
- Un módulo que la use declara `minAppVersion` de la app que la trae (app **1.2.0**, minor).
- Si `summaries` no existe y llega una tarjeta `pending`, la app la deja como esqueleto sin reintentos.

### 6.4 Errores

```ts
export type ModuleErrorCode =
  | "NETWORK" | "TIMEOUT" | "BLOCKED" | "RATE_LIMITED"
  | "NOT_FOUND" | "PARSE" | "UNSUPPORTED" | "INTERNAL";

export class ModuleError extends Error {
  code: ModuleErrorCode;
  details?: { url?: string; status?: number; selector?: string };
}
```
`BLOCKED` identifica protecciones anti-bot. Se informa al usuario. **Verificación con navegador visible (F100, decisión del humano 2026-11-21; reemplaza «no se intenta resolver», P-8):** si el error trae una URL de los dominios del módulo (`permissions.domains`, solo https), «Reintentar» ofrece abrir esa página en un navegador visible dentro de la app, **solo por acción del usuario y tras una confirmación explícita**. El módulo **no** puede abrirlo (no está en `Host`) ni declara nada nuevo en el manifest. El navegador no expone puente JS, no inyecta scripts, no abre ventanas y no navega fuera de esos dominios; al superarse el reto se guardan solo `cf_clearance` y el User-Agent del navegador, por host exacto y con caducidad, en el almacén seguro del dispositivo (`expo-secure-store`); **nunca** en respaldos ni en diagnóstico. Desde entonces `host.fetch` envía esa cookie y ese User-Agent a ese host (solo https) hasta que caduque. Sirve para el reto de página de Cloudflare, no para retos propios de un sitio. Sin el módulo nativo de cookies (Expo Go), o si el sitio no emite `cf_clearance`, «Listo» guarda solo el User-Agent y la cookie queda en el almacén de cookies del sistema.

**Navegador oculto (F100 parte 3, decisión del humano 2026-11-30, #209).** Hay sitios que dejan pasar al navegador pero siguen rechazando al cliente HTTP de la app. En un host cuya verificación el usuario **terminó en esta sesión** (la hoja lo avisa antes), si un GET recibe el reto de Cloudflare (403/503 reconocido como reto), la app lo repite con `fetch()` dentro de un WebView oculto abierto en ese mismo origen. Límites: solo GET, https y texto; mismo origen (una respuesta que acabe en otro se descarta); cabeceras de una lista blanca; cuerpo y tiempo acotados; solo se inyectan scripts propios; sin ventanas nuevas y sin salir del host. El permiso vive en memoria y **se retira al cerrar la app**; el módulo no puede pedirlo ni usar el WebView directamente. No resuelve comprobaciones interactivas: esas siguen en el navegador visible.

Un módulo script no puede importar `ModuleError` (solo recibe `host`), así que lanza un `Error` con `name === "ModuleError"`, un `code` del contrato y, opcional, `details`; el runtime lo convierte en un `ModuleError` real. Cualquier otro error del módulo llega como `INTERNAL`.

### 6.5 API del host para módulos script

```ts
export interface Host {
  fetch(url: string, init?: HostRequestInit): Promise<HostResponse>;  // permisos de dominio, tiempo límite y límite de concurrencia
  html(text: string): HtmlDocument;     // API de selectores CSS tipo jQuery
  log(level: "debug" | "info" | "warn" | "error", message: string, data?: unknown): void;
  settings: { get(key: string): string | undefined; set(key: string, value: string): void };
}

// Un módulo script exporta una fábrica:
export default function create(host: Host): ModuleApi;
```
El host aplica por defecto un tiempo límite por petición, un máximo de peticiones simultáneas por módulo y una pausa mínima entre peticiones al mismo dominio.

`HostResponse` trae `status`, `headers`, `text()`, `bytes()` (cuerpo sin decodificar; aditivo, lo pide hitomi.la) y `url`: la URL final tras seguir las redirecciones (la pedida si no hubo ninguna). El puerto `Http` la informa de forma opcional; el host rellena la pedida cuando falta.

**Semántica del host (ADR-0003).** `host.fetch` sigue redirecciones. Solo el cuerpo de texto es parte del contrato (`text()`); el manejo de `Cookie` y `set-cookie` y los temporizadores **no se garantizan** (dependen de la plataforma; la única excepción es la verificación de §6.4, que añade el host). `host.settings` mantiene su firma **sin garantía de persistencia**; `host.log` también. Los valores del host (tiempo límite, simultáneas, pausa) no son contrato: ningún módulo debe depender de ellos. Todos los tipos de esta sección son definitivos (se retiró la marca «provisional» de T08).

**Formato de un módulo `script` (ADR-0003, D1).** Un módulo ES cuyo `entry` exporta por defecto `create(host)`. Puede importar solo **rutas relativas dentro de su propio paquete**; no admite `import()` dinámico ni paquetes, y el entorno es ECMAScript estándar (sin `setTimeout`, `URL`, `TextDecoder`, `fetch` ni otros globales de plataforma). El cargador de la app recibe el paquete completo (ruta → texto) y la ruta de entrada, y resuelve esos imports (`createFunctionScriptLoader`, T40). Formas admitidas: `import { a, b as c } from`, `import d from`, `import d, { a } from`, `import * as n from`, `import "./x.js"`, `export const|let|var|function|async function|class`, `export default …` y `export { a as b }`. **No** se admiten `export … from`, `export *`, `import()` ni imports que no empiecen por `.`; un ciclo de imports o un archivo que falte dan `UNSUPPORTED`. `ryuunest-module test` carga el paquete con este mismo cargador. «script» deja de ser experimental (decisión del humano, T40): `zonatmo` se ejecutó en el dispositivo (2026-11-06) y los tres módulos publicados cargan con el cargador de la app **en Node** (2026-11-14); el 2026-11-14 `m440` (0.1.0) y `yupmanga` (0.1.1) se ejecutaron en el S25 Ultra (listas, ficha y lector con imágenes).

### 6.6 Módulos declarativos

Un módulo declarativo describe con selectores CSS dónde está cada dato; el núcleo implementa la API. Ejemplo reducido:
```json
{
  "search": {
    "url": "{baseUrl}/library?title={query}&pg={page}",
    "list": "div.element",
    "fields": {
      "id":    { "selector": "a", "attr": "href", "transform": ["path"] },
      "title": { "selector": "h4.text-truncate", "transform": ["trim"] },
      "cover": { "selector": "style", "regex": "url\\(['\"](.*?)['\"]\\)" }
    },
    "hasNext": { "selector": "a[rel=next]", "exists": true }
  }
}
```
Transformaciones: `trim`, `path`, `absoluteUrl`, `regex`, `number`, `join`, `replace`, `date` y `map`. Cuando un sitio necesita más que esto (JSON, redirecciones, lógica condicional), se escribe como módulo script. **El formato normativo es `docs/declarative-format.md`** (T39); `ryuunest-module validate` lo comprueba y `ryuunest-module test` ejecuta el arnés también con módulos declarativos.

**Decisiones del ADR-0003 y de T39 sobre el formato.** (D2) `pages.imageHeaders` es un mapa de cabeceras con las variables `{baseUrl}`, `{chapterId}` y `{releaseId}`, y rellena `ImageRef.headers`. Una serie sin capítulos devuelve `chapters: []` (no `PARSE`). L3–L6 entran en T39: `details.extra`, `date` (fecha con formato → ISO 8601), el modificador `{variable:raw}` (sin codificar) y `map`. Todo eso llega con la app 0.2.0: un módulo que lo use declara `"minAppVersion": "0.2.0"`. El alcance del declarativo es HTML + CSS por GET: lo demás es `script`.

### 6.7 Índice de repositorio

```json
{
  "format": "ryuunest-repo", "version": 1, "name": "Mi repo", "updatedAt": "2026-10-05T00:00:00Z",
  "modules": [{
    "id": "ejemplo", "name": "Ejemplo", "version": "1.0.0", "apiVersion": 1,
    "runtime": "declarative", "kinds": ["manga"], "lang": "es", "nsfw": false,
    "permissions": { "domains": ["ejemplo.com"] },
    "package": "packages/ejemplo-1.0.0.zip", "sha256": "…", "size": 12345
  }]
}
```
Contenido de un paquete: `manifest.json`, el archivo de entrada y, opcionalmente, un icono y `LICENSE`.

---

## 7. Instalación de paquetes y seguridad

### 7.1 Flujo de instalación

1. El usuario añade un repo (URL HTTPS) y la app descarga `index.json`.
2. El usuario elige un módulo y ve la **pantalla de confirmación**: nombre, autor, repo de origen, runtime, permisos y hash.
3. Si el runtime es `script`, la confirmación es **reforzada** (aviso de que ejecuta código y botón de mantener pulsado).
4. Si está activa la protección de instalación (RF-7), se pide el bloqueo del dispositivo.
5. Descarga del `.zip` con límite de tamaño y verificación de **SHA-256** contra el índice.
6. Descompresión segura: sin rutas fuera del directorio del módulo, límites de tamaño total y de número de archivos.
7. Validación del manifest contra el esquema y comprobación de `apiVersion` y `minAppVersion`.
8. Guardado y registro del módulo. Si falla cualquier paso, no queda nada a medias.

**Límites propuestos:** paquete ≤ 2 MB, contenido descomprimido ≤ 5 MB, ≤ 50 archivos.

### 7.2 Modelo de amenazas

| Amenaza | Mitigación en la v1 |
|---|---|
| Repo malicioso | Solo repos que el usuario añade; confirmación con permisos visibles; módulos script con confirmación reforzada |
| Paquete alterado en tránsito o en el servidor | HTTPS obligatorio y hash SHA-256 verificado |
| Módulo script que abusa del acceso | Sin aislamiento real en la v1 (D-5): los permisos por dominio se hacen cumplir en `host.fetch`, pero un script hostil podría saltárselos. La defensa real es la confianza en el repo. |
| Enlace profundo o intent que instala sin permiso | Los enlaces como `ryuunest://add-repo?url=…` solo abren la pantalla de confirmación; nunca instalan |
| Respaldo JSON malicioso | Validación estricta del esquema y límites de tamaño; los módulos y repos no se instalan solos (RF-38) |
| Zip malicioso (zip-slip, bomba de compresión) | Validación de rutas, límites de tamaño y de archivos |
| Abuso de la extensión por otra página web | La extensión responde solo al origen de la app y solo a dominios autorizados por el usuario (sección 10) |
| Fuga de datos | Sin telemetría; la app no guarda credenciales en la v1 |

### 7.3 Mejoras previstas

Repos firmados con una clave ed25519 y confianza en el primer uso, y un motor JS aislado para scripts. La interfaz `ModuleRuntime` existe para poder cambiar el motor sin tocar el resto.

---

## 8. Datos

### 8.1 Esquema local (SQLite, borrador)

```sql
CREATE TABLE repo (
  id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, name TEXT, added_at INTEGER NOT NULL
);

CREATE TABLE module (
  id TEXT PRIMARY KEY, version TEXT NOT NULL, repo_id TEXT REFERENCES repo(id),
  runtime TEXT NOT NULL, kinds TEXT NOT NULL, lang TEXT, nsfw INTEGER NOT NULL DEFAULT 0,
  enabled INTEGER NOT NULL DEFAULT 1, installed_at INTEGER NOT NULL, last_error TEXT
);

CREATE TABLE series (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL,
  title TEXT NOT NULL, title_norm TEXT NOT NULL,      -- minúsculas y sin acentos
  cover_url TEXT, kind TEXT, nsfw INTEGER NOT NULL DEFAULT 0,
  status TEXT, updated_at INTEGER NOT NULL,
  PRIMARY KEY (module_id, series_id)
);

CREATE TABLE folder (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE favorite (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL,
  folder_id INTEGER REFERENCES folder(id) ON DELETE SET NULL,
  added_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
  PRIMARY KEY (module_id, series_id)
);

CREATE TABLE progress (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL,
  chapter_id TEXT NOT NULL, release_id TEXT, chapter_title TEXT,
  page_index INTEGER NOT NULL DEFAULT 0,
  page_total INTEGER,                     -- páginas del capítulo (porcentaje y barra de progreso)
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (module_id, series_id)
);

CREATE TABLE chapter_read (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL, chapter_id TEXT NOT NULL,
  read_at INTEGER NOT NULL,
  PRIMARY KEY (module_id, series_id, chapter_id)
);

CREATE TABLE series_pref (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL,
  reader_mode TEXT, preferred_group TEXT, updated_at INTEGER NOT NULL,
  PRIMARY KEY (module_id, series_id)
);

CREATE TABLE setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- F52 (migración 3): `folder.system` ('favorites' = carpeta por defecto «Favoritos», no se borra ni
-- se renombra; índice único parcial). F53 (migración 4): etiquetas de series y de carpetas
-- inteligentes; una carpeta muestra lo puesto a mano (favorite.folder_id) más las series que
-- tengan alguna de sus etiquetas.
ALTER TABLE folder ADD COLUMN system TEXT;
CREATE TABLE series_tag (
  module_id TEXT NOT NULL, series_id TEXT NOT NULL, tag TEXT NOT NULL, tag_norm TEXT NOT NULL,
  PRIMARY KEY (module_id, series_id, tag_norm),
  FOREIGN KEY (module_id, series_id) REFERENCES series(module_id, series_id) ON DELETE CASCADE
);
CREATE TABLE folder_tag (
  folder_id INTEGER NOT NULL REFERENCES folder(id) ON DELETE CASCADE,
  tag TEXT NOT NULL, tag_norm TEXT NOT NULL, PRIMARY KEY (folder_id, tag_norm)
);

CREATE INDEX idx_series_title   ON series(title_norm);
CREATE INDEX idx_favorite_folder ON favorite(folder_id);
CREATE INDEX idx_progress_recent ON progress(updated_at DESC);
```
- Todas las filas de usuario llevan `updated_at` (milisegundos) para la fusión del respaldo y la sincronización de la v2.
- Los borrados necesitarán marcas de eliminación (tombstones) cuando llegue la sincronización; la v1 no las requiere, pero el esquema no lo impide.
- La búsqueda por nombre usa `title_norm` con `LIKE`; con miles de filas es suficiente. Un índice de texto completo queda como mejora si las mediciones lo piden.
- En IndexedDB (web) se replica la misma estructura lógica detrás del puerto `Storage`.

### 8.2 Rendimiento con miles de series

Listas virtualizadas, paginación por cursor, consultas con índices, portadas con caché limitada y miniaturas reducidas. Las pruebas de carga usan 3 000 series sintéticas (AC-4).

### 8.3 Formato del respaldo JSON

```json
{
  "format": "ryuunest-backup", "version": 3, "createdAt": 1790000000000,
  "repos":     [{ "url": "…", "name": "…" }],
  "modules":   [{ "id": "…", "version": "…", "repoUrl": "…" }],
  "folders":   [{ "id": 1, "name": "…", "sort": 0, "updatedAt": 0, "tags": ["…"] }],
  "series":    [{ "moduleId": "…", "seriesId": "…", "title": "…", "coverUrl": "…", "coverHeaders": { "Referer": "…" }, "kind": "…", "nsfw": false, "updatedAt": 0, "tags": ["…"] }],
  "favorites": [{ "moduleId": "…", "seriesId": "…", "folderId": 1, "addedAt": 0, "updatedAt": 0 }],
  "progress":  [{ "moduleId": "…", "seriesId": "…", "chapterId": "…", "releaseId": "…", "pageIndex": 0, "pageTotal": 0, "updatedAt": 0 }],
  "read":      [{ "moduleId": "…", "seriesId": "…", "chapterId": "…", "readAt": 0 }],
  "prefs":     [{ "moduleId": "…", "seriesId": "…", "readerMode": "…", "preferredGroup": "…", "updatedAt": 0 }],
  "settings":  { "nsfwVisible": false, "language": "es" }
}
```
**Versión 2 (F53, P-162):** añade `tags` en `series` y `folders`; la versión 1 (sin ellas) sigue importándose y no toca las etiquetas locales. Al fusionar, las etiquetas de una serie del respaldo reemplazan a las locales solo si es más nueva, y las de carpetas con el mismo nombre se unen. **Versión 3 (F47, decisión del humano 2026-11-17):** añade `coverHeaders` en `series` (las cabeceras que exige la portada, p. ej. `Referer` o `Cookie` de M440/YupManga); las versiones 1 y 2 siguen importándose y, al actualizar una serie, se conservan las cabeceras locales. **Las cabeceras pueden incluir cookies de sesión de un sitio: el archivo de respaldo debe tratarse como privado.** El respaldo no contiene contraseñas ni claves de la app. La importación valida el esquema y el tamaño, y trata los repos y módulos como sugerencias (RF-38).

---

## 9. Lector: estrategia de memoria

- **Paginado:** se decodifica la página actual y se precargan solo las siguientes (ventana pequeña); las anteriores se liberan.
- **Vertical:** lista virtualizada; solo las imágenes cercanas al área visible permanecen decodificadas.
- **Reducción de tamaño:** las imágenes se decodifican al tamaño de pantalla (con un límite de ancho), no a su resolución original.
- **Concurrencia:** pocas descargas y decodificaciones simultáneas; menos aún en TV.
- **Caché:** en disco con tope configurable; vaciable desde Ajustes.
- **Fallos:** reintento por imagen; no se descarta el capítulo entero.
- **Presupuestos:** el tope de imágenes en memoria se mide en la Fase 0 en la MiBox 4 y se fija como constante documentada.

---

## 10. Web y extensión

La web ejecuta los módulos dentro de un **Web Worker sin DOM**, y toda su red pasa por la extensión.

**Protocolo (resumen):**
1. La página envía un mensaje a la extensión con `{ id, url, method, headers, body? }`.
2. La extensión comprueba que el origen de la página sea el de la app y que el dominio de la URL esté autorizado.
3. La extensión hace la petición y responde `{ id, status, headers, body }` (texto o base64).

**Autorización de dominios:** la extensión usa permisos opcionales por dominio. Cuando un módulo necesita un dominio nuevo, el navegador pide al usuario que lo autorice. Sin autorización, no hay petición.

**Limitaciones conocidas:** Chrome en Android no admite extensiones (Firefox para Android sí); el scraping en la web será sobre todo de escritorio.

---

## 11. Interfaz y experiencia

### 11.1 Fuentes de verdad y orden de autoridad

| Fuente | Qué define | Cómo se usa |
|---|---|---|
| Este SPEC | Qué hace la app: alcance, datos, seguridad, comportamiento | Manda sobre la funcionalidad |
| `docs/DESIGN_RULES.md` | Qué se toma y qué no de las pantallas: textos, datos de ejemplo, alcance, presupuesto de color, lista de 20 segundos | Manda sobre el contenido y el uso del color; se lee antes de tocar cualquier pantalla |
| `docs/DESIGN.md` (raíz) | Tokens, tipografía, espaciado, elevación y componentes de Dragon Night | Manda sobre la apariencia de cada componente |
| `design/stitch/<pantalla>/screen.png` | Composición de cada pantalla | Referencia visual |
| `design/stitch/<pantalla>/code.html` | Estructura, jerarquía y espaciados | Solo referencia; **no se copia ni se convierte tal cual** (11.3) |
| `IDEA.md` (sección 14) | Intención creativa: guarida y dragón | Contexto |
| `design/themes/dragon_night/DESIGN.md` y los `DESIGN.md` de otros temas | Exportación cruda de Stitch y temas futuros | **No se usan para implementar** (colores autogenerados, 4 temas) |

**Reglas de conflicto**

1. **Funcionalidad: gana el SPEC.** Si una pantalla muestra algo fuera de la v1, se omite (RF-44) y se anota en `design/stitch/DIFFS.md`.
2. **Contenido y color: gana `docs/DESIGN_RULES.md`** sobre `docs/DESIGN.md`. Ejemplo: `docs/DESIGN.md` pinta las insignias de tipo en esmeralda y la regla V1 las pide neutras; se hacen neutras.
3. **Apariencia: gana `docs/DESIGN.md`** sobre el HTML. Los HTML llevan colores autogenerados por Stitch (`#59e6a4`, `#ffb77a`, `#cdbdff`, etc.) que no son tokens; se usa el token más cercano y se anota.
4. **Composición: gana el PNG** sobre el HTML si difieren.
5. **Lo que no tiene diseño no se inventa a ciegas:** se compone solo con componentes de `docs/DESIGN.md` y se marca «sin diseño» (11.5).
6. **Ante una duda real se pregunta al autor**; no se decide en silencio.

### 11.2 Mapa de pantallas

Las 7 pantallas son de Dragon Night y salen del proyecto de Stitch «RyuuNest Dragon Nest Themed UI». Los nombres de carpeta son los de la exportación; los nombres temáticos («Guarida», «Tesoros») no pasan a la interfaz como nombre de pantalla (11.7).

| Pantalla | Carpeta en `design/stitch/` | Requisitos | Diseño |
|---|---|---|---|
| Inicio | `inicio_guarida` | RF-14, RF-33, RF-41 | Sí |
| Biblioteca | `biblioteca_tesoros` | RF-26 a RF-30, RF-41 | Sí |
| Descubrir | `descubrir_aventuras` | RF-9 a RF-12 | Sí |
| Fuentes | `fuentes_portales` | RF-1 a RF-8 | Sí |
| Serie (detalle) | `detalle_pantalla` | RF-13 a RF-17 | Sí |
| Lector | `pantalla_lector` | RF-18 a RF-25 | Sí |
| Ajustes | `ajustes_pantalla` | RF-37 a RF-40 | Sí |

**Organización de `design/`** (Fase 0): las 7 carpetas de pantalla pasan a `design/stitch/`; `docs/DESIGN.md` y `docs/DESIGN_RULES.md` van en la raíz; los `docs/DESIGN.md` de `ember_hearth`, `arcane_vault`, `moonlit_frost` y `dragon_night` van a `design/themes/`; el PRD y `DESING.md_EspecificacionVisual.md` se eliminan.

### 11.3 Cómo se traduce el HTML a React Native

El HTML exportado es **web** (etiquetas HTML, clases de Tailwind, unidades `rem`, fuentes e imágenes por URL). React Native no tiene DOM ni CSS. El agente **lee** el HTML para obtener jerarquía, orden, textos, tamaños y qué token usa cada elemento; **nunca pega HTML ni clases**.

| En el HTML o en `docs/DESIGN.md` | En React Native |
|---|---|
| `rem` y `em` | 1 rem = 16 px; `letterSpacing` en px (em × tamaño de fuente) |
| Familia y `font-weight` | Un archivo de fuente por peso, cargado de forma explícita (Manrope 600 y 700; Inter 400, 500 y 600); sin pesos sintéticos |
| `backdrop-filter: blur(16px)` en portadas NSFW | `blurRadius` en la imagen de la portada; no se usa `backdrop-filter` |
| `box-shadow` | Ninguno; `elevation: 0` en Android |
| `outline` de foco (TV y teclado) | Borde de 2 px `accent` con separación de 2 px, activado por el estado de foco de la librería de TV |
| Manrope, Inter y los iconos por Google Fonts; Tailwind por CDN (`cdn.tailwindcss.com`) y su `tailwind.config` | Archivos locales empaquetados (RNF-5); Tailwind no se usa y los tokens salen de `docs/DESIGN.md` |
| Imágenes remotas del HTML (`googleusercontent.com`: portadas con obras reales o con texto, avatar, dragón) | No se enlazan ni se copian las portadas con obras reales o con texto (`docs/DESIGN_RULES.md` D2 y D3); se usan marcadores sin texto en `assets/placeholder/` (sección 12) |
| Iconos: el HTML usa Material Symbols y glifos de texto como `●` y `✓` | `lucide-react-native`, siempre SVG; cada icono de Material se sustituye por su equivalente de Lucide (un icono por significado, V4) |
| Clases de Tailwind y colores hexadecimales | Tokens de `ui-tokens`; ninguna clase ni valor literal en los componentes |
| `aspect-ratio: 2/3` | `aspectRatio: 2 / 3` |
| Textos del diseño | Archivo de traducciones; el texto del diseño es la base en español |

### 11.4 Proceso por pantalla (para el agente)

1. Leer `docs/DESIGN_RULES.md` completo (una vez por sesión), abrir `screen.png` y luego `code.html` de esa carpeta.
2. Listar los componentes de la pantalla y reutilizar los de la galería (Fase 6a). Si falta uno, se crea primero en la galería.
3. Construir solo con tokens y componentes; ninguna medida o color suelto.
4. Usar datos reales o fixtures, nunca el texto ni las imágenes de ejemplo del HTML.
5. Cubrir los estados de carga, vacío y error (11.12).
6. Quitar lo que el diseño muestre fuera del alcance de la v1 (RF-44) y anotarlo.
7. Comparar en el dispositivo con `screen.png` usando la lista del apéndice B; registrar diferencias en `design/stitch/DIFFS.md`, y pasar la lista de 20 segundos de `docs/DESIGN_RULES.md` (§6).
8. No pasar a la siguiente pantalla hasta cerrar la actual.

### 11.5 Pantallas y estados sin diseño

Los 7 PNG no cubren lo siguiente. Hasta que existan en `design/`, se componen solo con componentes de `docs/DESIGN.md` y se marcan «sin diseño» en el código.

| Falta | Cómo se resuelve provisionalmente |
|---|---|
| Primer uso (3 pasos) | Wireframe de 11.8 |
| Añadir repositorio | Hoja de nivel 2 con campo de texto y botón primario |
| Confirmación de instalación (normal y reforzada) | Diálogo de nivel 2; en módulos script, aviso y botón de mantener pulsado; permisos como insignias con `warning` |
| Hoja de filtros y selector de carpeta | Hoja inferior de nivel 2, esquinas superiores de 24 px |
| Selector de capítulo y de modo en el lector | Barras del lector de `docs/DESIGN.md` |
| Estados vacíos y de error | Dragón marcador, título en Manrope y una acción (11.12) |
| Importar respaldo y lista de módulos sugeridos | Filas de ajustes y diálogo de confirmación |
| Variante TV de cada pantalla | Reglas de `docs/DESIGN.md` para TV (escala 1,25×, riel, foco) |
| Variante web de cada pantalla | Riel lateral de 240 px y rejilla de 8 columnas (`docs/DESIGN.md`, Layout) |

**Diferencias conocidas entre las capturas y la v1.** La lista completa está en `docs/DESIGN_RULES.md` §4 (sincronización, descargas, contador de no leídos, notificaciones, perfiles, marcador, obras similares, etc.). Además, en las capturas finales:

- **Cabecera:** sin campana de avisos ni avatar de perfil. Lleva logo local, nombre, etiqueta de sección y búsqueda.
- **Inicio:** sin «Novedades de Portales» ni tarjeta de estado del nido; 4 secciones como máximo.
- **Ajustes:** sin «Perfil local» ni «Editar», sin sincronización, sin «Capítulos descargados» ni «Optimizar SQLite». «Zonas táctiles» y «Precarga de páginas» no son ajustes (RF-19 siempre activo; la precarga es una constante medida en la Fase 0, sección 9). «Modo OLED negro puro» no existe: el fondo ya es `bg`. El selector de tema depende de la pregunta abierta 7.

### 11.6 Navegación

`Inicio · Biblioteca · Descubrir · Fuentes · Ajustes`
Móvil: barra inferior flotante (nivel 2). Web: riel lateral de 240 px. TV: riel lateral izquierdo con foco.

### 11.7 Glosario y microcopy

| Concepto | Nombre en la interfaz | Toque temático |
|---|---|---|
| Pantalla de inicio | Inicio | Guarida |
| Series guardadas y carpetas | Biblioteca | Tesoros |
| Explorar contenido de las fuentes | Descubrir | Exploración |
| Repositorios y módulos | Fuentes | Portales |
| Retomar lectura | Continuar | «Continuar la aventura» |

Patrón: etiqueta estructural en mayúsculas (`label-sm`, con tracking) y título temático debajo, por ejemplo «BIBLIOTECA» + «Tesoros». El tono temático es breve y nunca oculta la causa técnica.

### 11.8 Wireframes de pantallas sin diseño

**Bienvenida y primer uso (#210, solo app móvil; la web no la tiene)**

Pasos (8, revisión UI/UX del 2026-12-01): 1 bienvenida · 2 temas, con vista previa en miniatura (Dragon Night, Medianoche, Brasa, Amatista e importados) · 3 «Abre tus portales»: el repositorio oficial se registra solo al llegar (P-85), campo opcional para uno propio y lista de módulos con instalación confirmada a mano (AC-1, AC-8; en TV, «Importar respaldo») · 4 un consejo sobre la verificación de algunos portales, en una frase (el detalle, incluido el navegador oculto, está en la hoja de F100) · 5 conoce tu guarida: filas compactas con el icono de cada pestaña y el lector · 6 «Tú decides qué ver y qué se instala»: NSFW (apagado en instalaciones nuevas; encenderlo confirma la mayoría de edad, también en Ajustes) y protección de instalación (apagada por defecto) · 7 artistas y comunidad (`ARTISTS`, agradecimiento arriba, foto y redes solo con icono) · 8 cierre.

- Progreso por segmentos, flecha para volver desde el segundo paso y un botón principal. «Saltar» está en todos menos el último y termina sin instalar nada. En el primer uso, el paso 3 no continúa sin un módulo activo y el botón final «Descubrir mi primera historia» abre Aventuras.
- Cada paso entra con opacidad y desplazamiento (180 ms, `ease-out`); con «reducir movimiento», sin animación.
- Sale solo en instalaciones nuevas (sin módulos instalados ni repositorios propios; el oficial no cuenta). Quien completó o saltó el recorrido no lo vuelve a ver.
- Ajustes → «Ver la bienvenida» lo repite con las fuentes, preferencias y temas reales: deja avanzar sin instalar y toda instalación sigue pidiendo confirmación. El último botón es «Cerrar».
- El paso en curso sobrevive al cambio de tema (que vuelve a montar la app), pero no a cerrarla.
- La app no tiene servidor propio: un repositorio es la lista de módulos, y los módulos corren en el dispositivo.

**TV:** riel lateral con foco a la izquierda, filas horizontales de portadas con anillo de foco visible, sin barra inferior; el primer uso prioriza «Importar respaldo».

Las pantallas con diseño (Inicio, Biblioteca, Descubrir, Fuentes, Serie, Lector y Ajustes) ya no tienen wireframe en este documento: su referencia es `design/` (11.2).

### 11.9 Tokens de diseño (de `docs/DESIGN.md`)

El front-matter de `docs/DESIGN.md` mezcla tokens propios con tokens genéricos generados (`surface-dim`, `primary-container`, `background`, `error`, etc.) que **contradicen** a los propios: por ejemplo `background` es `#10131a` mientras `bg` es `#0B0E14`, y `error` es `#ffb4ab` mientras `status-error` es `#F06A6A`. **Solo se implementan los de esta tabla**; los demás no se usan.

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#0B0E14` | Nivel 0: fondo, lector y tinta sobre acentos |
| `surface` | `#141923` | Nivel 1: tarjetas, filas, campos |
| `elevated` | `#1B2230` | Nivel 2: hojas, diálogos, barra inferior, barras del lector |
| `border` | `#263147` | Contorno fantasma de 1 px |
| `text-primary` | `#F2F0EA` | Texto principal |
| `text-secondary` | `#9BA5B5` | Texto secundario; solo sobre `bg`, `surface` o `elevated` |
| `accent` | `#35C98A` | Acción principal, foco y selección |
| `progress` | `#FF9F43` | Avance y capítulo en curso; nada más (`docs/DESIGN_RULES.md` V1) |
| `accent-alt` | `#9B7BFF` | Descubrimiento y taxonomía alterna (ver pregunta abierta 9) |
| `badge-bg` | `#1C2E29` | Fondo del chip seleccionado |
| `positive` | `#4DD599` | Éxito y capítulo completado |
| `warning` | `#F5C451` | Advertencia |
| `error` | `#F06A6A` | Error y acciones destructivas |
| `nsfw` | `#FF6B1A` | Borde de las series NSFW en Tesoros, siempre con la insignia «18+» (petición del humano, F94, P-173); no se confunde con `progress`. En Aventuras, las etiquetas hentai, seinen y josei (F97) dan solo el borde: la insignia «18+» y su texto accesible son para las obras marcadas NSFW (humano, 2026-12-01) |

**Reglas de color**

- Todo relleno de `accent` o `progress` lleva texto e iconos en `bg`. El texto claro sobre esos fondos no cumple AA.
- `text-secondary` nunca va sobre insignias teñidas ni capas translúcidas sin comprobar el contraste.
- Cada estado combina color, icono SVG y texto (RF-43).

**Tipografía** (Manrope para títulos, Inter para cuerpo y controles; ambas OFL)

| Token | Fuente | Tamaño / interlineado | Peso | Tracking |
|---|---|---|---|---|
| `display-lg` | Manrope | 40 / 48 | 700 | −0,02 em |
| `display-lg-mobile` | Manrope | 30 / 38 | 700 | −0,02 em |
| `headline-lg` | Manrope | 28 / 36 | 700 | −0,01 em |
| `headline-md` | Manrope | 22 / 28 | 600 | −0,01 em |
| `headline-sm` | Manrope | 18 / 24 | 600 | — |
| `title-lg` | Manrope | 16 / 22 | 600 | — |
| `body-lg` | Inter | 16 / 24 | 400 | — |
| `body-md` | Inter | 14 / 20 | 400 | — |
| `body-sm` | Inter | 13 / 18 | 400 | — |
| `label-lg` | Inter | 14 / 20 | 600 | +0,01 em |
| `label-md` | Inter | 12 / 16 | 500 | +0,02 em |
| `label-sm` | Inter | 11 / 14 | 600 | +0,04 em |

- En TV todos los tamaños se multiplican por **1,25**.
- `docs/DESIGN.md` pide cuerpo de al menos 16 px en móvil pero define `body-md` de 14 px y `body-sm` de 13 px. Se resuelve con `docs/DESIGN_RULES.md` V12: cuerpo de 16 px (`body-lg`) en listas y metadatos de 12 px como mínimo. Por eso `label-sm` y la insignia de estado se implementan a 12 px y no a 11 px; se anota como diferencia aceptada.

**Espaciado y rejilla**

- Rejilla de 4 px: `xxs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 24, `xl` 32, `2xl` 48. Toda distancia y relleno es múltiplo de 4.
- Puntos de corte: móvil < 600 px (márgenes 16, separación 12, portadas en 2 o 3 columnas); tablet 600 a 1024 px (márgenes 24, 4 a 6 columnas); escritorio > 1024 px (márgenes 32, separación 24, riel de 240 px y 8 columnas con ajuste automático).
- Portadas con relación 2:3.

**Radios:** 4 (casillas), 8 (campos, botones, filas, insignias en línea), 12 a 16 (tarjetas y portadas; la portada usa 12), 16 a 24 (esquinas superiores de hojas y diálogos), pill para chips e insignias de estado.

**Elevación sin sombras:** nivel 0 `bg`, nivel 1 `surface`, nivel 2 `elevated`. Los bordes de 1 px `border` aclaran los límites. Foco: contorno de 2 px `accent` con separación de 2 px.

**Áreas táctiles:** mínimo 48 × 48 dp en todo elemento interactivo; si el elemento visible es menor (chip de 36 px, insignia de 24 px), se amplía con `hitSlop`.

**Densidades:** compacta (web), cómoda (móvil), TV (elementos grandes, márgenes seguros, foco marcado).

### 11.10 Componentes

El detalle está en `docs/DESIGN.md` (sección Components); esta tabla es un resumen y, si difiere, gana `docs/DESIGN.md`.

| Componente | Resumen |
|---|---|
| Botón primario | 48 px de alto, radio 8, relleno `accent`, texto e icono `bg`, 14 o 16 px en negrita |
| Botón secundario | Relleno `elevated`, borde `border`, texto `text-primary`; al pulsar, capa de `accent` al 10 % |
| Botón destructivo | Borde y texto `error`, sin relleno |
| Chip de filtro | Pill de 36 px; inactivo: `surface`, borde `border`, texto `text-secondary`; seleccionado: `badge-bg`, borde y texto `accent` |
| Insignia de tipo y estado | Pill de 24 px, 12 px; **neutra** (fondo `elevated`, texto `text-secondary`) según `docs/DESIGN_RULES.md` V1; `docs/DESIGN.md` la pinta esmeralda y gana la regla |
| Tarjeta de portada | 2:3, radio 12, borde `border`; barra de progreso de 3 px (RF-41); sin contador de no leídos en la v1 |
| Fila de capítulo | Alto mínimo 56 px, relleno horizontal 16; sin leer (`text-primary`), en curso (marcador y porcentaje en `progress`), completado (`text-secondary` y marca en `positive`) |
| Campo de texto | `surface`, borde `border`, 48 px, radio 8, icono de 20 px; en foco, borde `accent` sin brillo |
| Casilla y radio | 20 × 20, borde de 1,5 px `border`; marcado con relleno `accent` y glifo `bg` |
| Barras del lector | `elevated` al 95 %, borde `border`, sin marca ni sombras |

La **galería de componentes** (pantalla solo para desarrollo, Fase 6a) muestra cada componente en todos sus estados y sirve de base para AC-12 y AC-13.

### 11.11 Reglas contra el diseño genérico («AI-slop»)

Rige `docs/DESIGN_RULES.md` completo. Las que se comprueban de forma automática o en cada revisión:

- Ningún color, tamaño, radio o espacio literal fuera de `ui-tokens` (lint, AC-13).
- Sin sombras, degradados, brillos ni vidrio esmerilado; la profundidad sale de los niveles de superficie.
- Sin emojis ni glifos de texto como iconos; un solo conjunto (Lucide).
- Sin texto claro sobre `accent` ni `progress`.
- Una etiqueta por concepto, igual en todas las pantallas; sin tarjetas-mascota ni textos de ambiente. **Excepción (#210):** el recorrido de bienvenida usa tono temático.
- Datos de ejemplo ficticios y coherentes entre pantallas (13); nada que un módulo no pueda dar.
- Sin pantallas, componentes ni textos de relleno inventados.
- Movimiento: transiciones cortas; nada animado en el lector; se respeta `prefers-reduced-motion`.

### 11.12 Dónde aparece el dragón

| Pantalla o estado | Dragón | Tamaño |
|---|---|---|
| Encabezado | Logo (no es un perfil de usuario) | Pequeño |
| Primer uso | Ilustración de bienvenida | Grande |
| Biblioteca vacía | Con libro o tesoro | Mediano |
| Sin resultados | «Buscó por todas partes» | Mediano |
| Error de módulo | Confundido, con detalle técnico desplegable | Mediano |
| Carga breve | Acción corta | Pequeño |
| Lector | Ninguno | Ninguno |

Todo estado vacío o de error lleva una acción siguiente (añadir repo, reintentar, ver detalle). Excepción (#211): en Inicio, con dos secciones vacías, la acción sale una sola vez: «Ir a Aventuras», o «Añadir repositorio» si no hay módulos activos. Las cadenas viven en el archivo de traducciones.

---

## 12. Recursos gráficos

- El arte final del dragón y los iconos los harán artistas. Mientras tanto se usan **imágenes generadas con IA como marcadores**.
- Las imágenes de ejemplo de `design/` (portadas, avatar, dragón) son marcadores: se copian a `assets/placeholder/` con su registro y no se enlazan por URL.
- Fuentes e iconos del diseño: Manrope e Inter (OFL) y Lucide (ISC), empaquetados y registrados en `docs/ASSETS.md`.
- Los marcadores viven solo en `assets/placeholder/`, con un `README` que registra herramienta, fecha e indicaciones usadas, y una marca clara de **temporal**. No se emplean personajes ni estilos de obras protegidas.
- `docs/ASSETS.md` registra la licencia de todo recurso de terceros (iconos, fuentes, imágenes). En un repo GPL-3.0 no entran recursos con licencias no libres o no comerciales, **salvo el arte de los artistas**, que va bajo CC BY-NC-ND 4.0 con su aceptación por escrito (`LICENSE-ART.md`, P-196).
- Antes de la v1.0 pública se reemplazan los marcadores o se confirma su situación de licencia. Ninguna pantalla depende del arte final: el dragón de marcador es una silueta sencilla.

---

## 13. Calidad y herramientas

- **TypeScript estricto**, lint y formato automáticos.
- **Pruebas del contrato:** cada módulo se prueba contra HTML guardado (fixtures). El repo incluye un **sitio falso de pruebas** (HTML estático dentro de los tests, que no se distribuye con la app) para validar el contrato sin depender de un sitio real.
- **Segundo sitio real** antes de congelar la API 1.0, para evitar un contrato ajustado a un solo sitio.
- **CLI del SDK:** crear un módulo desde plantilla, validarlo, probarlo contra fixtures y empaquetarlo con su hash.
- **Pruebas de carga:** 3 000 series sintéticas y 5 módulos sintéticos (AC-4 y AC-5).
- **CI en GitHub Actions:** lint, tipos, pruebas y compilación del APK en cada cambio.
- **Pruebas manuales por fase** en POCO F5 Pro, Galaxy S25 Ultra y MiBox 4.
- **Prueba de tokens (AC-13):** el CI compara `ui-tokens` con el front-matter de `docs/DESIGN.md` (solo los tokens de 11.9) y calcula el contraste WCAG de los pares usados.
- **Playwright:** verifica la web y la galería de componentes contra `screen.png` (composición, tokens, áreas táctiles, foco, cero peticiones externas). No controla la app nativa; ver pregunta abierta 11 y `AGENTS.md` §5.
- **Lint de diseño:** prohibidos colores hexadecimales y medidas literales de fuente, radio o espacio en `apps/*`.
- **Revisión visual por pantalla (AC-12):** captura en el POCO F5 Pro comparada con `screen.png` (apéndice B y lista de 20 segundos de `docs/DESIGN_RULES.md`).
- **Datos de ejemplo:** un único conjunto de fixtures coherente en todas las pantallas (cifras que cuadran, series inventadas, portadas sin texto), según `docs/DESIGN_RULES.md` D1 a D5.

---

## 14. Plataformas y compatibilidad

| Plataforma | Dispositivos de prueba | Notas |
|---|---|---|
| Android móvil | POCO F5 Pro, Galaxy S25 Ultra | Pruebas principales en Android 12 a 15 |
| Android TV | Xiaomi MiBox 4 (Android 9, 2 GB de RAM) | Es el equipo más limitado y fija el piso de rendimiento |
| Web | Navegadores de escritorio con la extensión | Ver sección 10 |

- **Android mínimo: 9 (nivel de API 28)**, para que la app corra en la MiBox 4. El objetivo de pruebas y uso es Android 12 a 15. Si el SDK de Expo vigente exige un mínimo más alto, se decide en la Fase 0 (ver sección 17).
- **React Native para TV:** se usa el proyecto React Native TV (`react-native-tvos`) como dependencia `react-native` dentro de Expo, con su plugin de configuración. Su versión debe coincidir con la del SDK de Expo, y se fija en la Fase 0.
- **Navegación con foco** en TV con una librería de navegación espacial, a elegir en la Fase 0.
- **Foco y escala en TV:** anillo de 2 px `accent` con separación de 2 px y tipografía a 1,25× (11.9).
- Sin iOS (confirmado el 2026-12-03, `docs/ios-distribucion.md`) y sin publicación en tiendas: distribución por APK directo (releases de GitHub) y PWA. La app **no irá a Google Play** (hace scraping; decisión del humano 2026-11-21), así que sus políticas, incluida la de usar un WebView para superar protecciones, no aplican.

---

## 15. Código abierto y comunidad

- **Licencia GPL-3.0-only** para el código (`LICENSE`). El arte de los artistas va bajo **CC BY-NC-ND 4.0** (`LICENSE-ART.md`): un fork lo quita o lo usa sin modificarlo, sin fines comerciales y con créditos; el nombre «RyuuNest» y el logo no se usan en forks. Donaciones voluntarias en Ko-fi (`.github/FUNDING.yml`); no desbloquean nada (P-196). Los módulos son obras independientes de cada autor, que decide su licencia. Esto no es asesoría legal.
- **El repo principal no incluye módulos de sitios concretos.** Los módulos del autor viven en un repo público aparte, no afiliado a la app. Repo de módulos decidido el 2026-10-25 (**P-78**): **`https://github.com/davidluciol/RyuuNest-Models.git`**. La estructura de contribución (carpeta `<site>` con `manifest.json` + `module.js` y apoyo en `bin/`) está en el `AGENTS.md` de ese repo.
- **README:** declara que no está afiliado a ningún sitio, que no aloja ni distribuye contenido, y que cada usuario es responsable de los repos que añade y de respetar los derechos de autor y los términos de cada sitio.
- **Documentos:** `CONTRIBUTING.md`, guía del SDK de módulos, código de conducta, plantillas de issues y política de seguridad.
- **API versionada con semver.** Un cambio incompatible sube `apiVersion` y la app informa qué módulos no son compatibles (un módulo o entrada de índice incompatible se lista como «no compatible» y no invalida el repo, T38). Son aditivos, sin subir `apiVersion`: un campo, método o miembro del host opcionales nuevos y un código de error nuevo; son incompatibles quitar o cambiar un campo, volver obligatorio uno opcional y cambiar la semántica (ADR-0003). `minAppVersion` protege a las apps viejas de un módulo que usa algo aditivo.
- **Nombre:** RyuuNest. Verificado el 2026-10-23 (**P-71**): repo en `davidluciol` (sin org por ahora), scope npm `@ryuunest` (se reservará), sin dominio en la v1 y `applicationId` de Android `io.github.davidluciol.ryuunest` (aplicado en `apps/mobile/app.json`).

---

## 16. Fases de implementación de la v1

Estimaciones en puntos relativos (S = 1, M = 3, L = 5, XL = 8). La estimación de `IDEA.md` (≈ 31) no contaba la preparación ni la interfaz general; esta es la revisada. Al cerrar la Fase 0 se mide el ritmo real (el autor dispone de unas 4 horas en días laborales) y se convierte a calendario.

| Fase | Entregable | Puntos | Criterio de salida |
|---|---|---|---|
| 0 | Preparación y calibración: monorepo, TS estricto, CI, app de prueba en los 3 dispositivos (incluida la MiBox 4), versiones fijadas, presupuesto de memoria medido inventario de `design/` (tabla de 11.2), `AGENTS.md` y `docs/MEMORY.md` en la raíz | 3 | La app de prueba arranca en los 3 dispositivos y el CI compila el APK |
| 1 | Núcleo y contrato: tipos, errores, host, sitio falso de pruebas, SDK y CLI mínimos | 5 | Pruebas del contrato en verde contra el sitio falso |
| 2 | Repos e instalador de paquetes: índice, verificación, descompresión segura, confirmación | 3 | AC-2 y AC-8 |
| 3 | Runtimes: declarativo (3) y script (5) tras `ModuleRuntime` | 8 | Un módulo de cada tipo pasa las pruebas del contrato |
| 4 | Primer módulo real (port de `logicTMO.py`, apéndice A) | 3 | Busca, lista capítulos y entrega imágenes de un sitio real |
| 5 | Datos: SQLite, favoritos, carpetas, filtros, progreso, capítulos leídos | 5 | AC-4 |
| 6a | Sistema de diseño: `ui-tokens` desde `docs/DESIGN.md` (tokens semánticos, solo Dragon Night), fuentes e iconos empaquetados, componentes base (11.10) y galería | 3 | AC-13 y galería revisada contra `docs/DESIGN.md` |
| 6b | Interfaz móvil según `design/`: navegación, primer uso, Inicio, Biblioteca, Descubrir, Fuentes, Serie (5) y lector (3) | 8 | AC-1, AC-3, AC-6 y AC-12 (AC-6 medido en la MiBox) |
| 7 | Adaptación a TV: riel, foco y lector con D-pad | 3 | AC-9 |
| 8 | Web y extensión | 5 | AC-10 |
| 9 | Respaldo JSON, endurecimiento, documentación y primera versión empaquetada | 3 | AC-7, AC-5 y AC-11 |
| | **Total** | **49** | |

La v2 y la v3 están en `IDEA.md`, sección 9.

---

## 17. Riesgos y preguntas abiertas

### 17.1 Riesgos

| Riesgo | Efecto | Mitigación |
|---|---|---|
| Sin experiencia previa en React Native | Ritmo lento al inicio | Fase 0 de calibración; herramientas de IA para andamiaje; mantener el núcleo en TS puro, que sí domina |
| MiBox 4 con 2 GB | Cierres por memoria en el lector | Presupuesto medido desde la Fase 0, imágenes reducidas y concurrencia mínima |
| Sitios con anti-bot | Algunos módulos no funcionan | Informar `BLOCKED` y ofrecer la verificación con navegador visible (§6.4, F100); no garantizada y puede cambiar con el tiempo |
| Sitios que cambian | Módulos rotos | Fixtures para detectar roturas; arreglar un sitio es actualizar un módulo |
| Contrato validado con un solo sitio | API mal ajustada | Sitio falso de pruebas y segundo sitio real antes de congelar 1.0 |
| Scripts sin aislamiento | Código hostil con acceso al runtime | Confirmación reforzada, repos de confianza y motor aislado como mejora (D-5) |
| Dos interfaces (móvil y web) | Más mantenimiento | Núcleo y tokens compartidos; la web va al final de la v1 |
| Arte con IA como marcador | Dudas de licencia | Aislado en `assets/placeholder/` y reemplazado antes de la v1.0 pública |
| Riesgo legal por los módulos de sitios concretos | Exposición de quien los publique | Repo aparte y no afiliado, README claro; no es asesoría legal |
| Diseño exportado como HTML web | El agente copia HTML o Tailwind, o inventa estilos, y la interfaz pierde coherencia | Reglas 11.1 a 11.4 y 11.11, tokens solo desde `docs/DESIGN.md`, lint de diseño, AC-12 y AC-13 |
| Diseño que muestra funciones fuera de la v1 | El alcance crece sin control | Regla de conflicto 1 (SPEC manda en funcionalidad) y RF-44 |
| Pantallas sin diseño (11.5) | Improvisación visual | Componer solo con `docs/DESIGN.md`; generar esas pantallas en Stitch antes de la Fase 6b |
| Documentos de diseño contradictorios en `design/` | El agente implementa funciones fuera de la v1 o colores autogenerados | Eliminar los obsoletos (11.2) y respetar el orden de autoridad (11.1) |

### 17.2 Preguntas abiertas

1. **Versión mínima de Android:** confirmar en la Fase 0 que el SDK de Expo elegido admite Android 9; si no, decidir entre una versión anterior del SDK o dejar la TV para más adelante.
2. **Formato declarativo completo** (paginación, transformaciones, limpieza de texto): se cierra en un SPEC propio en la Fase 3.
3. **Librería de navegación con foco para TV** y librería de listas virtualizadas: se eligen en la Fase 0 con pruebas en la MiBox.
4. **Un favorito en varias carpetas:** hoy una sola (D-12); reevaluar si hace falta.
5. **Búsqueda con filtros de género o tipo dentro de un módulo:** fuera de la v1; decidir si entra en la v2. **Actualización (T43, 2026-11-14):** los módulos ya declaran sus filtros (`filters()` y `search(query, page, filters)`, §6.3); falta la UI.
6. **Nombre:** verificación de disponibilidad pendiente (sección 15).
7. **Temas (resuelta: la app trae Dragon Night, Medianoche, Brasa y Amatista y permite importar temas; Ember Hearth, Arcane Vault y Moonlit Frost no existen en la app).** Texto histórico: el selector de Ajustes y el PRD muestran 4 temas (Dragon Night, Ember Hearth, Arcane Vault, Moonlit Frost), pero solo Dragon Night tiene las 7 pantallas (Lector incluido). Propuesta: la v1 trae solo Dragon Night, con tokens semánticos que permitan añadir temas, y el selector no se muestra hasta que existan dos. Decide el autor.
8. **Tipos de obra:** el diseño filtra por Manga, Manhwa y Cómic; el SPEC y `IDEA.md` incluyen manhua. El contrato admite los cuatro (D-13); decidir si los filtros muestran los cuatro.
9. **Violeta `accent-alt`:** `docs/DESIGN.md` lo reserva para descubrimiento, pero `docs/DESIGN_RULES.md` V1 limita el color de acento. Regla provisional: no se usa en la v1.
10. **Pantallas sin diseño (11.5):** decidir cuáles se generan en Stitch antes de la Fase 6b.
11. **Verificación visual de la app nativa:** Playwright solo cubre el navegador. Decidir si la galería también se compila para web o si las pantallas nativas se verifican con capturas del dispositivo (AC-12).

**Estado según el ADR-0003 (2026-10-29):** resueltas 1 (API 28, ADR-0002), 6 (P-71), 7 (P-29), 8 (P-27) y 9 (P-31); la 2 quedó cerrada con T39 (`docs/declarative-format.md`, 2026-11-14); la 5 entró en el contrato con T43 (`filters()` y `search(…, filters)`; la UI sigue pendiente); la 3, la 4 (D-12) y la 10 no afectan a la API de módulos; la 11 sigue abierta (decisión del humano).

---

## Apéndice A. Port de `logicTMO.py`

### A.1 Correspondencia de funciones

| Código actual | Contrato nuevo |
|---|---|
| `getElementsTMO` (`div.element`) | `popular()` y resultados de `search()` |
| `getLastAddedTMO` (`div.upload-file-row`) | `latest()` |
| `getLibraryTMO(title, page)` | `search(query, page)` |
| `scraperBookTMO` | `details(seriesId)` |
| `getChapterTMO` y `scraperChapterBookTMO` | `pages(chapterId, releaseId)` |

### A.2 Correspondencia de modelos

| Modelo actual | Modelo nuevo |
|---|---|
| `ITmo` (título, URL, imagen, score, tipo, demografía, tiempo, scan) | `SeriesSummary` (`id`, `title`, `cover`, `kind`, `badges`, `hint`) |
| `ITmoBook` | `SeriesDetails` |
| `ICapituloBook` (título, servidores, visto) | `Chapter` con `releases`; **`visto` sale del módulo** y pasa al progreso local |
| `IServerBook` (grupo, fecha, enlace, URL original) | `Release` (`id`, `group`, `publishedAt`) |
| `IPartsBook` | `ChapterPages` |

### A.3 Comportamientos específicos del sitio

- Al abrir un capítulo se sigue la redirección y se reemplaza `paginated` por `cascade` en la URL para obtener todas las imágenes.
- Las imágenes salen de `data-src` en los elementos `img.viewer-img`.
- Las peticiones y las imágenes llevan `Referer` y `User-Agent`; en el contrato nuevo viajan en `ImageRef.headers`.

### A.4 Defectos del código actual que no se heredan

1. En `scraperChapterBookTMO`, el título se arma con `" ".join(f"…split()…")`, que une caracteres de un texto que contiene la representación de una lista.
2. Las comillas anidadas dentro de f-strings solo son válidas en Python 3.12 o superior.
3. `headers` es un diccionario de clase y se modifica al asignar `Referer`: el estado se comparte entre llamadas.
4. `requests` es bloqueante dentro de funciones `async`.
5. `getRuterTMO` devuelve `None` sin avisar si la ruta no existe, y luego se llama a `getSoupTMO(None)`.
6. Los errores se imprimen y se devuelve `None`, sin códigos ni causa.
7. No hay tiempos límite en las peticiones.
8. `if not soup` después de crear un `BeautifulSoup` nunca es falso, así que esa comprobación no valida nada.

En el módulo nuevo estos puntos se resuelven con errores tipados (`ModuleError`), tiempos límite y peticiones a través del host, sin estado compartido.

---

## Apéndice B. Lista de verificación visual por pantalla

Se completa para cada pantalla antes de darla por cerrada (AC-12), junto con la lista de 20 segundos de `docs/DESIGN_RULES.md` (§6).

- [ ] Fondo y superficies en el nivel correcto (0, 1 o 2); ninguna sombra.
- [ ] Todo color, tamaño, radio y espacio sale de tokens; texto sobre acentos en `bg`.
- [ ] Títulos en Manrope y cuerpo en Inter, con los tamaños de 11.9.
- [ ] Espacios múltiplos de 4 px y márgenes del punto de corte correcto.
- [ ] Áreas táctiles de al menos 48 dp (con `hitSlop` en chips e insignias).
- [ ] Estados (sin leer, en curso, completado, error) con icono y texto, no solo color.
- [ ] Iconos de Lucide; ningún emoji ni glifo de texto.
- [ ] Textos desde el archivo de traducciones; ningún texto ni imagen de ejemplo del HTML.
- [ ] Nada fuera de la v1 (sin descargas, sincronización, noticias, cuentas, perfiles, campana de avisos ni contador de no leídos).
- [ ] Estados de carga, vacío y error resueltos.
- [ ] En TV: foco visible, escala 1,25× y uso completo con D-pad.
- [ ] Captura comparada con `screen.png`; diferencias en `design/stitch/DIFFS.md`.
