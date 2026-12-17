import { Cita } from "../modelo/Cita.js";
import { Encargo } from "../modelo/Encargo.js";

const HORARIOS_ATELIER = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export class VistaSalonPrivado {
    renderizar(contenedor, estado, parametros = {}) {
        const clientes = estado.datos?.clientes || [];
        const citas = estado.datos?.citas || [];
        const encargos = estado.datos?.encargos || [];
        const clienteSeleccionadoId = estado.perfilActivoId || (clientes[0]?.id ?? "");
        const cotizacionesValidas = (estado.datos?.cotizaciones || []).filter(
            (cot) => cot && typeof cot === "object" && cot.id
        );

        const obtenerMontoCotizacion = (cot) => {
            const monto = Number(cot.totalMXN ?? cot.total ?? cot.desglose?.totalMXN);
            return Number.isNaN(monto) ? 0 : monto;
        };


        const hoyLocal = new Date();
        const hoyISO = `${hoyLocal.getFullYear()}-${String(hoyLocal.getMonth() + 1).padStart(2, "0")}-${String(hoyLocal.getDate()).padStart(2, "0")}`;

        const divisionInicial = parametros?.division || "Novia";
        const refInicial = parametros?.referenciaId || parametros?.cotizacionId || "";

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Salón Privado — Citas y Encargos</h2>
                <p>Agenda citas de lunes a sábado (10:00 a 18:00, bloques de 60 min), administra horarios y gestiona tus encargos.</p>
            </header>

            <div class="salon-grid">
                <form id="form-cita" class="panel-formulario" novalidate>
                    <h3>Solicitar cita en Salón Privado</h3>

                    <div class="campo-grupo">
                        <label for="cita-cliente">Cliente</label>
                        <select id="cita-cliente">
                            ${clientes.map((c) => `
                                <option value="${c.id}" ${c.id === clienteSeleccionadoId ? "selected" : ""}>
                                    ${c.nombre} (${c.correo})
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-division">División</label>
                        <select id="cita-division">
                            <option value="Gala" ${divisionInicial === "Gala" ? "selected" : ""}>Gala</option>
                            <option value="Novia" ${divisionInicial === "Novia" ? "selected" : ""}>Novia</option>
                            <option value="XV años" ${divisionInicial === "XV años" ? "selected" : ""}>XV años</option>
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-servicio">Servicio</label>
                        <select id="cita-servicio">
                            <option value="Prueba y asesoría de alta costura">Prueba y asesoría de alta costura</option>
                            <option value="Consulta de diseño personalizado">Consulta de diseño personalizado</option>
                            <option value="Toma de medidas y selección de tejidos">Toma de medidas y selección de tejidos</option>
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-fecha">Fecha</label>
                        <input type="date" id="cita-fecha" min="${hoyISO}" value="${hoyISO}" />
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-hora">Horario disponible</label>
                        <select id="cita-hora">
                            ${HORARIOS_ATELIER.map((h) => `<option value="${h}">${h} hrs</option>`).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-ref">Referencia de diseño o cotización (opcional)</label>
                        <input type="text" id="cita-ref" value="${refInicial}" placeholder="Ej. NOV-001 o COT-001" />
                    </div>

                    <div id="cita-errores" class="cot-alertas" role="alert"></div>
                    <button type="submit" class="btn-secundario">Registrar cita</button>
                </form>

                <section class="panel-listado">
                    <h3>Citas registradas (${citas.length})</h3>
                    <div id="lista-citas">
                        ${citas.length === 0
                ? `<p class="estado-vacio">No hay citas registradas todavía.</p>`
                : citas.map((ci) => {
                    const cli = clientes.find((c) => c.id === ci.clienteId);
                    const puedeCancelar = ci.estado === "PENDIENTE" || ci.estado === "CONFIRMADA";
                    return `
                                    <article class="tarjeta-item" data-id="${ci.id}">
                                        <div class="tarjeta-item-cabecera">
                                            <strong>${ci.id}</strong>
                                            <span class="badge-estado-cita estado-${String(ci.estado).toLowerCase()}">${ci.estado}</span>
                                        </div>
                                        <p><strong>Cliente:</strong> ${cli ? cli.nombre : ci.clienteId}</p>
                                        <p><strong>Fecha y hora:</strong> ${ci.fecha} a las ${ci.hora} hrs · <strong>División:</strong> ${ci.division}</p>
                                        <p><strong>Servicio:</strong> ${ci.servicio}${ci.referenciaId ? ` · <strong>Ref:</strong> ${ci.referenciaId}` : ""}</p>
                                        ${puedeCancelar
                            ? `<div class="cot-acciones-item">
                                                <button type="button" class="btn-secundario btn-cancelar-cita" data-id="${ci.id}">Cancelar cita</button>
                                               </div>`
                            : ""
                        }
                                    </article>
                                `;
                }).join("")
            }
                    </div>

                    <h3 style="margin-top: 1.5rem;">Encargos en confección (${encargos.length})</h3>

                    <form id="form-nuevo-encargo" class="panel-formulario" style="margin-bottom: 1rem;" novalidate>
                        <h4>Crear nuevo encargo</h4>
                        <div class="campo-grupo">
                            <label for="enc-cotizacion">Cotización vinculada</label>
                            <select id="enc-cotizacion">
    ${cotizacionesValidas.length === 0
                ? `<option value="COT-001">COT-001 — Cotización principal</option>`
                : cotizacionesValidas.map((cot) => {
                    const nombreCliente = cot.cliente || "Cliente sin especificar";
                    const totalFormateado = obtenerMontoCotizacion(cot).toLocaleString("es-MX");
                    return `<option value="${cot.id}">${cot.id} — ${nombreCliente} ($${totalFormateado} MXN)</option>`;
                }).join("")
            }
</select>
                        </div>

                        <div class="campo-grupo">
                            <label for="enc-cliente">Cliente</label>
                            <select id="enc-cliente">
                                ${clientes.map((c) => `
                                    <option value="${c.id}" ${c.id === clienteSeleccionadoId ? "selected" : ""}>
                                        ${c.nombre}
                                    </option>
                                `).join("")}
                            </select>
                        </div>

                        <div class="campo-grupo">
                            <label for="enc-fecha">Entrega estimada</label>
                            <input type="date" id="enc-fecha" value="${hoyISO}" />
                        </div>

                        <button type="submit" class="btn-secundario">Registrar encargo</button>
                    </form>

                    <div id="lista-encargos">
                        ${encargos.length === 0
                ? `<p class="estado-vacio">No hay encargos registrados.</p>`
                : encargos.map((enc) => {
                    const etapas = enc.etapas || ["Consulta", "Patronaje", "Confección", "Prueba", "Entrega"];
                    const idx = enc.indiceEtapaActual ?? 0;
                    const etapaActual = etapas[idx] || "Finalizado";
                    const esTerminal = enc.estado === "ENTREGADO";
                    const puedeRetroceder = idx > 0 && typeof enc.retrocederEtapa === "function";
                    const porcentaje = typeof enc.progresoPorcentaje === "number"
                        ? enc.progresoPorcentaje
                        : Math.round(((idx + 1) / etapas.length) * 100);

                    return `
                                    <article class="tarjeta-item" data-id="${enc.id}">
                                        <div class="tarjeta-item-cabecera">
                                            <strong>${enc.id}</strong>
                                            <span class="badge-categoria">${enc.estado}</span>
                                        </div>
                                        <p><strong>Cotización vinculada:</strong> ${enc.cotizacionId} · <strong>Entrega estimada:</strong> ${enc.fechaEstimada}</p>
                                        <p><strong>Etapa actual:</strong> ${etapaActual} (${porcentaje}%)</p>
                                        <div class="barra-progreso-wrap" aria-label="Progreso del encargo ${porcentaje}%">
                                            <div class="barra-progreso-relleno" style="width: ${porcentaje}%;"></div>
                                        </div>
                                        <p class="historial-encargo"><strong>Historial:</strong> ${(enc.historial || []).join(" → ")}</p>
                                        <div class="cot-acciones-item">
                                            ${puedeRetroceder
                            ? `<button type="button" class="btn-secundario btn-retroceder-encargo" data-id="${enc.id}">Retroceder etapa</button>`
                            : ""
                        }
                                            ${!esTerminal
                            ? `<button type="button" class="btn-secundario btn-avanzar-encargo" data-id="${enc.id}">Avanzar etapa</button>`
                            : `<span class="badge-disponible badge-estado-inline">Entrega completada</span>`
                        }
                                        </div>
                                    </article>
                                `;
                }).join("")
            }
                    </div>
                </section>
            </div>
        `;

        const selectCliente = contenedor.querySelector("#cita-cliente");
        if (selectCliente) {
            selectCliente.addEventListener("change", (e) => {
                estado.establecerPerfilActivo(e.target.value);
            });
        }

        const formCita = contenedor.querySelector("#form-cita");
        if (formCita) {
            formCita.addEventListener("submit", (e) => {
                e.preventDefault();
                const clienteId = selectCliente.value;
                const division = contenedor.querySelector("#cita-division").value;
                const servicio = contenedor.querySelector("#cita-servicio").value;
                const fecha = contenedor.querySelector("#cita-fecha").value;
                const hora = contenedor.querySelector("#cita-hora").value;
                const referenciaId = contenedor.querySelector("#cita-ref").value.trim();
                const erroresBox = contenedor.querySelector("#cita-errores");

                const errores = [];
                if (!clienteId) errores.push("Selecciona un cliente.");
                if (!fecha) errores.push("Selecciona una fecha.");
                if (!HORARIOS_ATELIER.includes(hora)) errores.push("Selecciona un horario válido entre 10:00 y 17:00.");

                if (fecha) {
                    const fechaObj = new Date(`${fecha}T12:00:00`);
                    if (fechaObj.getDay() === 0) {
                        errores.push("El salón privado atiende de lunes a sábado; selecciona otro día.");
                    }
                    const ahora = new Date();
                    const hoyStr = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
                    if (fecha < hoyStr) {
                        errores.push("No se permiten fechas pasadas.");
                    }
                }

                const ocupada = (estado.datos.citas || []).some(
                    (c) => c.fecha === fecha && c.hora === hora && (c.estado === "PENDIENTE" || c.estado === "CONFIRMADA")
                );
                if (ocupada) {
                    errores.push(`Ya existe una cita activa en el horario ${fecha} a las ${hora} hrs.`);
                }

                if (errores.length > 0) {
                    erroresBox.innerHTML = errores.map((err) => `<p class="alerta-error">${err}</p>`).join("");
                    return;
                }

                erroresBox.innerHTML = "";
                const nuevaCita = new Cita({
                    clienteId,
                    servicio,
                    fecha,
                    hora,
                    division,
                    referenciaId,
                    estado: "PENDIENTE"
                });

                estado.establecerPerfilActivo(clienteId);
                estado.actualizarDatos({ citas: [...(estado.datos.citas || []), nuevaCita] });
                estado.notificar(`Cita ${nuevaCita.id} registrada en estado PENDIENTE para ${fecha} a las ${hora}.`, "exito");
            });
        }

        const formEncargo = contenedor.querySelector("#form-nuevo-encargo");
        if (formEncargo) {
            formEncargo.addEventListener("submit", (e) => {
                e.preventDefault();
                const cotizacionId = contenedor.querySelector("#enc-cotizacion").value || "COT-001";
                const clienteId = contenedor.querySelector("#enc-cliente").value;
                const fechaEstimada = contenedor.querySelector("#enc-fecha").value || hoyISO;

                const nuevoEncargo = new Encargo({
                    cotizacionId,
                    clienteId,
                    fechaEstimada,
                    indiceEtapaActual: 0,
                    estado: "EN_PROCESO",
                    historial: [`Encargo creado vinculado a ${cotizacionId}`]
                });

                estado.establecerPerfilActivo(clienteId);
                estado.actualizarDatos({ encargos: [...(estado.datos.encargos || []), nuevoEncargo] });
                estado.notificar(`Encargo ${nuevoEncargo.id} creado en etapa Consulta.`, "exito");
            });
        }

        contenedor.querySelectorAll(".btn-cancelar-cita").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                const cita = (estado.datos.citas || []).find((c) => c.id === id);
                if (!cita) return;
                cita.cambiarEstado("CANCELADA");
                estado.actualizarDatos({ citas: [...estado.datos.citas] });
                estado.notificar(`Cita ${id} cancelada; el horario quedó disponible.`, "info");
            });
        });

        contenedor.querySelectorAll(".btn-avanzar-encargo").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                const enc = (estado.datos.encargos || []).find((item) => item.id === id);
                if (!enc) return;
                if (enc.avanzarEtapa()) {
                    estado.actualizarDatos({ encargos: [...estado.datos.encargos] });
                    estado.notificar(`Encargo ${id} avanzó a "${enc.etapas[enc.indiceEtapaActual]}" (${enc.progresoPorcentaje}%).`, "exito");
                }
            });
        });

        contenedor.querySelectorAll(".btn-retroceder-encargo").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                const enc = (estado.datos.encargos || []).find((item) => item.id === id);
                if (!enc || typeof enc.retrocederEtapa !== "function") return;
                if (enc.retrocederEtapa()) {
                    estado.actualizarDatos({ encargos: [...estado.datos.encargos] });
                    estado.notificar(`Encargo ${id} retrocedió a "${enc.etapas[enc.indiceEtapaActual]}" (${enc.progresoPorcentaje}%).`, "info");
                }
            });
        });
    }
}
