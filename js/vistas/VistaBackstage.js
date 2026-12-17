import { Prenda, PrendaNovia, PrendaQuinceanera } from "../modelo/Prenda.js";

export class VistaBackstage {
    #storageService;

    constructor(storageService) {
        this.#storageService = storageService;
    }

    renderizar(contenedor, estado) {
        const prendas = estado.datos.prendas || [];
        const colecciones = estado.datos.colecciones || [];
        const clientes = estado.datos.clientes || [];
        const citas = estado.datos.citas || [];
        const cotizaciones = estado.datos.cotizaciones || [];
        const encargos = estado.datos.encargos || [];

        const prendasActivas = prendas.filter((p) => p.activa !== false);

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Backstage — Administración e Integridad</h2>
                <p>Gestión de catálogo, reglas de integridad referencial y respaldo de datos[cite: 15].</p>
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
                <form id="form-alta-prenda" class="form-inline-grid" novalidate>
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
                    <button type="submit" class="btn-secundario">Agregar prenda</button>
                </form>
            </section>

            <section class="bloque-espacio">
                <h3>Prendas registradas (${prendas.length})</h3>
                <div class="lista-admin">
                    ${prendas.map((p) => `
                        <div class="tarjeta-item fila-admin">
                            <div>
                                <strong>${p.codigo}</strong> — ${p.nombre} (${p.categoria} · ${p.coleccion})
                                · <span>${p.activa !== false ? "Activa" : "Desactivada"}</span>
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

            <section class="bloque-espacio">
                <h3>Gestión de datos, respaldo JSON y semilla</h3>
                <div class="cot-acciones-form">
                    <button type="button" class="btn-secundario" id="btn-exportar-json">Exportar JSON</button>
                    <label class="btn-secundario" for="input-importar-json" style="cursor:pointer;">Importar JSON</label>
                    <input type="file" id="input-importar-json" accept="application/json" style="display:none;" />
                    <button type="button" class="btn-secundario" id="btn-restablecer-semilla">Restablecer semilla</button>
                </div>
            </section>
        `;

        const msgBox = contenedor.querySelector("#backstage-mensajes");
        const mostrarError = (texto) => {
            msgBox.innerHTML = `<p class="alerta-error">${texto}</p>`;
        };
        const mostrarExito = (texto) => {
            msgBox.innerHTML = `<p class="alerta-aviso">${texto}</p>`;
        };

        // Alta de prenda con validación de código único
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
                    imagen: "recursos/imagenes/v1.jpeg",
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

                estado.actualizarDatos({ prendas: [...estado.datos.prendas, nuevaPrenda] });
                estado.notificar(`Prenda ${codigo} agregada al catálogo.`, "exito");
            } catch (err) {
                mostrarError(err.message);
            }
        });

        // Activar / desactivar prenda (oculta del catálogo público sin romper cotizaciones históricas)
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

        // Eliminación segura de colección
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

        // Exportar JSON
        contenedor.querySelector("#btn-exportar-json").addEventListener("click", () => {
            const respaldo = {
                version: "1.0.0",
                exportadoEn: new Date().toISOString(),
                colecciones: (estado.datos.colecciones || []).map((c) => c.aJSON ? c.aJSON() : c),
                prendas: (estado.datos.prendas || []).map((p) => p.aJSON ? p.aJSON() : p),
                clientes: (estado.datos.clientes || []).map((cl) => cl.aJSON ? cl.aJSON() : cl),
                citas: (estado.datos.citas || []).map((ci) => ci.aJSON ? ci.aJSON() : ci),
                cotizaciones: estado.datos.cotizaciones || [],
                encargos: (estado.datos.encargos || []).map((en) => en.aJSON ? en.aJSON() : en)
            };
            const blob = new Blob([JSON.stringify(respaldo, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const enlace = document.createElement("a");
            enlace.href = url;
            enlace.download = "palais-dor-respaldo.json";
            enlace.click();
            URL.revokeObjectURL(url);
            mostrarExito("Respaldo JSON exportado correctamente.");
        });

        // Importar JSON con validación
        contenedor.querySelector("#input-importar-json").addEventListener("change", async (e) => {
            const archivo = e.target.files?.[0];
            if (!archivo) return;
            try {
                const texto = await archivo.text();
                const parsed = JSON.parse(texto);
                if (!parsed || !Array.isArray(parsed.prendas) || !Array.isArray(parsed.colecciones)) {
                    throw new Error("El archivo JSON no contiene la estructura mínima requerida (prendas y colecciones).");
                }
                if (!window.confirm("¿Deseas reemplazar los datos actuales por el respaldo importado?")) {
                    e.target.value = "";
                    return;
                }
                estado.actualizarDatos(parsed);
                mostrarExito("Respaldo importado y validado correctamente.");
            } catch (err) {
                mostrarError(`Importación rechazada; se conservó el estado previo. Detalle: ${err.message}`);
            } finally {
                e.target.value = "";
            }
        });

        // Restablecer semilla con confirmación
        contenedor.querySelector("#btn-restablecer-semilla").addEventListener("click", async () => {
            if (!window.confirm("¿Deseas restablecer los datos a la semilla original?")) return;
            if (this.#storageService && typeof this.#storageService.restablecerSemilla === "function") {
                const fresca = await this.#storageService.restablecerSemilla("datos/semillas.json");
                estado.actualizarDatos(fresca);
                estado.notificar("Datos restablecidos desde la semilla original.", "info");
            }
        });
    }
}
