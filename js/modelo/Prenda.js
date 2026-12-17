export class Prenda {
    #codigo;
    #nombre;
    #imagen;
    #categoria;
    #coleccionId;
    #coleccion;
    #material;
    #color;
    #silueta;
    #precioMXN;
    #disponible;
    #activa;

    constructor({
        codigo,
        nombre,
        imagen = "recursos/imagenes/logo.jpeg",
        categoria = "Gala",
        coleccionId = "",
        coleccion = "General",
        material = "Satén duquesa",
        color = "Marfil Imperial",
        silueta = "Princesa",
        precioMXN = 0,
        disponible = true,
        activa = true
    }) {
        if (!codigo || !String(codigo).trim()) {
            throw new Error("El código de la prenda es obligatorio.");
        }
        if (!nombre || !String(nombre).trim()) {
            throw new Error("El nombre de la prenda es obligatorio.");
        }
        const precioNum = Number(precioMXN);
        if (Number.isNaN(precioNum) || precioNum <= 0) {
            throw new Error("El precio en MXN debe ser un número mayor a cero.");
        }

        this.#codigo = String(codigo).trim();
        this.#nombre = String(nombre).trim();
        this.#imagen = imagen || "recursos/imagenes/logo.jpeg";
        this.#categoria = categoria;
        this.#coleccionId = coleccionId;
        this.#coleccion = coleccion;
        this.#material = material;
        this.#color = color;
        this.#silueta = silueta;
        this.#precioMXN = precioNum;
        this.#disponible = Boolean(disponible);
        this.#activa = Boolean(activa);
    }

    get codigo() { return this.#codigo; }
    get nombre() { return this.#nombre; }
    get imagen() { return this.#imagen; }
    get categoria() { return this.#categoria; }
    get coleccionId() { return this.#coleccionId; }
    get coleccion() { return this.#coleccion; }
    get material() { return this.#material; }
    get color() { return this.#color; }
    get silueta() { return this.#silueta; }
    get precioMXN() { return this.#precioMXN; }
    get disponible() { return this.#disponible; }
    get activa() { return this.#activa; }

    alternarActiva(activa) {
        this.#activa = Boolean(activa);
    }

    resumenCatalogo() {
        return `${this.#codigo} · ${this.#nombre} (${this.#categoria})`;
    }

    aJSON() {
        return {
            codigo: this.#codigo,
            nombre: this.#nombre,
            imagen: this.#imagen,
            categoria: this.#categoria,
            coleccionId: this.#coleccionId,
            coleccion: this.#coleccion,
            material: this.#material,
            color: this.#color,
            silueta: this.#silueta,
            precioMXN: this.#precioMXN,
            disponible: this.#disponible,
            activa: this.#activa
        };
    }
}

export class PrendaNovia extends Prenda {
    #largoCola;
    #incluyeVelo;

    constructor(datos = {}) {
        super({ ...datos, categoria: "Novia" });
        this.#largoCola = datos.largoCola || "Capilla";
        this.#incluyeVelo = Boolean(datos.incluyeVelo);
    }

    get largoCola() { return this.#largoCola; }
    get incluyeVelo() { return this.#incluyeVelo; }

    resumenCatalogo() {
        return `${super.resumenCatalogo()} · Cola ${this.#largoCola}${this.#incluyeVelo ? " + Velo" : ""}`;
    }

    aJSON() {
        return {
            ...super.aJSON(),
            largoCola: this.#largoCola,
            incluyeVelo: this.#incluyeVelo
        };
    }
}

export class PrendaQuinceanera extends Prenda {
    #estiloFalda;
    #incluyeTocaduria;

    constructor(datos = {}) {
        super({ ...datos, categoria: "XV años" });
        this.#estiloFalda = datos.estiloFalda || "Volumen imperial";
        this.#incluyeTocaduria = Boolean(datos.incluyeTocaduria);
    }

    get estiloFalda() { return this.#estiloFalda; }
    get incluyeTocaduria() { return this.#incluyeTocaduria; }

    resumenCatalogo() {
        return `${super.resumenCatalogo()} · ${this.#estiloFalda}${this.#incluyeTocaduria ? " + Tocador" : ""}`;
    }

    aJSON() {
        return {
            ...super.aJSON(),
            estiloFalda: this.#estiloFalda,
            incluyeTocaduria: this.#incluyeTocaduria
        };
    }
}
