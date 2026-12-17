export class Cita {
    #id;
    #clienteId;
    #servicio;
    #fecha;
    #hora;
    #division;
    #referenciaId;
    #estado;

    constructor({ id, clienteId, servicio, fecha, hora, division = "Gala", referenciaId = "", estado = "PENDIENTE" }) {
        this.#id = id || `CIT-${Date.now().toString(36).toUpperCase()}`;
        this.#clienteId = clienteId;
        this.#servicio = servicio;
        this.#fecha = fecha;
        this.#hora = hora;
        this.#division = division;
        this.#referenciaId = referenciaId;
        this.#estado = estado;
    }

    get id() { return this.#id; }
    get clienteId() { return this.#clienteId; }
    get servicio() { return this.#servicio; }
    get fecha() { return this.#fecha; }
    get hora() { return this.#hora; }
    get division() { return this.#division; }
    get referenciaId() { return this.#referenciaId; }
    get estado() { return this.#estado; }

    cambiarEstado(nuevoEstado) {
        this.#estado = nuevoEstado;
    }

    aJSON() {
        return {
            id: this.#id,
            clienteId: this.#clienteId,
            servicio: this.#servicio,
            fecha: this.#fecha,
            hora: this.#hora,
            division: this.#division,
            referenciaId: this.#referenciaId,
            estado: this.#estado
        };
    }
}
