import { Cita } from "../modelo/Cita.js";

const HORARIOS_DISPONIBLES = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export class VistaSalonPrivado {
    renderizar(contenedor, estado, parametros = {}) {
        const clientes = estado.datos.clientes || [];
        const citas = estado.datos.citas || [];
        const encargos = estado.datos.encargos || [];
        const perfilId = estado.perfilActivoId || (clientes[0]?.id ?? "");

        const hoyISO = new Date().toISOString().split("T")[0];
        const divisionInicial = parametros.division || "Novia";
        const refInicial = parametros.referenciaId || parametros.cotizacionId || "";

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Salón Privado — Citas y Encargos</h2>
                <p>Agenda citas de lunes a sábado (10:00 a 18:00), consulta tu agenda y sigue el avance de confección[cite: 13].</p>
            </header>

            <div class="salon-grid">
                <form id="form-cita" class="panel-formulario" novalidate>
                    <h3>Solicitar cita</h3>

                    <div class="campo-grupo">
                        <label for="cita-cliente">Cliente</label>
                        <select id="cita-cliente">
                            ${clientes.map((c) => `
                                <option value="${c.id}" ${c.id === perfilId ? "selected" : ""}>${c.nombre} (${c.correo})</option>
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
                            <option value="Toma de medidas y tejidos">Toma de medidas y tejidos</option>
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-fecha">Fecha</label>
                        <input type="date" id="cita-fecha" min="${hoyISO}" value="${hoyISO}" />
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-hora">Horario (intervalos de 60 min)</label>
                        <select id="cita-hora">
                            ${HORARIOS_DISPONIBLES.map((h) => `<option value="${h}">${h}</option>`).join("")}
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="cita-ref">Referencia de prenda o cotización (opcional)</label>
                        <input type="text" id="cita-ref" value="${refInicial}" placeholder="Ej. NOV-001 o COT-001" />
                    </div>

                    <div id="cita-errores" class="cot-alertas" role="alert"></div>
                    <button type="submit" class="btn-secundario">Registrar cita</button>
                </form>

                <section class="panel-listado">
                    <h3>Citas registradas (${citas.length})</h3>
                    <div id="lista-citas">
                        ${citas.length === 0 ? `<p class="estado-vacio">No hay citas registradas.</p>` : citas.map((ci) => {
                            const cli = clientes.find((c) => c.id === ci.clienteId);
                            const puedeCancelar = ci.estado === "PENDIENTE" || ci.estado === "CONFIRMADA";
                            return `
                                <article class="tarjeta-item" data-id="${ci.id}">
                                    <div>
                                        <strong>${ci.id}</strong> · <span class="badge-categoria">${ci.estado}</span>
                                        <p><strong>Cliente:</strong> ${cli ? cli.nombre : ci.clienteId}</p>
                                        <p><strong>Fecha y hora:</strong> ${ci.fecha} a las ${ci.hora} (${ci.division})</p>
                                        <p><strong>Servicio:</strong> ${ci.servicio}${ci.referenciaId ? ` · Ref: ${ci.referenciaId}` : ""}</p>
                                    </div>
                                    ${puedeCancelar ? `<button type="button" class="btn-secundario btn-cancelar-cita" data-id="${ci.id}">Cancelar cita</button>` : ""}
                                </article>
                            `;
                        }).join("")}
                    </div>

                    <h3 style="margin-top: 1.5rem;">Encargos en confección (${encargos.length})</h3>
                    <div id="lista-encargos">
                        ${encargos.length === 0 ? `<p class="estado-vacio">No hay encargos activos.</p>` : encargos.map((enc) => {
                            const etapaActual = enc.etapas[enc.indiceEtapaActual] || "Finalizado";
                            const esTerminal = enc.estado === "ENTREGADO";
                            return `
                                <article class="tarjeta-item">
                                    <div>
                                        <strong>${enc.id}</strong> · Cotización: ${enc.cotizacionId}
                                        <p><strong>Etapa actual:</strong> ${etapaActual} (${enc.progresoPorcentaje}%)</p>
                                        <p><strong>Entrega estimada:</strong> ${enc.fechaEstimada} · <strong>Estado:</strong> ${enc.estado}</p>
                                        <p><small>Historial: ${(enc.historial || []).join(" → ")}</small></p>
                                    </div>
                                    ${!esTerminal ? `<button type="button" class="btn-secundario btn-avanzar-encargo" data-id="${enc.id}">Avanzar etapa</button>` : `<span class="badge-categoria">Entregado</span>`}
                                </article>
                            `;
                        }).join("")}
                    </div>
                </section>
            </div>
        `;

        const formCita = contenedor.querySelector("#form-cita");
        formCita.addEventListener("submit", (e) => {
            e.preventDefault();
            const clienteId = contenedor.querySelector("#cita-cliente").value;
            const division = contenedor.querySelector("#cita-division").value;
            const servicio = contenedor.querySelector("#cita-servicio").value;
            const fecha = contenedor.querySelector("#cita-fecha").value;
            const hora = contenedor.querySelector("#cita-hora").value;
            const referenciaId = contenedor.querySelector("#cita-ref").value.trim();
            const erroresBox = contenedor.querySelector("#cita-errores");

            const errores = [];
            if (!clienteId) errores.push("Selecciona un cliente.");
            if (!fecha) errores.push("Selecciona una fecha.");
            if (!HORARIOS_DISPONIBLES.includes(hora)) errores.push("Selecciona un horario válido entre 10:00 y 17:00.");

            if (fecha) {
                const fechaObj = new Date(`${fecha}T12:00:00`);
                const diaSemana = fechaObj.getDay(); // 0 = domingo
                if (diaSemana === 0) {
                    errores.push("El atelier atiende de lunes a sábado; selecciona otro día.");
                }
                const hoyLocal = new Date().toISOString().split("T")[0];
                if (fecha < hoyLocal) {
                    errores.push("No se permiten fechas pasadas.");
                }
            }

            const ocupada = (estado.datos.citas || []).some(
                (c) => c.fecha === fecha && c.hora === hora && (c.estado === "PENDIENTE" || c.estado === "CONFIRMADA")
            );
            if (ocupada) {
                errores.push(`Ya existe una cita activa en el horario ${fecha} a las ${hora}.`);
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

            const nuevasCitas = [...(estado.datos.citas || []), nuevaCita];
            estado.actualizarDatos({ citas: nuevasCitas });
            estado.notificar(`Cita ${nuevaCita.id} registrada en estado PENDIENTE para ${fecha} ${hora}.`, "exito");
        });

        contenedor.querySelectorAll(".btn-cancelar-cita").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                const cita = (estado.datos.citas || []).find((c) => c.id === id);
                if (!cita) return;
                cita.cambiarEstado("CANCELADA");
                estado.actualizarDatos({ citas: [...estado.datos.citas] });
                estado.notificar(`Cita ${id} cancelada; el horario queda disponible.`, "info");
            });
        });

        contenedor.querySelectorAll(".btn-avanzar-encargo").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                const enc = (estado.datos.encargos || []).find((item) => item.id === id);
                if (!enc) return;
                if (enc.avanzarEtapa()) {
                    estado.actualizarDatos({ encargos: [...estado.datos.encargos] });
                    estado.notificar(`Encargo ${id} actualizado (${enc.progresoPorcentaje}%).`, "exito");
                }
            });
        });
    }
}
