const CLAVE_PERFIL_ACTIVO = "maisonElegance.perfilActivo";

export class EstadoAplicacion {
    #vistaActual;
    #contextoAnterior;
    #perfilActivoId;
    #datos;
    #listeners;

    constructor(datosIniciales = {}) {
        this.#vistaActual = "maison";
        this.#contextoAnterior = null;
        this.#perfilActivoId = localStorage.getItem(CLAVE_PERFIL_ACTIVO) || "";
        this.#datos = {
            colecciones: [],
            prendas: [],
            clientes: [],
            citas: [],
            cotizaciones: [],
            encargos: [],
            tecnicas: [],
            eventos: [],
            articulos: [],
            ...datosIniciales
        };
        this.#listeners = new Set();
    }

    get vistaActual() {
        return this.#vistaActual;
    }

    get contextoAnterior() {
        return this.#contextoAnterior;
    }

    get perfilActivoId() {
        return this.#perfilActivoId;
    }

    get datos() {
        return this.#datos;
    }

    suscribir(callback) {
        if (typeof callback === "function") {
            this.#listeners.add(callback);
            return () => this.#listeners.delete(callback);
        }
        return () => {};
    }

    #emitir(evento, payload) {
        for (const cb of this.#listeners) {
            cb(evento, payload, this);
        }
    }

    establecerVista(nuevaVista, contexto = null) {
        if (!nuevaVista) return;
        this.#contextoAnterior = {
            vista: this.#vistaActual,
            ...(contexto || {})
        };
        this.#vistaActual = nuevaVista;
        this.#emitir("vista:cambio", {
            vista: this.#vistaActual,
            contexto: contexto
        });
    }

    establecerPerfilActivo(perfilId) {
        this.#perfilActivoId = perfilId || "";
        try {
            if (this.#perfilActivoId) {
                localStorage.setItem(CLAVE_PERFIL_ACTIVO, this.#perfilActivoId);
            } else {
                localStorage.removeItem(CLAVE_PERFIL_ACTIVO);
            }
        } catch {
            // Ignorar fallos de almacenamiento en modo restringido
        }
        this.#emitir("perfil:cambio", { perfilId: this.#perfilActivoId });
    }

    actualizarDatos(parcialDatos) {
        this.#datos = {
            ...this.#datos,
            ...(parcialDatos || {})
        };
        this.#emitir("datos:actualizados", this.#datos);
    }

    notificar(mensaje, tipo = "info") {
        this.#emitir("mensaje:estado", { mensaje, tipo });
    }
}