export class Cotizacion {
    #id;
    #fecha;
    #cliente;
    #configuracion;
    #desglose;
    #totalMXN;

    constructor({ id, fecha, cliente, configuracion }) {
        if (!cliente || !cliente.trim()) {
            throw new Error("El nombre o referencia del cliente es obligatorio para guardar la cotización.");
        }
        if (!configuracion) {
            throw new Error("Se requiere una configuración válida para generar la cotización.");
        }

        this.#id = id || `COT-${Date.now().toString(36).toUpperCase()}`;
        this.#fecha = fecha || new Date().toLocaleDateString("es-MX");
        this.#cliente = cliente.trim();
        this.#configuracion = configuracion.clonar();
        this.#desglose = this.#configuracion.calcularDesglose();
        this.#totalMXN = this.#desglose.totalMXN;
    }

    get id() { return this.#id; }
    get fecha() { return this.#fecha; }
    get cliente() { return this.#cliente; }
    get configuracion() { return this.#configuracion; }
    get desglose() { return this.#desglose; }
    get totalMXN() { return this.#totalMXN; }
}