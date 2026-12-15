import { EstadoAplicacion } from "./core/EstadoAplicacion.js";
import { GestorVistas } from "./core/GestorVistas.js";
import { crearTarjetaPrenda } from "./componentes/TarjetaPrenda.js";
import { VistaAtelierPrive } from "./vistas/VistaAtelierPrive.js";

const PRENDAS_PROVISIONALES = [
    {
        codigo: "GAL-001",
        nombre: "Vestido Imperio Nocturno",
        imagen: "recursos/imagenes/v1.jpeg",
        categoria: "Gala",
        coleccion: "Noches de Ópera",
        material: "Terciopelo de seda y bordado dorado",
        color: "Negro Obsidiana / Oro",
        silueta: "Sirena",
        precioMXN: 24567,
        disponible: true
    },
    {
        codigo: "NOV-001",
        nombre: "Vestido Reina de Marfil",
        imagen: "recursos/imagenes/v2.jpeg",
        categoria: "Novia",
        coleccion: "Corte Real",
        material: "Encaje Chantilly y tul sedoso",
        color: "Marfil Imperial",
        silueta: "Princesa",
        precioMXN: 38900,
        disponible: true
    },
    {
        codigo: "XV-001",
        nombre: "Vestido Aurora Imperial",
        imagen: "recursos/imagenes/v3.jpeg",
        categoria: "XV años",
        coleccion: "Jardín de Versalles",
        material: "Organza satinada y pedrería cristal",
        color: "Rosa Champán",
        silueta: "Princesa",
        precioMXN: 31200,
        disponible: true
    },
    {
        codigo: "GAL-002",
        nombre: "Vestido Soberana Aurelia",
        imagen: "recursos/imagenes/v4.jpeg",
        categoria: "Gala",
        coleccion: "Dinastía Dorada",
        material: "Satén duquesa",
        color: "Oro Antiguo",
        silueta: "Línea A",
        precioMXN: 21800,
        disponible: false
    },
    {
        codigo: "NOV-002",
        nombre: "Vestido Duquesa Valois",
        imagen: "recursos/imagenes/v5.jpeg",
        categoria: "Novia",
        coleccion: "Corte Real",
        material: "Crepé de seda y guipur",
        color: "Blanco Perla",
        silueta: "Entallada",
        precioMXN: 34000,
        disponible: true
    },
    {
        codigo: "XV-002",
        nombre: "Vestido Corona Celestial",
        imagen: "recursos/imagenes/v6.jpeg",
        categoria: "XV años",
        coleccion: "Dinastía Dorada",
        material: "Tul bordado con hilo metálico",
        color: "Champán y Oro",
        silueta: "Princesa",
        precioMXN: 35500,
        disponible: true
    }
];

const estado = new EstadoAplicacion({ prendas: PRENDAS_PROVISIONALES });

function renderizarCatalogoProvisional(contenedor, tituloSeccion, subtituloSeccion, filtroCategoria = null) {
    const prendas = filtroCategoria
        ? estado.datos.prendas.filter((p) => p.categoria === filtroCategoria)
        : estado.datos.prendas;

    contenedor.innerHTML = `
        <header class="cabecera-vista">
            <h2>${tituloSeccion}</h2>
            <p>${subtituloSeccion}</p>
            <p class="contador-resultados">Mostrando <strong>${prendas.length}</strong> diseños provisionales</p>
        </header>
        <div class="grid-productos" id="grid-catalogo"></div>
    `;

    const grid = contenedor.querySelector("#grid-catalogo");
    for (const prenda of prendas) {
        grid.appendChild(crearTarjetaPrenda(prenda));
    }
}

