// =============================================================================
// mapa-core.js  —  Lógica de interacción compartida entre mapas
// -----------------------------------------------------------------------------
// Antes, mapa-fotovoltaico.js y mapas-uso.js tenían COPIADAS las mismas
// funciones (resaltar al pasar el mouse, marcar el polígono seleccionado, etc.).
// Cada copia usaba variables y colores distintos, así que un arreglo en un mapa
// había que repetirlo a mano en el otro.
//
// Este archivo centraliza esa lógica en UNA sola "fábrica": crearGestorInteraccion().
// Cada mapa la llama con SU configuración (colores, qué hacer al seleccionar) y
// recibe un "gestor" con los manejadores de eventos ya listos.
//
// Se carga con un <script> normal (no hay módulos ES), por eso se expone en
// window al final del archivo.
// =============================================================================

/**
 * Crea un gestor de interacción para un mapa Leaflet con capas GeoJSON.
 *
 * @param {Object} [config]
 * @param {Object} [config.seleccion]        Estilo Leaflet del polígono seleccionado.
 * @param {Object} [config.resaltadoRelleno] Estilo al pasar el mouse sobre un polígono.
 * @param {Object} [config.resaltadoLinea]   Estilo al pasar el mouse sobre una línea.
 * @param {string} [config.claseSeleccion]   Clase CSS que se añade al elemento SVG seleccionado.
 * @param {Function} [config.alSeleccionar]  Callback (layer, feature, titulo) al seleccionar.
 * @returns {Object} gestor con: resaltar, restaurar, seleccionar, limpiarSeleccion, capaSeleccionada
 */
function crearGestorInteraccion(config) {
    config = config || {};

    // Valores por defecto = el comportamiento que ya tenían los dos mapas.
    const estilo = {
        seleccion:        config.seleccion        || { weight: 3, color: '#2563eb', fillOpacity: 0.85 },
        resaltadoRelleno: config.resaltadoRelleno || { fillColor: 'rgba(98, 119, 112)', fillOpacity: 1 },
        resaltadoLinea:   config.resaltadoLinea   || { color: '#ffff00' }
    };
    const claseSeleccion = config.claseSeleccion || 'feature-selected';
    const alSeleccionar  = typeof config.alSeleccionar === 'function' ? config.alSeleccionar : null;

    // Estado privado: qué capa está seleccionada ahora mismo.
    // Vive DENTRO de la fábrica, así cada mapa tiene el suyo sin variables globales.
    let capaSeleccionada = null;

    // ¿La geometría es una línea? (cubre LineString y MultiLineString)
    function esLinea(layer) {
        const tipo = (layer.feature && layer.feature.geometry && layer.feature.geometry.type) || '';
        return tipo.includes('LineString');
    }

    // Devuelve los elementos SVG (<path>) asociados a una capa, para tocar clases CSS.
    function obtenerElementos(layer) {
        const el = (typeof layer.getElement === 'function') ? layer.getElement() : layer._path;
        if (!el) return [];
        if (el.tagName && el.tagName.toLowerCase() === 'g') {
            return Array.from(el.querySelectorAll('path.leaflet-interactive'));
        }
        return [el];
    }

    // Restaura el estilo original de una capa pidiéndoselo a su capa GeoJSON padre.
    function restaurarEstiloBase(layer) {
        if (!layer._eventParents) return;
        Object.values(layer._eventParents).forEach(padre => {
            if (typeof padre.resetStyle === 'function') padre.resetStyle(layer);
        });
    }

    // --- Manejadores que cada mapa engancha a los eventos de Leaflet ---

    // mouseover
    function resaltar(e) {
        if (capaSeleccionada === e.target) return; // no resaltar lo ya seleccionado
        e.target.setStyle(esLinea(e.target) ? estilo.resaltadoLinea : estilo.resaltadoRelleno);
    }

    // mouseout
    function restaurar(e) {
        restaurarEstiloBase(e.target);
        // Si justo era el seleccionado, lo volvemos a marcar (el reset lo borró).
        if (capaSeleccionada === e.target) marcar(capaSeleccionada);
    }

    // Aplica el estilo "seleccionado" a una capa.
    function marcar(layer) {
        if (typeof layer.bringToFront === 'function') layer.bringToFront();
        if (typeof layer.setStyle === 'function') layer.setStyle(estilo.seleccion);
        obtenerElementos(layer).forEach(p => { if (p) p.classList.add(claseSeleccion); });
    }

    // Quita el estilo "seleccionado" de una capa.
    function desmarcar(layer) {
        if (!layer) return;
        restaurarEstiloBase(layer);
        obtenerElementos(layer).forEach(p => { if (p) p.classList.remove(claseSeleccion); });
    }

    // click: selecciona una capa (deseleccionando la anterior) y avisa al mapa.
    function seleccionar(layer, feature, titulo) {
        if (capaSeleccionada && capaSeleccionada !== layer) desmarcar(capaSeleccionada);
        capaSeleccionada = layer;
        marcar(layer);
        if (alSeleccionar) alSeleccionar(layer, feature, titulo);
    }

    // Deselecciona todo (p. ej. al cerrar el panel o pulsar Escape).
    function limpiarSeleccion() {
        if (capaSeleccionada) {
            desmarcar(capaSeleccionada);
            capaSeleccionada = null;
        }
    }

    return {
        resaltar,
        restaurar,
        seleccionar,
        limpiarSeleccion,
        // getter de solo lectura para consultar la capa activa desde fuera
        get capaSeleccionada() { return capaSeleccionada; }
    };
}

// Exponer globalmente para que los <script> de cada mapa puedan usarla.
window.crearGestorInteraccion = crearGestorInteraccion;
