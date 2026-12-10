export function crearTarjetaPrenda(prenda) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-prenda";
    tarjeta.dataset.codigo = prenda.codigo;

    const precioFormateado = new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0
    }).format(prenda.precioMXN);

    const claseEstado = prenda.disponible ? "badge-disponible" : "badge-agotado";
    const textoEstado = prenda.disponible ? "Disponible" : "Bajo pedido";
    tarjeta.innerHTML = `
        <div class="tarjeta-imagen-contenedor">
            <img src="${prenda.imagen}" alt="${prenda.nombre} - ${prenda.categoria}" loading="lazy">
            <span class="badge-categoria">${prenda.categoria}</span>
            <span class="badge-estado ${claseEstado}">${textoEstado}</span>
        </div>
        <div class="tarjeta-cuerpo">
            <div class="tarjeta-meta">
                <span class="tarjeta-codigo">${prenda.codigo}</span>
                <span class="tarjeta-coleccion">${prenda.coleccion}</span>
            </div>
            <h3 class="tarjeta-titulo">${prenda.nombre}</h3>
            <ul class="tarjeta-specs">
                <li><strong>Silueta:</strong> ${prenda.silueta}</li>
                <li><strong>Tejido:</strong> ${prenda.material}</li>
                <li><strong>Color:</strong> ${prenda.color}</li>
            </ul>
            <div class="tarjeta-pie">
                <span class="tarjeta-precio">${precioFormateado}</span>
                <div class="tarjeta-acciones">
                    <button type="button" class="btn-secundario btn-ver-ficha" data-codigo="${prenda.codigo}">
                        Ver ficha
                    </button>
                    <button type="button" class="btn-favorito" aria-label="Guardar en favoritos" data-codigo="${prenda.codigo}">
                        &#9825;
                    </button>
                </div>
            </div>
        </div>
    `;

    return tarjeta;
}