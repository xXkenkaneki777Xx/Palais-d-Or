import { EstadoAplicacion } from "./core/EstadoAplicacion.js";
import { GestorVistas } from "./core/GestorVistas.js";
import { StorageService } from "./servicios/StorageService.js";
import { crearTarjetaPrenda } from "./componentes/TarjetaPrenda.js";
import { VistaAtelierPrive } from "./vistas/VistaAtelierPrive.js";

const estado = new EstadoAplicacion();
const storageService = new StorageService();

function poblarSelectorClientes(selectPerfil, clientes) {
    if (!selectPerfil) return;
    const valorPrevio = estado.perfilActivoId;
    selectPerfil.innerHTML = `<option value="">Visitante</option>`;
    for (const cliente of clientes || []) {
        const opt = document.createElement("option");
        opt.value = cliente.id;
        opt.textContent = cliente.nombre;
        selectPerfil.appendChild(opt);
    }
    selectPerfil.value = valorPrevio;
}

function renderizarCatalogo(contenedor, tituloSeccion, subtituloSeccion, filtroCategoria = null) {
    const prendasActivas = (estado.datos.prendas || []).filter((p) => p.activa !== false);
    const prendas = filtroCategoria
        ? prendasActivas.filter((p) => p.categoria === filtroCategoria)
        : prendasActivas;

    contenedor.innerHTML = `
        <header class="cabecera-vista">
            <h2>${tituloSeccion}</h2>
            <p>${subtituloSeccion}</p>
            <p class="contador-resultados">Mostrando <strong>${prendas.length}</strong> creaciones</p>
        </header>
        <div class="grid-productos" id="grid-catalogo"></div>
    `;

    const grid = contenedor.querySelector("#grid-catalogo");
    for (const prenda of prendas) {
        grid.appendChild(crearTarjetaPrenda(prenda));
    }
}

async function inicializarShell() {
    const contenedor = document.querySelector(".contenedor");
    const contenedorVista = document.getElementById("vista-activa");
    const zonaMensajes = document.getElementById("zona-mensajes");
    const zonaCarga = document.getElementById("zona-carga");
    const menuPrincipal = document.getElementById("menu-principal");
    const btnToggleMenu = document.getElementById("btn-toggle-menu");
    const selectPerfil = document.getElementById("select-perfil-activo");
    const modal = document.getElementById("modal-general");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal");

    const gestorVistas = new GestorVistas(contenedorVista, estado);
    const vistaAtelierPrive = new VistaAtelierPrive();

    gestorVistas.registrarMapa({
        "maison": (cont) => {
            renderizarCatalogo(
                cont,
                "Palais d’Or — Colección Destacada",
                "Alta costura especializada en gala, novia y quince años.",
                null
            );
        },
        "colecciones": (cont) => {
            renderizarCatalogo(
                cont,
                "Todas las Colecciones",
                "Explora nuestras líneas de Haute Couture, Bridal y Quinceañera.",
                null
            );
        },
        "haute-couture": (cont) => {
            renderizarCatalogo(
                cont,
                "Haute Couture — Gala",
                "Diseños exclusivos de etiqueta y alfombra roja.",
                "Gala"
            );
        },
        "bridal-couture": (cont) => {
            renderizarCatalogo(
                cont,
                "Bridal Couture — Novia",
                "Confección nupcial a medida con tejidos nobles.",
                "Novia"
            );
        },
        "quinceanera": (cont) => {
            renderizarCatalogo(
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

        if (evento === "datos:actualizados") {
            storageService.guardarEstado(payload);
            poblarSelectorClientes(selectPerfil, payload.clientes);
            gestorVistas.renderizar(estado.vistaActual);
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
        selectPerfil.addEventListener("change", (e) => {
            estado.establecerPerfilActivo(e.target.value);
            estado.notificar(
                e.target.value ? `Perfil activo: ${e.target.value}` : "Modo visitante activo."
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

    try {
        if (zonaCarga) zonaCarga.classList.remove("oculto");
        const resultado = await storageService.cargarEstadoInicial("datos/semillas.json");
        estado.actualizarDatos(resultado.datos);
        poblarSelectorClientes(selectPerfil, resultado.datos.clientes);
    } catch (error) {
        estado.notificar(`Error al cargar datos iniciales: ${error.message}`, "error");
    } finally {
        if (zonaCarga) zonaCarga.classList.add("oculto");
    }

    gestorVistas.renderizar(estado.vistaActual);
}

document.addEventListener("DOMContentLoaded", inicializarShell);
