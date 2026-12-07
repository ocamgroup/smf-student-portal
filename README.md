# SeeMeForward — Portal de Estudiantes Becados

Aplicación web de una sola página (SPA) diseñada para que los estudiantes becados de **SeeMeForward** gestionen el envío periódico de sus calificaciones académicas y reportes de gastos, consulten el historial completo de sus periodos de beca y revisen su aplicación estudiantil en modalidad de solo lectura.

El proyecto sigue una arquitectura **zero-build** basada en **ES Modules nativos** (`<script type="importmap">`) y **Web Components con Lit**, sin necesidad de transpiladores ni empaquetadores en el flujo de desarrollo.

---

## Tabla de contenidos

- [Funcionalidades principales](#funcionalidades-principales)
- [Arquitectura y herramientas utilizadas](#arquitectura-y-herramientas-utilizadas)
- [Principales dependencias](#principales-dependencias)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Cómo levantar en ambiente local](#cómo-levantar-en-ambiente-local)
- [Scripts disponibles](#scripts-disponibles)
- [Credenciales y datos de demostración](#credenciales-y-datos-de-demostración)

---

## Funcionalidades principales

- **Autenticación y gestión de cuenta**
  - Inicio de sesión, recuperación de contraseña y cambio de contraseña persistente en el navegador.
  - Menú de usuario con acceso al perfil académico, institución asignada, cambio de clave y cierre de sesión.
- **Panel de Inicio (`Home`)**
  - Resumen de indicadores clave (periodos totales, progreso de notas y costos, monto reportado y tope `MMP$/Period`).
  - Acceso directo al próximo periodo secuencial pendiente por reportar tanto en notas como en costos.
  - Dos gráficas interactivas de línea con **Highcharts**:
    - **Grades Evolution:** evolución de `Avg. Grades` (nota reportada en escala institucional) y `St. Grade` (nota estandarizada de 0 a 100) en doble eje Y.
    - **Costs Evolution:** evolución de costos totales, costos educativos, otros costos y tope `MMP$/Periodo`.
- **Reporte de Notas (`Grades`)**
  - Listado de periodos próximos y completados con validación secuencial (solo se habilita el primer periodo pendiente).
  - Formulario de envío con cálculo en tiempo real de `St. Grade`, `%MMP` y monto de beca asignado según los rangos configurados.
- **Reporte de Costos (`Costs`)**
  - Registro dinámico de rubros educativos (`School Cost`) y no educativos (`Other Costs`) con soporte multimoneda, tasa de cambio (`EXR`), documentos adjuntos y selector de fecha `jqxDateTimeInput`.
- **Historial (`History`) e Historial V2 (`History V2`)**
  - **History:** vista en tarjetas por periodo con filtros por estado, búsqueda y detalle de las 4 etapas (`Grades`, `Education Costs`, `Check-In`, `Payment`).
  - **History V2:** vista en línea de tiempo vertical (`Timeline`) con cabecera del periodo, estatus general, cuatro tarjetas independientes por etapa y resumen financiero por periodo.
- **Perfil y Aplicación del Estudiante (`Profile`)**
  - Cabecera de información de la campaña y vista de solo lectura exacta de las 13 secciones colapsables de la aplicación (`SMF - Scholarship Application`), acompañada de una barra lateral flotante de salto rápido.
- **Experiencia de usuario e internacionalización**
  - Soporte bilingüe completo (**Inglés `EN`** y **Español `ES`**) con cambio dinámico en tiempo real.
  - Campana de notificaciones, notificaciones toast y barra de carga global interceptada automáticamente vía **Axios**.

---

## Arquitectura y herramientas utilizadas

| Capa | Tecnología / Enfoque | Descripción |
| :--- | :--- | :--- |
| **Componentes UI** | **Lit 3** (`LitElement`) | Web Components ligeros en Light DOM para compatibilidad directa con Bootstrap 5. |
| **Estilos y Layout** | **Bootstrap 5.3** + CSS personalizado | Sistema de diseño inspirado en Sneat Dashboard con color primario `#d97706` y diseño responsivo sin tablas HTML (`<table>`). |
| **Gráficas** | **Highcharts 11** | Gráficas de línea interactivas y responsivas mediante `ResizeObserver`. |
| **Controles de fecha** | **jQWidgets (`jqxDateTimeInput`)** | Componente Lit dedicado (`<smf-date-input>`) con estilos unificados a Bootstrap 5 y soporte bilingüe (`en-US` / `es-ES`). |
| **Cliente HTTP y API Mock** | **Axios** + `localStorage` | Adaptador stateful que simula latencia de red, interceptores de carga global y persistencia local entre recargas. |
| **Enrutamiento y Estado** | Router SPA propio + Store reactivo | Navegación basada en History API (`pushState` / `popstate`) con guardas de autenticación. |
| **Servidor local** | **Express** + **tsx** | Servidor ligero en Node.js que entrega archivos estáticos ES Modules con fallback a `index.html`. |

---

## Principales dependencias

### Dependencias del cliente (cargadas vía Import Map y CDN en `index.html`)

| Dependencia | Versión | Uso principal |
| :--- | :--- | :--- |
| `lit` / `lit-html` / `lit-element` | `3.2.1` | Construcción reactiva de páginas y componentes reutilizables. |
| `axios` | `1.7.9` | Peticiones HTTP e interceptores globales de carga y errores. |
| `bootstrap` | `5.3.3` | Grid responsivo, formularios, utilidades y componentes base. |
| `@fortawesome/fontawesome-free` | `6.5.2` | Iconografía de navegación, estados, etapas y barra flotante. |
| `highcharts` | `11.4.8` | Visualización de evolución de notas y costos en la página de inicio. |
| `jqwidgets-scripts` + `jquery` | `19.2.0` / `3.7.1` | Calendario y selector de fechas `jqxDateTimeInput` con localización `Globalize`. |

### Dependencias de servidor y utilidades (`package.json`)

| Paquete | Uso |
| :--- | :--- |
| `express` | Servidor HTTP estático y fallback de rutas SPA en `server.ts`. |
| `tsx` | Ejecución directa de `server.ts` en Node.js sin paso previo de compilación. |
| `dotenv` | Carga de variables de entorno cuando se configura `.env`. |
| `typescript` | Tipado y soporte de `server.ts` / verificación del entorno. |

---

## Estructura de carpetas

```text
.
├── index.html                    # Punto de entrada HTML, CDN de estilos/scripts e Import Map ESM
├── metadata.json                 # Metadatos generales de la aplicación
├── package.json                  # Scripts de ejecución, lint y distribución estática
├── server.ts                     # Servidor Express para archivos estáticos y rutas SPA
├── tsconfig.json                 # Configuración base de TypeScript
├── .env.example                  # Plantilla de variables de entorno
├── public/
│   └── assets/aistudio/          # Recursos gráficos e imágenes estáticas (logo de marca, etc.)
├── scripts/
│   ├── build-static.mjs          # Copia los archivos estáticos listos para despliegue en dist/
│   └── lint-esm.mjs              # Validación sintáctica (`node --check`) sobre los módulos ES
└── src/
    ├── main.js                   # Registro de componentes/páginas Lit e inicialización del router
    ├── app.js                    # Shell principal de la aplicación (layout, sidebar, navbar y vistas)
    ├── api/                      # Capa de servicios HTTP y base de datos demo en localStorage
    │   ├── authService.js        # Login, recuperación y cambio de contraseña
    │   ├── costsService.js       # Consulta y envío de costos por periodo
    │   ├── gradesService.js      # Consulta y envío de notas por periodo
    │   ├── historyService.js     # Consulta consolidada de historial de periodos
    │   ├── httpClient.js         # Instancia Axios, interceptores de loader y adaptador mock stateful
    │   ├── mockData.js           # Datos iniciales, cálculo de %MMP y migraciones de localStorage
    │   ├── notificationsService.js # Consulta y marcado de notificaciones leídas
    │   └── profileService.js     # Obtención de perfil y aplicación estudiantil completa
    ├── components/               # Web Components reutilizables
    │   ├── date-input.js         # Wrapper Lit para jQWidgets jqxDateTimeInput
    │   ├── evolution-chart.js    # Wrapper Lit para gráficas de línea Highcharts
    │   ├── global-loader.js      # Barra/indicador global de carga sincronizado con Axios
    │   ├── language-switcher.js  # Selector de idioma EN / ES
    │   ├── navbar.js             # Barra superior con campana de avisos y menú de usuario
    │   ├── notification-bell.js  # Dropdown responsivo de notificaciones
    │   ├── period-card.js        # Tarjeta de periodo utilizada en Inicio, Notas y Costos
    │   ├── sidebar.js            # Navegación lateral colapsable y adaptable a móvil
    │   └── toast-container.js    # Sistema de alertas flotantes (toasts)
    ├── i18n/                     # Diccionarios de traducción
    │   ├── en.js                 # Textos en inglés
    │   ├── es.js                 # Textos en español
    │   └── index.js              # Helper `t(key, params)` de traducción
    ├── pages/                    # Vistas principales de cada ruta
    │   ├── login-page.js         # Inicio de sesión
    │   ├── recover-password-page.js # Recuperación de contraseña
    │   ├── change-password-page.js  # Cambio de contraseña del estudiante
    │   ├── home-page.js          # Inicio con KPIs, próximos pendientes y gráficas Highcharts
    │   ├── grades-page.js        # Listado de periodos para reportar notas
    │   ├── submit-grade-page.js  # Formulario de envío de notas
    │   ├── costs-page.js         # Listado de periodos para reportar costos
    │   ├── submit-cost-page.js   # Formulario de envío de costos
    │   ├── history-page.js       # Historial de periodos (vista clásica en tarjetas)
    │   ├── history-v2-page.js    # Historial V2 (vista timeline con 4 etapas por periodo)
    │   └── profile-page.js       # Perfil y aplicación completa en 13 secciones colapsables
    ├── router/
    │   └── router.js             # Enrutador SPA con guardas de sesión
    ├── state/
    │   └── store.js              # Store central reactivo (usuario, idioma, ruta, notificaciones, loader)
    └── styles/
        └── theme.css             # Tokens de marca, overrides de Bootstrap 5, jqxDateTimeInput y timeline
```

---

## Cómo levantar en ambiente local

### Requisitos previos

- **Node.js** `v18` o superior (recomendado `v20+`).
- **npm** (incluido con Node.js).
- Conexión a internet activa en el navegador para resolver las librerías cargadas mediante CDN / Import Map.

### Pasos para desarrollo local

1. **Clonar el repositorio e ingresar a la carpeta del proyecto:**

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd <NOMBRE_DE_LA_CARPETA>
   ```

2. **Instalar dependencias de Node.js:**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno (opcional):**

   Por defecto la aplicación corre en el puerto `3000`. Si necesitas ajustar variables de entorno, copia la plantilla base:

   ```bash
   cp .env.example .env
   ```

4. **Iniciar el servidor de desarrollo:**

   ```bash
   npm run dev
   ```

5. **Abrir en el navegador:**

   Ingresa a [http://localhost:3000](http://localhost:3000).

---

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor Express en modo desarrollo con `tsx server.ts` en el puerto `3000` (o `PORT`). |
| `npm run lint` | Ejecuta `scripts/lint-esm.mjs` para verificar la sintaxis de todos los archivos `.js` y `.mjs`. |
| `npm run build` | Genera la carpeta `dist/` copiando los archivos estáticos listos para publicación. |
| `npm start` | Ejecuta el servidor Express (`tsx server.ts`) para servir la aplicación. |

---

## Credenciales y datos de demostración

Al abrir la aplicación en el login, puedes hacer clic en el botón **Use Demo Credentials / Usar credenciales demo** o ingresar manualmente:

- **Correo:** `anya.berry@seemeforward.org`
- **Contraseña:** `SeeMe2026!`

Todos los envíos de notas, costos, cambios de contraseña y lectura de notificaciones se guardan localmente en `localStorage` bajo la clave `smf_demo_db_v1`. Desde la barra superior puedes restablecer los datos iniciales de la demostración en cualquier momento.
