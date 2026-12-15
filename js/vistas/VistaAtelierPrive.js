import { Configuracion, TARIFARIO } from "../modelo/Configuracion.js";
import { Cotizacion } from "../modelo/Cotizacion.js";

const formatoMXN = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
});

export class VistaAtelierPrive {
    #configActual;
    #cotizaciones;

    constructor() {
        this.#configActual = new Configuracion();
        this.#cotizaciones = [];
    }

    renderizar(contenedor, estado, parametros = {}) {
        if (parametros && parametros.prendaCodigo && Array.isArray(estado.datos.prendas)) {
            const encontrada = estado.datos.prendas.find((p) => p.codigo === parametros.prendaCodigo);
            if (encontrada) {
                this.#configActual.establecerBaseDesdePrenda(encontrada);
            }
        }

        if (Array.isArray(estado.datos.cotizaciones) && this.#cotizaciones.length === 0 && estado.datos.cotizaciones.length > 0) {
            this.#cotizaciones = [...estado.datos.cotizaciones];
        }

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Atelier Privé — Configurador y Cotizaciones</h2>
                <p>Diseña desde cero o parte de una prenda existente, revisa el desglose en MXN y guarda tu cotización.</p>
            </header>

            <div class="cotizador-grid">
                <form id="form-cotizador" class="cotizador-form" novalidate>
                    <div class="campo-grupo">
                        <label for="cot-prenda-base">Partir de prenda existente (opcional)</label>
                        <select id="cot-prenda-base">
                            <option value="">— Desde cero —</option>
                            ${(estado.datos.prendas || []).map((p) => `
                                <option value="${p.codigo}" ${this.#configActual.prendaBase?.codigo === p.codigo ? "selected" : ""}>
                                    ${p.codigo} — ${p.nombre} (${p.categoria})
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cot-tipo">Tipo de creación</label>
                        <select id="cot-tipo">
                            ${Object.keys(TARIFARIO.basesPorTipo).map((t) => `
                                <option value="${t}" ${this.#configActual.tipo === t ? "selected" : ""}>${t}</option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cot-silueta">Silueta</label>
                        <select id="cot-silueta">
                            ${["Princesa", "Sirena", "Línea A", "Entallada"].map((s) => `
                                <option value="${s}" ${this.#configActual.silueta === s ? "selected" : ""}>${s}</option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cot-tejido">Tejido principal</label>
                        <select id="cot-tejido">
                            ${Object.keys(TARIFARIO.suplementosTejido).map((tej) => `
                                <option value="${tej}" ${this.#configActual.tejido === tej ? "selected" : ""}>${tej}</option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cot-color">Color</label>
                        <input type="text" id="cot-color" value="${this.#configActual.color}" placeholder="Ej. Marfil Imperial" />
                    </div>

                    <fieldset class="campo-grupo">
                        <legend>Detalles y complementos</legend>
                        ${Object.keys(TARIFARIO.extras).map((ex) => {
                            const marcado = this.#configActual.extras.includes(ex) ? "checked" : "";
                            return `
                                <label class="check-item">
                                    <input type="checkbox" name="cot-extra" value="${ex}" ${marcado} />
                                    <span>${ex} (${formatoMXN.format(TARIFARIO.extras[ex].precio)})</span>
                                </label>
                            `;
                        }).join("")}
                    </fieldset>

                    <div class="campo-grupo">
                        <label for="cot-confeccion">Confección</label>
                        <select id="cot-confeccion">
                            ${Object.keys(TARIFARIO.confeccion).map((c) => `
                                <option value="${c}" ${this.#configActual.confeccion === c ? "selected" : ""}>${c}</option>
                            `).join("")}
                        </select>
                    </div>

                    <div id="cot-medidas-box" class="medidas-grid ${this.#configActual.confeccion === "A medida" ? "" : "oculto"}">
                        <div class="campo-grupo">
                            <label for="cot-busto">Busto (cm)</label>
                            <input type="number" id="cot-busto" min="40" max="200" value="${this.#configActual.medidas.busto}" />
                        </div>
                        <div class="campo-grupo">
                            <label for="cot-cintura">Cintura (cm)</label>
                            <input type="number" id="cot-cintura" min="40" max="200" value="${this.#configActual.medidas.cintura}" />
                        </div>
                        <div class="campo-grupo">
                            <label for="cot-cadera">Cadera (cm)</label>
                            <input type="number" id="cot-cadera" min="40" max="200" value="${this.#configActual.medidas.cadera}" />
                        </div>
                    </div>

                    <div class="campo-grupo">
                        <label for="cot-cliente">Nombre del cliente</label>
                        <input type="text" id="cot-cliente" placeholder="Nombre completo del cliente" />
                    </div>

                    <div id="cot-alertas" class="cot-alertas" role="alert"></div>

                    <div class="cot-acciones-form">
                        <button type="submit" class="btn-secundario">Guardar cotización</button>
                        <button type="button" id="btn-reiniciar-cot" class="btn-secundario">Reiniciar borrador</button>
                    </div>
                </form>

                <aside class="cotizador-resumen">
                    <div id="cot-preview" class="cot-preview"></div>
                    <div id="cot-desglose" class="cot-desglose"></div>
                </aside>
            </div>

            <section class="cotizaciones-guardadas">
                <h3>Cotizaciones guardadas (<span id="cot-total-guardadas">${this.#cotizaciones.length}</span>)</h3>
                <div id="lista-cotizaciones"></div>
            </section>
        `;

        this.#enlazarEventos(contenedor, estado);
        this.#actualizarResumenVisual(contenedor);
        this.#renderizarListaCotizaciones(contenedor, estado);
    }

    #leerFormulario(contenedor) {
        const extrasMarcados = Array.from(contenedor.querySelectorAll('input[name="cot-extra"]:checked'))
            .map((el) => el.value);

        const confeccion = contenedor.querySelector("#cot-confeccion").value;
        contenedor.querySelector("#cot-medidas-box").classList.toggle("oculto", confeccion !== "A medida");

        const avisos = this.#configActual.actualizarSeleccion({
            tipo: contenedor.querySelector("#cot-tipo").value,
            silueta: contenedor.querySelector("#cot-silueta").value,
            tejido: contenedor.querySelector("#cot-tejido").value,
            color: contenedor.querySelector("#cot-color").value,
            extras: extrasMarcados,
            confeccion,
            medidas: {
                busto: Number(contenedor.querySelector("#cot-busto").value),
                cintura: Number(contenedor.querySelector("#cot-cintura").value),
                cadera: Number(contenedor.querySelector("#cot-cadera").value)
            }
        });

        // Sincronizar checkboxes y selects si algún extra incompatible fue retirado
        const checkboxes = contenedor.querySelectorAll('input[name="cot-extra"]');
        for (const cb of checkboxes) {
            cb.checked = this.#configActual.extras.includes(cb.value);
        }
        contenedor.querySelector("#cot-silueta").value = this.#configActual.silueta;

        this.#mostrarAlertas(contenedor, avisos, "aviso");
        this.#actualizarResumenVisual(contenedor);
    }

    #mostrarAlertas(contenedor, mensajes, tipo = "error") {
        const box = contenedor.querySelector("#cot-alertas");
        if (!mensajes || mensajes.length === 0) {
            box.innerHTML = "";
            return;
        }
        box.innerHTML = mensajes.map((m) => `<p class="alerta-${tipo}">${m}</p>`).join("");
    }

    #actualizarResumenVisual(contenedor) {
        const d = this.#configActual.calcularDesglose();
        const preview = contenedor.querySelector("#cot-preview");
        const desgloseBox = contenedor.querySelector("#cot-desglose");

        preview.innerHTML = `
            <h3>Vista previa de diseño</h3>
            <p><strong>Tipo:</strong> ${this.#configActual.tipo} | <strong>Silueta:</strong> ${this.#configActual.silueta}</p>
            <p><strong>Tejido:</strong> ${this.#configActual.tejido} | <strong>Color:</strong> ${this.#configActual.color}</p>
            <p><strong>Extras:</strong> ${this.#configActual.extras.length ? this.#configActual.extras.join(", ") : "Ninguno"}</p>
        `;

        desgloseBox.innerHTML = `
            <h3>Desglose estimado</h3>
            <ul>
                <li><span>Precio base (${this.#configActual.tipo}):</span><strong>${formatoMXN.format(d.precioBase)}</strong></li>
                <li><span>Suplemento tejido${d.tejidoYaIncluido ? " (incluido)" : ""}:</span><strong>${formatoMXN.format(d.suplementoTejido)}</strong></li>
                <li><span>Extras (${d.detallesExtras.length}):</span><strong>${formatoMXN.format(d.totalExtras)}</strong></li>
                <li><span>Confección (${this.#configActual.confeccion}):</span><strong>${formatoMXN.format(d.costoConfeccion)}</strong></li>
            </ul>
            <div class="cot-total">
                <span>Total estimado:</span>
                <strong>${formatoMXN.format(d.totalMXN)} MXN</strong>
            </div>
        `;
    }

    #renderizarListaCotizaciones(contenedor, estado) {
        const listaEl = contenedor.querySelector("#lista-cotizaciones");
        const contadorEl = contenedor.querySelector("#cot-total-guardadas");
        contadorEl.textContent = String(this.#cotizaciones.length);

        if (this.#cotizaciones.length === 0) {
            listaEl.innerHTML = `<p class="estado-vacio">Aún no has guardado cotizaciones en esta sesión.</p>`;
            return;
        }

        listaEl.innerHTML = this.#cotizaciones.map((cot) => `
            <article class="tarjeta-cotizacion" data-id="${cot.id}">
                <div class="cot-cabecera">
                    <strong>${cot.id}</strong> — <span>${cot.cliente}</span> <small>(${cot.fecha})</small>
                </div>
                <p>${cot.configuracion.tipo} · Silueta ${cot.configuracion.silueta} · ${cot.configuracion.tejido} · ${cot.configuracion.color}</p>
                <p><strong>Total: ${formatoMXN.format(cot.totalMXN)} MXN</strong></p>
                <div class="cot-acciones-item">
                    <button type="button" class="btn-secundario btn-duplicar" data-id="${cot.id}">Duplicar como borrador</button>
                    <button type="button" class="btn-secundario btn-cita" data-id="${cot.id}">Solicitar cita</button>
                </div>
            </article>
        `).join("");

        listaEl.querySelectorAll(".btn-duplicar").forEach((btn) => {
            btn.addEventListener("click", () => {
                const orig = this.#cotizaciones.find((c) => c.id === btn.dataset.id);
                if (!orig) return;
                this.#configActual = orig.configuracion.clonar();
                this.renderizar(contenedor, estado);
                estado.notificar(`Cotización ${orig.id} cargada como borrador.`, "info");
            });
        });

        listaEl.querySelectorAll(".btn-cita").forEach((btn) => {
            btn.addEventListener("click", () => {
                estado.establecerVista("salon-privado", { cotizacionId: btn.dataset.id });
            });
        });
    }

    #enlazarEventos(contenedor, estado) {
        const form = contenedor.querySelector("#form-cotizador");
        const selectBase = contenedor.querySelector("#cot-prenda-base");
        const btnReiniciar = contenedor.querySelector("#btn-reiniciar-cot");

        selectBase.addEventListener("change", () => {
            const codigo = selectBase.value;
            if (!codigo) {
                this.#configActual.limpiarPrendaBase();
                this.#actualizarResumenVisual(contenedor);
                return;
            }
            const prenda = (estado.datos.prendas || []).find((p) => p.codigo === codigo);
            if (prenda) {
                const avisos = this.#configActual.establecerBaseDesdePrenda(prenda);
                contenedor.querySelector("#cot-tipo").value = this.#configActual.tipo;
                contenedor.querySelector("#cot-silueta").value = this.#configActual.silueta;
                contenedor.querySelector("#cot-tejido").value = this.#configActual.tejido;
                contenedor.querySelector("#cot-color").value = this.#configActual.color;
                this.#mostrarAlertas(contenedor, avisos, "aviso");
                this.#actualizarResumenVisual(contenedor);
            }
        });

        ["#cot-tipo", "#cot-silueta", "#cot-tejido", "#cot-color", "#cot-confeccion", "#cot-busto", "#cot-cintura", "#cot-cadera"]
            .forEach((sel) => {
                contenedor.querySelector(sel).addEventListener("change", () => this.#leerFormulario(contenedor));
            });

        contenedor.querySelectorAll('input[name="cot-extra"]').forEach((cb) => {
            cb.addEventListener("change", () => this.#leerFormulario(contenedor));
        });

        btnReiniciar.addEventListener("click", () => {
            if (window.confirm("¿Deseas reiniciar la configuración actual a su estado inicial?")) {
                this.#configActual = new Configuracion();
                this.renderizar(contenedor, estado);
                estado.notificar("Borrador reiniciado.", "info");
            }
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            this.#leerFormulario(contenedor);

            const validacion = this.#configActual.validar();
            const cliente = contenedor.querySelector("#cot-cliente").value.trim();
            const errores = [...validacion.errores];
            if (!cliente) {
                errores.push("Ingresa el nombre del cliente antes de guardar la cotización.");
            }

            if (errores.length > 0) {
                this.#mostrarAlertas(contenedor, errores, "error");
                return;
            }

            const nuevaCotizacion = new Cotizacion({
                cliente,
                configuracion: this.#configActual
            });

            this.#cotizaciones.unshift(nuevaCotizacion);
            estado.actualizarDatos({ cotizaciones: [...this.#cotizaciones] });
            this.#mostrarAlertas(contenedor, [], "error");
            this.#renderizarListaCotizaciones(contenedor, estado);
            estado.notificar(`Cotización ${nuevaCotizacion.id} guardada para ${cliente}.`, "exito");
        });
    }
}