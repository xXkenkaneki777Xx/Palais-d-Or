export class Coleccion {
    #id;
    #nombre;
    #division;
    #activa;

    constructor({ id, nombre, division, activa = true }) {
        if (!id || !String(id).trim()) throw new Error("El ID de la colección es obligatorio.");
        if (!nombre || !String(nombre).trim()) throw new Error("El nombre de la colección es obligatorio.");
        this.#id = String(id).trim();
        this.#nombre = String(nombre).trim();
        this.#division = division || "Gala";
        this.#activa = Boolean(activa);
    }

    get id() { return this.#id; }
    get nombre() { return this.#nombre; }
    get division() { return this.#division; }
    get activa() { return this.#activa; }

    establecerActiva(activa) {
        this.#activa = Boolean(activa);
    }

    aJSON() {
        return {
            id: this.#id,
            nombre: this.#nombre,
            division: this.#division,
            activa: this.#activa
        };
    }
}
