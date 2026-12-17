export class VistaPalaisDOr {
    renderizar(contenedor, estado) {
        const clienteId = estado.perfilActivoId;
        const cliente = (estado.datos.clientes || []).find((c) => c.id === clienteId) || null;

        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Mi Espacio — Experiencia Privada</h2>
                <p>Consulta tus prendas favoritas, citas, cotizaciones y encargos según el perfil seleccionado[cite: 13].</p>
            </header>
        `;

        if (!cliente) {
            contenedor.innerHTML += `
                <article class="tarjeta-item">
                    <h3>Modo Visitante</h3>
                    <p>Selecciona uno de los perfiles de cliente en la barra superior para ver sus favoritos, citas, cotizaciones y encargos privados.</p>
                </article>
            `;
            return;
        }

        const prendasMap = new Map((estado.datos.prendas || []).map((p) => [p.codigo, p]));
        const favoritosCliente = (cliente.favoritos || []).map((cod) => prendasMap.get(cod)).filter(Boolean);
        const citasCliente = (estado.datos.citas || []).filter((ci) => ci.clienteId === cliente.id);
        const cotizacionesCliente = (estado.datos.cotizaciones || []).filter(
            (cot) => cot.cliente.toLowerCase() === cliente.nombre.toLowerCase()
        );
        const encargosCliente = (estado.datos.encargos || []).filter((enc) => enc.clienteId === cliente.id);

        contenedor.innerHTML += `
            <section class="mi-espacio-resumen">
                <p><strong>Perfil activo:</strong> ${cliente.nombre} (${cliente.correo})</p>
            </section>

            <section class="bloque-espacio">
                <h3>Favoritos (${favoritosCliente.length})</h3>
                ${favoritosCliente.length === 0
                    ? `<p class="estado-vacio">Aún no tienes prendas favoritas en este perfil.</p>`
                    : `<ul>${favoritosCliente.map((p) => `<li><strong>${p.codigo}</strong> — ${p.nombre} (${p.categoria})</li>`).join("")}</ul>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis citas (${citasCliente.length})</h3>
                ${citasCliente.length === 0
                    ? `<p class="estado-vacio">No tienes citas registradas.</p>`
                    : `<ul>${citasCliente.map((ci) => `<li><strong>${ci.id}</strong> · ${ci.fecha} ${ci.hora} · ${ci.servicio} (${ci.estado})</li>`).join("")}</ul>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis cotizaciones (${cotizacionesCliente.length})</h3>
                ${cotizacionesCliente.length === 0
                    ? `<p class="estado-vacio">No hay cotizaciones asociadas a este perfil.</p>`
                    : `<ul>${cotizacionesCliente.map((cot) => `<li><strong>${cot.id}</strong> · ${cot.fecha} · $${Number(cot.totalMXN).toLocaleString("es-MX")} MXN</li>`).join("")}</ul>`
                }
            </section>

            <section class="bloque-espacio">
                <h3>Mis encargos (${encargosCliente.length})</h3>
                ${encargosCliente.length === 0
                    ? `<p class="estado-vacio">No tienes encargos activos.</p>`
                    : `<ul>${encargosCliente.map((enc) => `<li><strong>${enc.id}</strong> · ${enc.estado} · Avance: ${enc.progresoPorcentaje}%</li>`).join("")}</ul>`
                }
            </section>
        `;
    }
}
