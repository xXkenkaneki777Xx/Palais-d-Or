import { Prenda, PrendaNovia, PrendaQuinceanera } from "../modelo/Prenda.js";

function leerArchivoComoDataURL(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => resolve(String(lector.result || ""));
        lector.onerror = () => reject(new Error("No se pudo leer la imagen seleccionada."));
        lector.readAsDataURL(archivo);
    });
}

export class VistaBackstage {
    #imagenPendienteDataURL;

    constructor() {
        this.#imagenPendienteDataURL = "";
    }

    renderizar(contenedor, estado) {
        const prendas = estado.datos.prendas || [];
        const colecciones = estado.datos.colecciones || [];
        const citas = estado.datos.citas || [];
        const cotizaciones = estado.datos.cotizaciones || [];
        const encargos = estado.datos.encargos || [];

        const prendasActivas = prendas.filter((p) => p.activa !== false);
        const fotoActual = this.#imagenPendienteDataURL || "recursos/imagenes/v1.jpeg";

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Backstage — Administración e Integridad</h2>
                <p>Gestión de catálogo, carga de fotografías y reglas de integridad referencial.</p>
            </header>

            <section class="kpis-backstage">
                <div class="tarjeta-item"><strong>Prendas activas:</strong> ${prendasActivas.length} / ${prendas.length}</div>
                <div class="tarjeta-item"><strong>Colecciones:</strong> ${colecciones.length}</div>
                <div class="tarjeta-item"><strong>Citas:</strong> ${citas.length}</div>
                <div class="tarjeta-item"><strong>Cotizaciones:</strong> ${cotizaciones.length}</div>
                <div class="tarjeta-item"><strong>Encargos:</strong> ${encargos.length}</div>
            </section>

            <div id="backstage-mensajes" class="cot-alertas" role="alert"></div>

            <section class="bloque-espacio">
                <h3>Alta de nueva prenda</h3>
                <form id="form-alta-prenda" class="form-alta-prenda" novalidate>
                    <div class="form-inline-grid">
                        <input type="text" id="nueva-codigo" placeholder="Código (ej. GAL-099)" required />
                        <input type="text" id="nueva-nombre" placeholder="Nombre del diseño" required />
                        <select id="nueva-categoria">
                            <option value="Gala">Gala</option>
                            <option value="Novia">Novia</option>
                            <option value="XV años">XV años</option>
                        </select>
                        <select id="nueva-coleccion">
                            ${colecciones.map((c) => `<option value="${c.id}" data-nombre="${c.nombre}">${c.nombre} (${c.division})</option>`).join("")}
                        </select>
                        <input type="text" id="nueva-material" placeholder="Tejido principal" value="Satén duquesa" />
                        <input type="text" id="nueva-color" placeholder="Color" value="Oro Antiguo" />
                        <select id="nueva-silueta">
                            <option value="Princesa">Princesa</option>
                            <option value="Sirena">Sirena</option>
                            <option value="Línea A">Línea A</option>
                            <option value="Entallada">Entallada</option>
                        </select>
                        <input type="number" id="nueva-precio" placeholder="Precio MXN" min="100" value="25000" />
                    </div>

                    <div class="subida-foto-box">
                        <div class="campo-grupo">
                            <label for="nueva-foto">Fotografía del diseño</label>
                            <input type="file" id="nueva-foto" accept="image/*" />
                        </div>
                        <img id="preview-foto-prenda" src="${fotoActual}" alt="Vista previa del diseño" class="preview-foto-prenda" />
                    </div>

                    <button type="submit" class="btn-secundario">Agregar prenda</button>
                </form>
            </section>

            <section class="bloque-espacio">
                <h3>Prendas registradas (${prendas.length})</h3>
                <div class="lista-admin">
                    ${prendas.map((p) => `
                        <div class="tarjeta-item fila-admin">
                            <div class="fila-admin-info">
                                <img src="${p.imagen}" alt="${p.nombre}" class="miniatura-admin" />
                                <div>
                                    <strong>${p.codigo}</strong> — ${p.nombre} (${p.categoria} · ${p.coleccion})
                                    · <span>${p.activa !== false ? "Activa" : "Desactivada"}</span>
                                </div>
                            </div>
                            <div class="acciones-fila">
                                <button type="button" class="btn-secundario btn-toggle-prenda" data-codigo="${p.codigo}">
                                    ${p.activa !== false ? "Desactivar" : "Activar"}
                                </button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </section>

            <section class="bloque-espacio">
                <h3>Colecciones e integridad referencial</h3>
                <div class="lista-admin">
                    ${colecciones.map((col) => {
                        const usadasActivas = prendasActivas.filter((p) => p.coleccionId === col.id).length;
                        return `
                            <div class="tarjeta-item fila-admin">
                                <div>
                                    <strong>${col.id}</strong> — ${col.nombre} (${col.division})
                                    · <small>${usadasActivas} prenda(s) activa(s)</small>
                                </div>
                                <button type="button" class="btn-secundario btn-eliminar-col" data-id="${col.id}">
                                    Eliminar colección
                                </button>
                            </div>
                        `;
                    }).join("")}
                </div>
            </section>
        `;

        const msgBox = contenedor.querySelector("#backstage-mensajes");
        const mostrarError = (texto) => {
            msgBox.innerHTML = `<p class="alerta-error">${texto}</p>`;
        };

        const inputFoto = contenedor.querySelector("#nueva-foto");
        const imgPreview = contenedor.querySelector("#preview-foto-prenda");

        inputFoto.addEventListener("change", async (e) => {
            const archivo = e.target.files?.[0];
            if (!archivo) {
                this.#imagenPendienteDataURL = "";
                imgPreview.src = "recursos/imagenes/v1.jpeg";
                return;
            }
            if (!archivo.type.startsWith("image/")) {
                mostrarError("Selecciona un archivo de imagen válido (JPG, PNG o WEBP).");
                inputFoto.value = "";
                return;
            }
            try {
                const dataUrl = await leerArchivoComoDataURL(archivo);
                this.#imagenPendienteDataURL = dataUrl;
                imgPreview.src = dataUrl;
                msgBox.innerHTML = "";
            } catch (err) {
                mostrarError(err.message);
            }
        });

        contenedor.querySelector("#form-alta-prenda").addEventListener("submit", (e) => {
            e.preventDefault();
            const codigo = contenedor.querySelector("#nueva-codigo").value.trim().toUpperCase();
            const nombre = contenedor.querySelector("#nueva-nombre").value.trim();
            const categoria = contenedor.querySelector("#nueva-categoria").value;
            const selectCol = contenedor.querySelector("#nueva-coleccion");
            const coleccionId = selectCol.value;
            const coleccionNombre = selectCol.selectedOptions[0]?.dataset.nombre || "";
            const material = contenedor.querySelector("#nueva-material").value.trim() || "Satén duquesa";
            const color = contenedor.querySelector("#nueva-color").value.trim() || "Marfil Imperial";
            const silueta = contenedor.querySelector("#nueva-silueta").value;
            const precioMXN = Number(contenedor.querySelector("#nueva-precio").value);

            if (!codigo || !nombre) {
                mostrarError("El código y el nombre de la prenda son obligatorios.");
                return;
            }
            if ((estado.datos.prendas || []).some((p) => p.codigo.toUpperCase() === codigo)) {
                mostrarError(`Ya existe una prenda con el código "${codigo}". No se permiten códigos duplicados.`);
                return;
            }
            if (Number.isNaN(precioMXN) || precioMXN <= 0) {
                mostrarError("El precio en MXN debe ser mayor a cero.");
                return;
            }

            try {
                const datosPrenda = {
                    codigo,
                    nombre,
                    imagen: this.#imagenPendienteDataURL || "recursos/imagenes/v1.jpeg",
                    categoria,
                    coleccionId,
                    coleccion: coleccionNombre,
                    material,
                    color,
                    silueta,
                    precioMXN,
                    disponible: true,
                    activa: true
                };
                const nuevaPrenda = categoria === "Novia"
                    ? new PrendaNovia(datosPrenda)
                    : categoria === "XV años"
                        ? new PrendaQuinceanera(datosPrenda)
                        : new Prenda(datosPrenda);

                this.#imagenPendienteDataURL = "";
                estado.actualizarDatos({ prendas: [...estado.datos.prendas, nuevaPrenda] });
                estado.notificar(`Prenda ${codigo} agregada al catálogo.`, "exito");
            } catch (err) {
                mostrarError(err.message);
            }
        });

        contenedor.querySelectorAll(".btn-toggle-prenda").forEach((btn) => {
            btn.addEventListener("click", () => {
                const cod = btn.dataset.codigo;
                const prenda = (estado.datos.prendas || []).find((p) => p.codigo === cod);
                if (!prenda) return;
                prenda.alternarActiva(prenda.activa === false);
                estado.actualizarDatos({ prendas: [...estado.datos.prendas] });
                estado.notificar(`Estado de ${cod} actualizado.`, "info");
            });
        });

        contenedor.querySelectorAll(".btn-eliminar-col").forEach((btn) => {
            btn.addEventListener("click", () => {
                const colId = btn.dataset.id;
                const tienePrendasActivas = (estado.datos.prendas || []).some(
                    (p) => p.activa !== false && p.coleccionId === colId
                );
                if (tienePrendasActivas) {
                    mostrarError(`No se puede eliminar la colección ${colId} porque tiene prendas activas asociadas.`);
                    return;
                }
                if (!window.confirm(`¿Confirmas eliminar la colección ${colId}?`)) return;
                const restantes = (estado.datos.colecciones || []).filter((c) => c.id !== colId);
                estado.actualizarDatos({ colecciones: restantes });
                estado.notificar(`Colección ${colId} eliminada.`, "info");
            });
        });
    }
}
