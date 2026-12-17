import { Configuracion } from "./Configuracion.js";

export class Cotizacion {
    #id;
    #fecha;
    #cliente;
    #configuracion;
    #desglose;
    #totalMXN;

    constructor({ id, fecha, cliente, configuracion, totalMXN }) {
        if (!cliente || !String(cliente).trim()) {
            throw new Error("El nombre o referencia del cliente es obligatorio para guardar la cotización.");
        }
        if (!configuracion) {
            throw new Error("Se requiere una configuración válida para generar la cotización.");
        }

        this.#id = id || `COT-${Date.now().toString(36).toUpperCase()}`;
        this.#fecha = fecha || new Date().toLocaleDateString("es-MX");
        this.#cliente = String(cliente).trim();

        const instConfig = typeof configuracion.clonar === "function"
            ? configuracion.clonar()
            : new Configuracion(configuracion);

        this.#configuracion = instConfig;
        this.#desglose = this.#configuracion.calcularDesglose();

        const totalGuardado = Number(totalMXN);
        this.#totalMXN = !Number.isNaN(totalGuardado) && totalGuardado > 0
            ? totalGuardado
            : this.#desglose.totalMXN;
    }

    get id() { return this.#id; }
    get fecha() { return this.#fecha; }
    get cliente() { return this.#cliente; }
    get configuracion() { return this.#configuracion; }
    get desglose() { return this.#desglose; }
    get totalMXN() { return this.#totalMXN; }

    aJSON() {
        const base = this.#configuracion.prendaBase;
        return {
            id: this.#id,
            fecha: this.#fecha,
            cliente: this.#cliente,
            totalMXN: this.#totalMXN,
            configuracion: {
                prendaBase: base && typeof base.aJSON === "function" ? base.aJSON() : (base || null),
                tipo: this.#configuracion.tipo,
                silueta: this.#configuracion.silueta,
                tejido: this.#configuracion.tejido,
                color: this.#configuracion.color,
                extras: this.#configuracion.extras,
                confeccion: this.#configuracion.confeccion,
                medidas: this.#configuracion.medidas
            }
        };
    }
}
