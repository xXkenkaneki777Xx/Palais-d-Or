export class Encargo {
    #id;
    #cotizacionId;
    #clienteId;
    #fechaEstimada;
    #etapas;
    #indiceEtapaActual;
    #estado;
    #historial;

    constructor({
        id,
        cotizacionId,
        clienteId,
        fechaEstimada,
        etapas = ["Consulta", "Patronaje", "Confección", "Prueba", "Entrega"],
        indiceEtapaActual = 0,
        estado = "EN_PROCESO",
        historial = []
    }) {
        this.#id = id || `ENC-${Date.now().toString(36).toUpperCase()}`;
        this.#cotizacionId = cotizacionId;
        this.#clienteId = clienteId;
        this.#fechaEstimada = fechaEstimada;
        this.#etapas = [...etapas];
        this.#indiceEtapaActual = Math.min(Math.max(0, Number(indiceEtapaActual) || 0), this.#etapas.length - 1);
        this.#estado = estado;
        this.#historial = Array.isArray(historial) ? [...historial] : [];
    }

    get id() { return this.#id; }
    get cotizacionId() { return this.#cotizacionId; }
    get clienteId() { return this.#clienteId; }
    get fechaEstimada() { return this.#fechaEstimada; }
    get etapas() { return [...this.#etapas]; }
    get indiceEtapaActual() { return this.#indiceEtapaActual; }
    get estado() { return this.#estado; }
    get historial() { return [...this.#historial]; }

    get progresoPorcentaje() {
        if (this.#estado === "ENTREGADO") return 100;
        return Math.round(((this.#indiceEtapaActual + 1) / this.#etapas.length) * 100);
    }

    avanzarEtapa() {
        if (this.#estado === "ENTREGADO" || this.#indiceEtapaActual >= this.#etapas.length - 1) {
            return false;
        }
        this.#indiceEtapaActual += 1;
        const etapa = this.#etapas[this.#indiceEtapaActual];
        if (this.#indiceEtapaActual === this.#etapas.length - 1) {
            this.#estado = "ENTREGADO";
        }
        this.#historial.push(`Avanzó a etapa: ${etapa}`);
        return true;
    }

    retrocederEtapa() {
        if (this.#indiceEtapaActual <= 0) {
            return false;
        }
        this.#indiceEtapaActual -= 1;
        this.#estado = "EN_PROCESO";
        const etapa = this.#etapas[this.#indiceEtapaActual];
        this.#historial.push(`Retrocedió a etapa: ${etapa}`);
        return true;
    }

    aJSON() {
        return {
            id: this.#id,
            cotizacionId: this.#cotizacionId,
            clienteId: this.#clienteId,
            fechaEstimada: this.#fechaEstimada,
            etapas: [...this.#etapas],
            indiceEtapaActual: this.#indiceEtapaActual,
            estado: this.#estado,
            historial: [...this.#historial]
        };
    }
}
