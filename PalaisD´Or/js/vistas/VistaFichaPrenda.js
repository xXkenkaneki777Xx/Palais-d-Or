export class VistaFichaPrenda {
    renderizar(contenedor, estado, parametros = {}) {
        const codigo = parametros.codigo || "";
        const prenda = (estado.datos.prendas || []).find((p) => p.codigo === codigo);

        if (!prenda) {
            contenedor.innerHTML = `
                <header class="cabecera-vista">
                    <h2>Prenda no encontrada</h2>
                    <p>No se encontró el diseño solicitado (${codigo || "sin código"}).</p>
                </header>
                <button type="button" class="btn-secundario" id="btn-volver-ficha">Volver</button>
            `;
            contenedor.querySelector("#btn-volver-ficha").addEventListener("click", () => {
                estado.establecerVista(estado.contextoAnterior?.vista || "maison");
            });
            return;
        }

        const clienteActivo = (estado.datos.clientes || []).find((c) => c.id === estado.perfilActivoId) || null;
        const esFavorita = clienteActivo ? clienteActivo.favoritos.includes(prenda.codigo) : false;

        const precioMXN = new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN",
            maximumFractionDigits: 0
        }).format(prenda.precioMXN);

        const atributosExtra = [];
        if (prenda.largoCola) atributosExtra.push(`<li><strong>Cola:</strong> ${prenda.largoCola}</li>`);
        if (typeof prenda.incluyeVelo === "boolean") {
            atributosExtra.push(`<li><strong>Velo incluido:</strong> ${prenda.incluyeVelo ? "Sí" : "No"}</li>`);
        }
        if (prenda.estiloFalda) atributosExtra.push(`<li><strong>Falda:</strong> ${prenda.estiloFalda}</li>`);
        if (typeof prenda.incluyeTocaduria === "boolean") {
            atributosExtra.push(`<li><strong>Tocado incluido:</strong> ${prenda.incluyeTocaduria ? "Sí" : "No"}</li>`);
        }

        contenedor.innerHTML = `
            <div class="ficha-barra-superior">
                <button type="button" class="btn-secundario" id="btn-volver-ficha">&larr; Regresar</button>
                <span class="tarjeta-codigo">Código: ${prenda.codigo}</span>
            </div>

            <article class="ficha-detalle">
                <div class="ficha-galeria">
                    <img src="${prenda.imagen}" alt="${prenda.nombre} - vista principal" class="ficha-img-principal">
                    <img src="${prenda.imagen}" alt="${prenda.nombre} - detalle de confección" class="ficha-img-secundaria">
                </div>

                <div class="ficha-info">
                    <span class="badge-categoria">${prenda.categoria}</span>
                    <h2>${prenda.nombre}</h2>
                    <p class="ficha-precio">${precioMXN} MXN</p>

                    <ul class="tarjeta-specs">
                        <li><strong>Colección:</strong> ${prenda.coleccion}</li>
                        <li><strong>Silueta:</strong> ${prenda.silueta}</li>
                        <li><strong>Tejido:</strong> ${prenda.material}</li>
                        <li><strong>Color:</strong> ${prenda.color}</li>
                        <li><strong>Disponibilidad:</strong> ${prenda.disponible ? "Disponible en atelier" : "Bajo pedido"}</li>
                        ${atributosExtra.join("")}
                    </ul>

                    <div class="ficha-acciones">
                        <button type="button" class="btn-secundario" id="btn-fav-ficha">
                            ${esFavorita ? "Quitar de favoritos" : "Añadir a favoritos"}
                        </button>
                        <button type="button" class="btn-secundario" id="btn-cotizar-ficha">
                            Personalizar / Cotizar
                        </button>
                        <button type="button" class="btn-secundario" id="btn-cita-ficha">
                            Solicitar cita
                        </button>
                    </div>
                </div>
            </article>
        `;

        contenedor.querySelector("#btn-volver-ficha").addEventListener("click", () => {
            const destinoPrevio = estado.contextoAnterior?.vista || "maison";
            estado.establecerVista(destinoPrevio === "ficha-prenda" ? "maison" : destinoPrevio);
        });

        contenedor.querySelector("#btn-fav-ficha").addEventListener("click", () => {
            if (!clienteActivo) {
                estado.notificar("Selecciona un perfil de cliente en la barra superior para gestionar favoritos.", "aviso");
                return;
            }
            if (clienteActivo.favoritos.includes(prenda.codigo)) {
                clienteActivo.quitarFavorito(prenda.codigo);
                estado.notificar(`"${prenda.nombre}" se quitó de los favoritos de ${clienteActivo.nombre}.`, "info");
            } else {
                clienteActivo.agregarFavorito(prenda.codigo);
                estado.notificar(`"${prenda.nombre}" se añadió a los favoritos de ${clienteActivo.nombre}.`, "exito");
            }
            estado.actualizarDatos({ clientes: [...estado.datos.clientes] });
        });

        contenedor.querySelector("#btn-cotizar-ficha").addEventListener("click", () => {
            estado.establecerVista("atelier-prive", { prendaCodigo: prenda.codigo });
        });

        contenedor.querySelector("#btn-cita-ficha").addEventListener("click", () => {
            estado.establecerVista("salon-privado", {
                division: prenda.categoria,
                referenciaId: prenda.codigo
            });
        });
    }
}
