// =============================================================================
// CONFIGURACIÓN GLOBAL Y ESTILOS
// =============================================================================

// Mapeo de categorías a colores e imágenes.
// Vive en data/config/usos.json y se carga con fetch en cargarDatos().
// `let` porque empieza vacío y se llena cuando llega el archivo.
let CATEGORY_CONFIG = [];

// Estilo de respaldo si una categoría no coincide con ninguna keyword.
// También viene del JSON; este valor inicial es solo un fallback por si
// el archivo de config no lo trajera.
let DEFAULT_STYLE = { color: '#CCCCCC', img: 'images/default.jpg' };

// =============================================================================
// INICIALIZACIÓN DEL MAPA
// =============================================================================

var map = L.map('map', {
    zoomControl: false,
    maxZoom: 28,
    minZoom: 14
}).fitBounds([[-2.908626027397235, -79.04784062706698], [-2.8875146284421516, -79.01489480969526]]);

var hash = new L.Hash(map);
map.attributionControl.setPrefix(' <a href="https://leafletjs.com">Leaflet</a> &middot');
var autolinker = new Autolinker({ truncate: { length: 30, location: 'smart' } });

L.control.zoom({ position: 'topleft' }).addTo(map);

// Capa Base (CartoDB Light)
map.createPane('pane_Positronretina_0');
map.getPane('pane_Positronretina_0').style.zIndex = 400;
var layer_Positronretina_0 = L.tileLayer('https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png', {
    pane: 'pane_Positronretina_0',
    opacity: 1.0,
    attribution: '<a href="https://cartodb.com/basemaps/">Map tiles by CartoDB</a>, Data by OSM.',
    minZoom: 1,
    maxZoom: 28,
    minNativeZoom: 5,
    maxNativeZoom: 20
});
map.addLayer(layer_Positronretina_0);

// =============================================================================
// GESTOR DE INTERACCIÓN (compartido con mapa-fotovoltaico vía mapa-core.js)
// -----------------------------------------------------------------------------
// Este mapa selecciona en ROJO y no abre panel lateral: el contenido lo muestra
// el popup de Leaflet (bindPopup). Por eso no pasamos `alSeleccionar`.
// =============================================================================

const gestor = crearGestorInteraccion({
    seleccion: { weight: 3, color: '#ff0000ff', fillOpacity: 0.85 }
    // resaltadoRelleno y resaltadoLinea usan los valores por defecto del core.
});

// =============================================================================
// LÓGICA DE ESTILOS Y POPUPS
// =============================================================================

function getCategorySettings(categoria) {
    if (!categoria) return DEFAULT_STYLE;
    const cat = String(categoria).toLowerCase().trim();

    const found = CATEGORY_CONFIG.find(conf =>
        conf.keywords.some(keyword => cat.includes(keyword))
    );
    return found || DEFAULT_STYLE;
}

function style_CATEGORIAS_4(feature) {
    var settings = getCategorySettings(feature.properties.CAT_GENERA);
    return {
        pane: 'pane_CATEGORIAS_4',
        opacity: 1,
        color: 'rgba(35,35,35,1.0)',
        weight: 1.0,
        fill: true,
        fillOpacity: 0.7,
        fillColor: settings.color,
        interactive: true
    };
}

function createPopupContent(props) {
    var titulo = props.CAT_GENERA || 'Sin Información';
    var actividadPB = props.ACT_PB || 'Sin información';
    var settings = getCategorySettings(props.CAT_GENERA);

    return `
        <div style="min-width: 250px; padding: 10px; font-family: 'Roboto', sans-serif;">
            <div style="background: linear-gradient(135deg, rgba(98, 119, 112) 0%, rgba(98, 119, 112) 100%);
                        padding: 15px; border-radius: 8px 8px 0 0; margin: -10px -10px 15px -10px;">
                <h3 style="margin: 0; color: white; font-size: 1.2rem; font-weight: 700;">${titulo}</h3>
            </div>
            <img src="${settings.img}" alt="${titulo}"
                 style="width: 100%; height: auto; border-radius: 8px; margin-bottom: 15px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.1);"
                 onerror="this.onerror=null; this.src='images/default.jpg';">
            <div style="background: #f8fafc; padding: 12px; border-radius: 6px; border-left: 4px solid rgb(238 211 168);">
                <p style="margin: 0; color: #64748b; font-size: 0.85rem; font-weight: 500; text-transform: uppercase;">
                    Actividad Principal
                </p>
                <p style="margin: 5px 0 0 0; color: #1e293b; font-size: 1rem; font-weight: 600;">
                    ${actividadPB}
                </p>
            </div>
        </div>
    `;
}

// =============================================================================
// LEYENDA DINÁMICA (data-driven)
// -----------------------------------------------------------------------------
// Antes la leyenda estaba escrita a mano en el HTML, duplicando los colores
// del JSON. Ahora se GENERA desde CATEGORY_CONFIG: una sola fuente de verdad.
// =============================================================================

