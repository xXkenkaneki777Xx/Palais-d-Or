export const TARIFARIO = Object.freeze({
    basesPorTipo: {
        "Gala": 16000,
        "Novia": 22000,
        "XV años": 18000
    },
    suplementosTejido: {
        "Satén duquesa": 0,
        "Terciopelo de seda": 3200,
        "Encaje Chantilly y tul": 4500,
        "Organza satinada y bordado": 4500
    },
    extras: {
        "Bordado en hilo dorado": { precio: 3500, siluetasIncompatibles: [] },
        "Pedrería y cristales": { precio: 4500, siluetasIncompatibles: [] },
        "Sobrefalda desmontable": { precio: 3800, siluetasIncompatibles: ["Sirena"] },
        "Tiara o tocado real": { precio: 1800, siluetasIncompatibles: [] }
    },
    confeccion: {
        "Estándar": 3500,
        "A medida": 5000,
        "Alta costura prioritaria": 7500
    }
});

export class Configuracion {
    #prendaBase;
    #tipo;
    #silueta;
    #tejido;
    #color;
    #extras;
    #confeccion;
    #medidas;

    constructor({
        prendaBase = null,
        tipo = "XV años",
        silueta = "Princesa",
        tejido = "Satén duquesa",
        color = "Marfil Imperial",
        extras = [],
        confeccion = "A medida",
        medidas = { busto: 86, cintura: 68, cadera: 94 }
    } = {}) {
        this.#prendaBase = prendaBase;
        this.#tipo = prendaBase ? prendaBase.categoria : tipo;
        this.#silueta = prendaBase ? prendaBase.silueta : silueta;
        this.#tejido = prendaBase && TARIFARIO.suplementosTejido[prendaBase.material] !== undefined
            ? prendaBase.material
            : tejido;
        this.#color = prendaBase ? prendaBase.color : color;
        this.#extras = Array.isArray(extras) ? [...new Set(extras)] : [];
        this.#confeccion = TARIFARIO.confeccion[confeccion] !== undefined ? confeccion : "A medida";
        this.#medidas = { ...medidas };
    }

    get prendaBase() { return this.#prendaBase; }
    get tipo() { return this.#tipo; }
    get silueta() { return this.#silueta; }
    get tejido() { return this.#tejido; }
    get color() { return this.#color; }
    get extras() { return [...this.#extras]; }
    get confeccion() { return this.#confeccion; }
    get medidas() { return { ...this.#medidas }; }

    establecerBaseDesdePrenda(prenda) {
        const avisos = [];
        this.#prendaBase = prenda || null;
        if (prenda) {
            this.#tipo = prenda.categoria;
            this.#silueta = prenda.silueta;
            this.#color = prenda.color;
            if (TARIFARIO.suplementosTejido[prenda.material] !== undefined) {
                this.#tejido = prenda.material;
            }
            avisos.push(`Base cargada desde ${prenda.nombre} (${prenda.codigo}).`);
        }
        return avisos.concat(this.#depurarExtrasIncompatibles());
    }

    limpiarPrendaBase() {
        this.#prendaBase = null;
    }

    actualizarSeleccion({ tipo, silueta, tejido, color, extras, confeccion, medidas }) {
        const avisos = [];
        if (tipo && TARIFARIO.basesPorTipo[tipo] !== undefined) {
            this.#tipo = tipo;
        }
        if (silueta) {
            this.#silueta = silueta;
        }
        if (tejido && TARIFARIO.suplementosTejido[tejido] !== undefined) {
            this.#tejido = tejido;
        }
        if (typeof color === "string" && color.trim()) {
            this.#color = color.trim();
        }
        if (Array.isArray(extras)) {
            this.#extras = [...new Set(extras)];
        }
        if (confeccion && TARIFARIO.confeccion[confeccion] !== undefined) {
            this.#confeccion = confeccion;
        }
        if (medidas) {
            this.#medidas = { ...this.#medidas, ...medidas };
        }
        return avisos.concat(this.#depurarExtrasIncompatibles());
    }

    #depurarExtrasIncompatibles() {
        const removidos = [];
        this.#extras = this.#extras.filter((nombreExtra) => {
            const info = TARIFARIO.extras[nombreExtra];
            if (!info) return false;
            const incompatible = Array.isArray(info.siluetasIncompatibles) &&
                info.siluetasIncompatibles.includes(this.#silueta);
            if (incompatible) {
                removidos.push(nombreExtra);
                return false;
            }
            return true;
        });

        if (removidos.length > 0) {
            return [`Se retiraron extras incompatibles con silueta ${this.#silueta}: ${removidos.join(", ")}.`];
        }
        return [];
    }

    validar() {
        const errores = [];
        if (!this.#color || !this.#color.trim()) {
            errores.push("Debes indicar un color para el diseño.");
        }
        if (this.#confeccion === "A medida") {
            const { busto, cintura, cadera } = this.#medidas;
            const validas = [busto, cintura, cadera].every(
                (v) => typeof v === "number" && !Number.isNaN(v) && v >= 40 && v <= 200
            );
            if (!validas) {
                errores.push("Las medidas a medida (busto, cintura y cadera) deben estar entre 40 y 200 cm.");
            }
        }
        return { valido: errores.length === 0, errores };
    }

    calcularDesglose() {
        const precioBase = TARIFARIO.basesPorTipo[this.#tipo] ?? 18000;

        // Si viene de una prenda base con el mismo tejido, no se cobra suplemento adicional
        const tejidoYaIncluido = Boolean(this.#prendaBase && this.#prendaBase.material === this.#tejido);
        const suplementoTejido = tejidoYaIncluido ? 0 : (TARIFARIO.suplementosTejido[this.#tejido] ?? 0);

        const detallesExtras = this.#extras.map((nombre) => {
            const info = TARIFARIO.extras[nombre];
            const precio = info ? info.precio : 0;
            return { nombre, precio };
        });

        const totalExtras = detallesExtras.reduce((acc, item) => acc + item.precio, 0);
        const costoConfeccion = TARIFARIO.confeccion[this.#confeccion] ?? 3500;
        const totalMXN = precioBase + suplementoTejido + totalExtras + costoConfeccion;

        return {
            precioBase,
            suplementoTejido,
            tejidoYaIncluido,
            detallesExtras,
            totalExtras,
            costoConfeccion,
            totalMXN
        };
    }

    clonar() {
        return new Configuracion({
            prendaBase: this.#prendaBase,
            tipo: this.#tipo,
            silueta: this.#silueta,
            tejido: this.#tejido,
            color: this.#color,
            extras: this.#extras,
            confeccion: this.#confeccion,
            medidas: this.#medidas
        });
    }
}