export class Cliente {
    #id;
    #nombre;
    #correo;
    #telefono;
    #favoritos;

    constructor({ id, nombre, correo, telefono = "", favoritos = [] }) {
        if (!id || !String(id).trim()) throw new Error("El ID del cliente es obligatorio.");
        if (!nombre || !String(nombre).trim()) throw new Error("El nombre del cliente es obligatorio.");
        if (!correo || !String(correo).includes("@")) throw new Error("El correo del cliente no es válido.");

        this.#id = String(id).trim();
        this.#nombre = String(nombre).trim();
        this.#correo = String(correo).trim().toLowerCase();
        this.#telefono = String(telefono).trim();
        this.#favoritos = Array.isArray(favoritos) ? [...new Set(favoritos)] : [];
    }

    get id() { return this.#id; }
    get nombre() { return this.#nombre; }
    get correo() { return this.#correo; }
    get telefono() { return this.#telefono; }
    get favoritos() { return [...this.#favoritos]; }

    agregarFavorito(codigoPrenda) {
        if (!codigoPrenda || this.#favoritos.includes(codigoPrenda)) return false;
        this.#favoritos.push(codigoPrenda);
        return true;
    }

    quitarFavorito(codigoPrenda) {
        const previo = this.#favoritos.length;
        this.#favoritos = this.#favoritos.filter((c) => c !== codigoPrenda);
        return this.#favoritos.length !== previo;
    }

    aJSON() {
        return {
            id: this.#id,
            nombre: this.#nombre,
            correo: this.#correo,
            telefono: this.#telefono,
            favoritos: [...this.#favoritos]
        };
    }
}