function renderLeyenda() {
    const contenedor = document.getElementById('legendUsosItems');
    if (!contenedor) return; // por si la página no tiene leyenda

    contenedor.innerHTML = ''; // limpiar por si se re-renderiza

    CATEGORY_CONFIG.forEach(categoria => {
        // <div class="legend-usos-item">
        const item = document.createElement('div');
        item.className = 'legend-usos-item';

        // <span class="legend-usos-color"> con el color de la categoría
        const color = document.createElement('span');
        color.className = 'legend-usos-color';
        color.style.backgroundColor = categoria.color;

        // <span class="legend-usos-label"> con el nombre presentable.
        // textContent (y no innerHTML) porque es TEXTO: inmune a inyecciones.
        const label = document.createElement('span');
        label.className = 'legend-usos-label';
        label.textContent = categoria.label || categoria.keywords[0];

        item.appendChild(color);
        item.appendChild(label);
        contenedor.appendChild(item);
    });
}

// =============================================================================
// CAPA GEOJSON
// =============================================================================

map.createPane('pane_CATEGORIAS_4');
map.getPane('pane_CATEGORIAS_4').style.zIndex = 404;

// Índice CLAVE -> capa, usado por el buscador.
const __claveIndex = new Map();


async function cargarDatos() {
    // 1. Pedir configuración Y datos EN PARALELO (misma técnica que en el
    //    fotovoltaico: Promise.all lanza ambas peticiones a la vez).
    const [respConfig, respDatos] = await Promise.all([
        fetch('../data/config/usos.json'),
        fetch('../data/usos.geojson')
    ]);

    // 2. Convertir ambas respuestas a objetos.
    const config = await respConfig.json();
    const datos = await respDatos.json();

    // 3. Llenar la config ANTES de crear la capa: style_CATEGORIAS_4 y
    //    createPopupContent la consultan por cada polígono que se dibuja.
    CATEGORY_CONFIG = config.mapaUsos.categoryConfig;
    if (config.mapaUsos.defaultStyle) DEFAULT_STYLE = config.mapaUsos.defaultStyle;

    // 3b. Con la config ya en memoria, generamos la leyenda desde los datos.
    //     Una sola fuente de verdad: mapa y leyenda leen del mismo JSON.
    renderLeyenda();

    // 4. Crear la capa. OJO: este mapa NO tiene addGeoJsonLayer (esa función es
    //    del fotovoltaico). Aquí la capa se crea directo con L.geoJson, con la
    //    misma configuración de siempre: estilo por categoría, popup, índice
    //    para el buscador y eventos del gestor compartido.
    const layer_CATEGORIAS_4 = new L.geoJson(datos, {
        interactive: true,
        pane: 'pane_CATEGORIAS_4',
        style: style_CATEGORIAS_4,
        onEachFeature: function (feature, layer) {
            if (feature.properties && feature.properties.CLAVE) {
                __claveIndex.set(String(feature.properties.CLAVE).trim(), layer);
            }
            layer.bindPopup(createPopupContent(feature.properties));

            layer.on({
                mouseover: gestor.resaltar,
                mouseout: gestor.restaurar,
                click: function () { gestor.seleccionar(layer); }
            });
        }
    });

    // 5. Dibujarla y ajustar la vista — DESPUÉS de que los datos llegaron.
    map.addLayer(layer_CATEGORIAS_4);

    const bounds = layer_CATEGORIAS_4.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] });
}

cargarDatos(); // llamarla, si no nunca corre


// =============================================================================
// PANEL LATERAL Y BÚSQUEDA
// =============================================================================

function closeFeaturePanel() {
    var panel = document.getElementById('featurePanel');
    if (panel) panel.classList.add('hidden');
    gestor.limpiarSeleccion();
}

document.addEventListener('DOMContentLoaded', function () {
    // Botón de cerrar panel + tecla Escape
    var btn = document.getElementById('panelCloseBtn');
    if (btn) {
        btn.addEventListener('click', closeFeaturePanel);
        document.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') closeFeaturePanel();
        });
    }

    // Sistema de búsqueda centralizado (buscador.js)
    initSearchSystem(map, __claveIndex, {
        onFound: (layer) => {
            // Lógica específica del mapa de usos: padding simétrico y abrir Popup.
            const b = (typeof layer.getBounds === 'function') ? layer.getBounds() : null;

            if (b && b.isValid()) {
                map.fitBounds(b, { maxZoom: 18, animate: true, padding: [50, 50] });
                setTimeout(() => {
                    layer.fire('click');
                    layer.openPopup(); // Este mapa usa Popups
                }, 300);
            } else {
                layer.fire('click');
                layer.openPopup();
            }
        }
    });
});
