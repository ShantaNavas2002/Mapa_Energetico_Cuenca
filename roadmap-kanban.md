---

kanban-plugin: board

---

## 📋 Por hacer

- [ ] **Tarea 0 — Higiene del repo**
  📚 Convenciones, portabilidad · ✔️ Carga en Linux sin romper estilos
  - [ ] Borrar `xx.html`
  - [ ] Renombrar `Index.css` → `index.css` y `head-footer.Css` → `head-footer.css` (y sus `<link>`)
  - [ ] Escribir un README de verdad
  - [ ] Agregar `.gitignore`
- [ ] **Tarea 5 — Configuración a `.json`**
  📚 Config as data · ✔️ Cambias un color en el `.json` sin tocar `.js`
  - [ ] `ZONAS` (térmico) → `.json` + fetch
  - [ ] `CATEGORY_CONFIG` (usos) → `.json` + fetch
  - [ ] `pisosColors` (fotovoltaico) → `.json` + fetch
- [ ] **Tarea 6 — Modelar la base de datos (SQL)**
  📚 Modelo relacional, PostGIS · ✔️ Un `SELECT` devuelve un predio con sus consumos
  - [ ] Diseñar tablas: `zonas`, `predios` (geometry), `consumos_mensuales`, `categorias`
- [ ] **Tarea 7 — Cargar los GeoJSON a PostGIS (Supabase)**
  📚 Ingesta/ETL · ✔️ `SELECT count(*) FROM predios` da el número esperado
- [ ] **Tarea 8 — Consumir la API REST de Supabase**
  📚 REST, endpoints, query params · ✔️ El mapa dibuja desde la API; borras los `.geojson` y sigue
- [ ] **Tarea 9 — Primera API con Express**
  📚 Servidor HTTP, rutas · ✔️ `GET /api/predios/:clave` devuelve el predio
- [ ] **Tarea 10 — Mover el cálculo solar al backend**
  📚 Lógica de negocio en servidor · ✔️ Cambias el precio del panel en 1 lugar y todo se actualiza
- [ ] **Tarea 11 — Optimización geoespacial por viewport**
  📚 Consultas espaciales (`ST_Intersects`) · ✔️ Agregas un 4º barrio y el peso inicial NO sube
- [ ] **Tarea 12 — Panel admin + auth + CRUD**
  📚 Autenticación, CRUD, anti-XSS · ✔️ Editas el equipo desde el panel; un `<script>` inyectado se neutraliza
- [ ] **🅿️ Docker (más adelante, NO ahora)**
  Empaquetar app+entorno. Tiene sentido DESPUÉS de la Tarea 9 (cuando exista backend + BD). No aplica al frontend.


## 🔧 En progreso



## ✅ Hecho

- [x] **Tarea 3 — Datos a `.geojson` + `fetch()`**
  📚 async/await, Promise, `.json()`, paso por referencia · ✔️ Verificado: 3 barrios + usos cargan por fetch, 0 errores
  - [x] Crear `totoracocha.geojson`, `primero-mayo.geojson`, `ordonez-laso.geojson`
  - [x] Quitar los `<script>` de datos del HTML
  - [x] Totoracocha por `fetch` (funciona ✅)
  - [x] Primero de Mayo por `fetch` (con `Promise.all`)
  - [x] Ordoñez Laso por `fetch` (con `Promise.all`)
  - [x] Decidir: uno-por-uno vs `Promise.all` → se eligió `Promise.all` ✅
  - [x] Migrar el mapa de usos a `fetch` (verificado ✅)
  - [x] Corregir nombres `'CapaA/B/C'` → nombres reales de los barrios ✅

- [x] **Tarea 1 — Quitar cargas muertas**
  ✔️ Menos MB en Network
  - [x] Quitar `Usos.js` de `mapa-fotovoltaico.html`
  - [x] `chart.js` ya no está en `mapa-usos.html`
- [x] **Tarea 2 — Refactor DRY → `mapa-core.js`**
  📚 Fábrica, closure, callback, config object · ✔️ Verificado en navegador, 0 errores
  - [x] Crear `js/mapa-core.js` con `crearGestorInteraccion()`
  - [x] Fotovoltaico usa el gestor (selección azul)
  - [x] Usos usa el gestor (selección roja) + limpieza de duplicados
  - [x] Cargar `mapa-core.js` en ambos HTML
- [x] **Tarea 4 — Servidor local**
  📚 `file://` vs `http://`, CORS, `localhost`, puerto · ✔️ App abre por `http://localhost:5500`
  - [x] `.claude/launch.json` con `python -m http.server 5500`
  - [x] Probar por `http://localhost:5500`


%% kanban:settings
```
{"kanban-plugin":"board"}
```
%%
