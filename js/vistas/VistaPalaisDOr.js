const formatoMXN = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
});

export class VistaPalaisDOr {
    renderizar(contenedor, estado) {
        const clientes = estado.datos.clientes || [];
        const perfilId = estado.perfilActivoId || (clientes[0]?.id ?? "");
        const cliente = clientes.find((c) => c.id === perfilId) || null;

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Mi Espacio — Experiencia Privada</h2>
                <p>Consulta los favoritos, citas, cotizaciones y encargos correspondientes al perfil seleccionado.</p>
            </header>

            <section class="bloque-espacio selector-espacio-barra">
                <div class="campo-grupo">
                    <label for="mi-espacio-cliente">Seleccionar perfil de cliente</label>
                    <select id="mi-espacio-cliente">
                        ${clientes.map((c) => `
                            <option value="${c.id}" ${cliente && c.id === cliente.id ? "selected" : ""}>
                                ${c.nombre} — ${c.correo}
                            </option>
                        `).join("")}
                    </select>
                </div>
            </section>
        `;

        const selectPerfil = contenedor.querySelector("#mi-espacio-cliente");
        selectPerfil.addEventListener("change", (e) => {
            estado.establecerPerfilActivo(e.target.value);
            this.renderizar(contenedor, estado);
            estado.notificar(`Perfil activo cambiado.`, "info");
        });

        if (!cliente) {
            contenedor.innerHTML += `
                <article class="tarjeta-item">
                    <h3>Sin perfil disponible</h3>
                    <p class="estado-vacio">No hay perfiles de clientes cargados.</p>
                </article>
            `;
            return;
        }

        const prendasMap = new Map((estado.datos.prendas || []).map((p) => [p.codigo, p]));
        const favoritosCliente = (cliente.favoritos || [])
            .map((cod) => prendasMap.get(cod))
            .filter(Boolean);

        const citasCliente = (estado.datos.citas || []).filter((ci) => ci.clienteId === cliente.id);
        const cotizacionesCliente = (estado.datos.cotizaciones || []).filter(
            (cot) => String(cot.cliente).trim().toLowerCase() === cliente.nombre.trim().toLowerCase()
        );
        const encargosCliente = (estado.datos.encargos || []).filter((enc) => enc.clienteId === cliente.id);

        const bloque = document.createElement("div");
        bloque.className = "mi-espacio-grid";

        bloque.innerHTML = `
            <section class="bloque-espacio">
                <h3>Perfil activo: ${cliente.nombre}</h3>
                <p><strong>Correo:</strong> ${cliente.correo} · <strong>Teléfono:</strong> ${cliente.telefono || "No registrado"}</p>
            </section>

            <section class="bloque-espacio">
                <h3>Favoritos (${favoritosCliente.length})</h3>
                ${favoritosCliente.length === 0
                    ? `<p class="estado-vacio">Este perfil aún no tiene prendas guardadas en favoritos.</p>`
                    : `<div class="lista-admin">
                        ${favoritosCliente.map((p) => `
                            <article class="tarjeta-item fila-admin">
                                <div class="fila-admin-info">
                                    <img src="${p.imagen}" alt="${p.nombre}" class="miniatura-admin" />
                                    <div>
                                        <strong>${p.codigo}</strong> — ${p.nombre} (${p.categoria})
                                        <p><strong>Precio:</strong> ${formatoMXN.format(p.precioMXN)} MXN · <strong>Color:</strong> ${p.color}</p>
                                    </div>
                                </div>
                                <div class="acciones-fila">
                                    <button type="button" class="btn-secundario btn-ver-fav" data-codigo="${p.codigo}">Ver ficha</button>
                                    <button type="button" class="btn-secundario btn-quitar-fav" data-codigo="${p.codigo}">Quitar</button>
                                </div>
                            </article>
                        `).join("")}
                    </div>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis citas (${citasCliente.length})</h3>
                ${citasCliente.length === 0
                    ? `<p class="estado-vacio">No hay citas registradas para este perfil.</p>`
                    : `<div class="lista-admin">
                        ${citasCliente.map((ci) => `
                            <article class="tarjeta-item">
                                <div class="tarjeta-item-cabecera">
                                    <strong>${ci.id}</strong>
                                    <span class="badge-estado-cita estado-${String(ci.estado).toLowerCase()}">${ci.estado}</span>
                                </div>
                                <p><strong>Fecha y hora:</strong> ${ci.fecha} a las ${ci.hora} hrs · <strong>División:</strong> ${ci.division}</p>
                                <p><strong>Servicio:</strong> ${ci.servicio}</p>
                            </article>
                        `).join("")}
                    </div>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis cotizaciones (${cotizacionesCliente.length})</h3>
                ${cotizacionesCliente.length === 0
                    ? `<p class="estado-vacio">No hay cotizaciones registradas a nombre de este perfil.</p>`
                    : `<div class="lista-admin">
                        ${cotizacionesCliente.map((cot) => `
                            <article class="tarjeta-item">
                                <div class="tarjeta-item-cabecera">
                                    <strong>${cot.id}</strong>
                                    <span>${cot.fecha}</span>
                                </div>
                                <p>${cot.configuracion?.tipo || ""} · ${cot.configuracion?.silueta || ""} · ${cot.configuracion?.tejido || ""}</p>
                                <p><strong>Total estimado:</strong> ${formatoMXN.format(cot.totalMXN)} MXN</p>
                            </article>
                        `).join("")}
                    </div>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis encargos (${encargosCliente.length})</h3>
                ${encargosCliente.length === 0
                    ? `<p class="estado-vacio">No hay encargos activos para este perfil.</p>`
                    : `<div class="lista-admin">
                        ${encargosCliente.map((enc) => {
                            const etapaActual = enc.etapas[enc.indiceEtapaActual] || "Finalizado";
                            const porcentaje = typeof enc.progresoPorcentaje === "number"
                                ? enc.progresoPorcentaje
                                : Math.round(((enc.indiceEtapaActual + 1) / enc.etapas.length) * 100);
                            return `
                                <article class="tarjeta-item">
                                    <div class="tarjeta-item-cabecera">
                                        <strong>${enc.id}</strong>
                                        <span class="badge-categoria">${enc.estado}</span>
                                    </div>
                                    <p><strong>Etapa actual:</strong> ${etapaActual} (${porcentaje}%) · <strong>Entrega estimada:</strong> ${enc.fechaEstimada}</p>
                                    <div class="barra-progreso-wrap">
                                        <div class="barra-progreso-relleno" style="width: ${porcentaje}%;"></div>
                                    </div>
                                </article>
                            `;
                        }).join("")}
                    </div>`
                }
            </section>
        `;

        contenedor.appendChild(bloque);

        bloque.querySelectorAll(".btn-ver-fav").forEach((btn) => {
            btn.addEventListener("click", () => {
                estado.establecerVista("ficha-prenda", { codigo: btn.dataset.codigo });
            });
        });

        bloque.querySelectorAll(".btn-quitar-fav").forEach((btn) => {
            btn.addEventListener("click", () => {
                cliente.quitarFavorito(btn.dataset.codigo);
                estado.actualizarDatos({ clientes: [...estado.datos.clientes] });
                estado.notificar(`Prenda ${btn.dataset.codigo} eliminada de favoritos.`, "info");
            });
        });
    }
}
