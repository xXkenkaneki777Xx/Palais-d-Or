export class GestorVistas {
    #contenedor;
    #estado;
    #vistas;

    constructor(contenedor, estado) {
        if (!contenedor) {
            throw new Error("GestorVistas requiere un elemento contenedor válido.");
        }
        this.#contenedor = contenedor;
        this.#estado = estado;
        this.#vistas = new Map();
    }

    registrar(nombreVista, renderizador) {
        this.#vistas.set(nombreVista, renderizador);
    }

    registrarMapa(mapaVistas) {
        for (const [clave, renderizador] of Object.entries(mapaVistas)) {
            this.registrar(clave, renderizador);
        }
    }

    #actualizarEstadoMenu(vistaActiva) {
        const botones = document.querySelectorAll("nav button[data-vista], .btn-backstage[data-vista]");
        for (const btn of botones) {
            const esActiva = btn.dataset.vista === vistaActiva;
            btn.classList.toggle("is-active", esActiva);
            if (btn.closest("nav")) {
                if (esActiva) {
                    btn.setAttribute("aria-current", "page");
                } else {
                    btn.removeAttribute("aria-current");
                }
            } else {
                btn.setAttribute("aria-pressed", esActiva ? "true" : "false");
            }
        }
    }

    renderizar(nombreVista, parametros = {}) {
        this.#actualizarEstadoMenu(nombreVista);
        this.#contenedor.innerHTML = "";

        const renderizador = this.#vistas.get(nombreVista);

        if (typeof renderizador === "function") {
            renderizador(this.#contenedor, this.#estado, parametros);
        } else if (renderizador && typeof renderizador.renderizar === "function") {
            renderizador.renderizar(this.#contenedor, this.#estado, parametros);
        } else {
            this.#renderizarMarcadorPendiente(nombreVista);
        }

        window.scrollTo({ top: 0, behavior: "instant" });
        this.#contenedor.scrollTop = 0;
    }

    #renderizarMarcadorPendiente(nombreVista) {
        const seccion = document.createElement("article");
        seccion.className = "panel-vista-pendiente";

        const titulo = document.createElement("h2");
        titulo.textContent = `Vista: ${nombreVista}`;

        const desc = document.createElement("p");
        desc.textContent = "Primera revisión del shell SPA activa. Conecta aquí el módulo correspondiente de js/vistas/.";

        seccion.append(titulo, desc);
        this.#contenedor.appendChild(seccion);
    }
}