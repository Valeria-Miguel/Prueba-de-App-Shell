# App Shell PWA - TAREA 3

## Descripción
Aplicación Web Progresiva (PWA) que implementa un app shell funcional con menú principal, encabezado, pie de página y una vista de contenido dinámico (lista de tareas simulada). Con modo offline mediante Service Worker y almacenamiento local en IndexedDB.

![Vista del App Shell](./totos/pwa.png)

### Características 
- **App Shell**: Incluye un encabezado fijo con logo y título, un menú de navegación, una sección principal con tareas en formato de tarjetas, y un pie de página.
- **Service Worker**: Uso de Workbox para cachear recursos estáticos (HTML, JS, CSS, íconos) y el archivo de datos simulados (`tasks.json`), permitiendo funcionamiento offline.
- **Manifiesto**: Configurado con íconos, nombre, colores, y orientación para instalación como PWA.
- **Contenido Dinámico**: Carga tareas simuladas desde `public/data/tasks.json`, las fusiona con tareas existentes en IndexedDB, y permite agregar nuevas tareas, incluso offline.
- **Diseño Responsivo**: Usa flexbox y grid para adaptarse a dispositivos móviles y de escritorio.
- **Documentación**: Código organizado con comentarios y un README

## Configuración
Sigue estos pasos para configurar y ejecutar el proyecto:

1. **Clona el repositorio**:
   ```bash
   git clone <url-del-repositorio>
   cd app-shell
   ```
2. **Instala dependencias**:
   ```bash
   npm install
   ```
   Asegúrate de tener Node.js (v22.19.0 o superior) instalado.
3. **Ejecuta en modo desarrollo**:
   ```bash
   npm start
   ```
   Abre `http://localhost:3000` en tu navegador.
4. **Ejecuta en modo producción**:
   ```bash
   npm run build
   npm run build-sw
   npm run serve
   ```
   Abre `http://localhost:5000`. Requiere instalar `serve`:
   ```bash
   npm install serve --save-dev
   ```


## Arquitectura
- **Frontend**:
  - Desarrollado con **React** usando Create React App.
  - Componentes: `App.js` (App Shell y lógica principal), `SplashScreen` (pantalla de carga).
  - Diseño responsivo con **flexbox** (layout principal) y **grid** (tarjetas de tareas).
- **Service Worker**:
  - Usa **Workbox** para cachear recursos estáticos y `public/data/tasks.json`.
  - Configurado en `workbox-config.js` para precachear HTML, JS, CSS, íconos, y JSON.
- **Almacenamiento**:
  - **IndexedDB** (`todo-db`) para almacenar tareas simuladas y nuevas.
  - Tareas cargadas desde `public/data/tasks.json` y fusionadas con datos existentes.
- **Manifiesto**:
  - `public/manifest.json` configura la PWA con íconos, nombre, colores, y orientación.
- **Contenido Dinámico**:
  - Tareas simuladas en `public/data/tasks.json`.
  - Soporte para agregar tareas nuevas, guardadas en IndexedDB y mostradas como tarjetas.
- **Modo Offline**:
  - El Service Worker cachea el App Shell y `tasks.json`.
  - IndexedDB permite cargar y agregar tareas sin conexión.


## Cómo Probar Sin Conexión
1. Accede a http://localhost:3000 (desarrollo) o http://localhost:5000 (producción).
2. Agrega tareas; se guardan en IndexedDB.
3. Desactiva internet (DevTools > Network > Offline).
4. Recarga: El app shell (header, menú, footer) y las tareas cargan desde caché/IndexedDB.
5. En DevTools > **Application** > **IndexedDB** > `todo-db` > `tasks`, confirma que todas las tareas están guardadas.
6. Agrega una tarea en modo offline se guarda en IndexedDB y aparece en la vista.

![Vista de tareas guardadas en IndexedDB ](./totos/todo-db.png)

7. Y por ultimo en DevTools > **Application** > **Cache Storage** > `workbox-precache-v2...`, confirma que los recursos (`index.html`, JS, CSS, `tasks.json`) están cacheados.

![Vista de html js css cacheados ](./totos/cache-storage.png)

## Código Organizado
- `src/App.js`: Lógica principal y app shell.
- `src/serviceWorkerRegistration.js`: Registro del Service Worker.
- `public/manifest.json`: Configuración PWA.
- `workbox-config.js`: Configuración de Workbox.
- Código comentado para claridad.

### Instalación como PWA
1. Abre la app en Chrome.
2. Haz clic en el menú > **Instalar PWA Act**.

## Archivos Clave
- **`src/App.js`**:
  - Contiene la lógica principal, App Shell (header, nav, main, footer), y carga de tareas.
  - Usa `fetch` para cargar `tasks.json` y `idb` para IndexedDB.
  - Muestra tareas como tarjetas responsivas con grid.
  - Incluye comentarios explicativos.
- **`src/serviceWorkerRegistration.js`**:
  - Registra el Service Worker generado por Workbox.
  - Copiado de TAREA 1, sin modificaciones.
- **`public/manifest.json`**:
  - Configura la PWA con íconos (`favicon.ico`, `logo192.png`, `logo512.png`), nombre, colores, y orientación.
- **`public/data/tasks.json`**:
  - Contiene tareas simuladas para contenido dinámico.
  - Cacheado por el Service Worker para modo offline.
- **`workbox-config.js`**:
  - Configura Workbox para cachear recursos estáticos y `tasks.json`.
- **`src/index.js`**:
  - Punto de entrada de React, renderiza `App` y registra el Service Worker.