function inicializarShell() {
    const contenedor = document.querySelector(".contenedor");
    const contenedorVista = document.getElementById("vista-activa");
    const zonaMensajes = document.getElementById("zona-mensajes");
    const menuPrincipal = document.getElementById("menu-principal");
    const btnToggleMenu = document.getElementById("btn-toggle-menu");
    const selectPerfil = document.getElementById("select-perfil-activo");
    const modal = document.getElementById("modal-general");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal");

    const gestorVistas = new GestorVistas(contenedorVista, estado);
    const vistaAtelierPrive = new VistaAtelierPrive();

    gestorVistas.registrarMapa({
        "maison": (cont) => {
            renderizarCatalogoProvisional(
                cont,
                "Palais d’Or — Colección Destacada",
                "Alta costura especializada en gala, novia y quince años. Vista preliminar del catálogo.",
                null
            );
        },
        "colecciones": (cont) => {
            renderizarCatalogoProvisional(
                cont,
                "Todas las Colecciones",
                "Explora nuestras líneas de Haute Couture, Bridal y Quinceañera.",
                null
            );
        },
        "haute-couture": (cont) => {
            renderizarCatalogoProvisional(
                cont,
                "Haute Couture — Gala",
                "Diseños exclusivos de etiqueta y alfombra roja.",
                "Gala"
            );
        },
        "bridal-couture": (cont) => {
            renderizarCatalogoProvisional(
                cont,
                "Bridal Couture — Novia",
                "Confección nupcial a medida con tejidos nobles.",
                "Novia"
            );
        },
        "quinceanera": (cont) => {
            renderizarCatalogoProvisional(
                cont,
                "Quinceañera Couture — XV años",
                "Creaciones majestuosas para celebraciones de quince años.",
                "XV años"
            );
        },
        "atelier-prive": vistaAtelierPrive
    });

    function actualizarEstadoMenuLateral(visible) {
        if (!contenedor || !btnToggleMenu) return;
        contenedor.classList.toggle("menu-oculto", !visible);
        btnToggleMenu.setAttribute("aria-expanded", String(visible));
        btnToggleMenu.setAttribute(
            "aria-label",
            visible ? "Ocultar menú de navegación" : "Mostrar menú de navegación"
        );
    }

    if (btnToggleMenu && menuPrincipal && contenedor) {
        const iniciaVisible = window.innerWidth > 768;
        actualizarEstadoMenuLateral(iniciaVisible);

        btnToggleMenu.addEventListener("click", () => {
            const estaOculto = contenedor.classList.contains("menu-oculto");
            actualizarEstadoMenuLateral(estaOculto);
        });
    }

    estado.suscribir((evento, payload) => {
        if (evento === "vista:cambio") {
            gestorVistas.renderizar(payload.vista, payload.contexto);
            if (window.innerWidth <= 768 && contenedor && !contenedor.classList.contains("menu-oculto")) {
                actualizarEstadoMenuLateral(false);
            }
        }

        if (evento === "mensaje:estado" && zonaMensajes) {
            zonaMensajes.textContent = payload.mensaje || "";
            zonaMensajes.dataset.tipo = payload.tipo || "info";
        }
    });

    document.addEventListener("click", (e) => {
        const trigger = e.target.closest("[data-vista]");
        if (!trigger) return;
        const destino = trigger.dataset.vista;
        if (destino) {
            estado.establecerVista(destino);
        }
    });

    if (selectPerfil) {
        selectPerfil.value = estado.perfilActivoId;
        selectPerfil.addEventListener("change", (e) => {
            estado.establecerPerfilActivo(e.target.value);
            estado.notificar(
                e.target.value ? `Perfil activo seleccionado: ${e.target.value}` : "Modo visitante activo."
            );
        });
    }

    function cerrarModal() {
        if (!modal) return;
        modal.classList.add("oculto");
        modal.setAttribute("hidden", "");
    }

    if (btnCerrarModal) {
        btnCerrarModal.addEventListener("click", cerrarModal);
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) cerrarModal();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && !modal.classList.contains("oculto")) {
            cerrarModal();
        }
    });

    gestorVistas.renderizar(estado.vistaActual);
}

document.addEventListener("DOMContentLoaded", inicializarShell);