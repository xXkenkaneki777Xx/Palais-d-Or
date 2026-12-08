import { EstadoAplicacion } from "./core/EstadoAplicacion.js";
import { GestorVistas } from "./core/GestorVistas.js";

const estado = new EstadoAplicacion();

function inicializarShell() {
    const contenedorVista = document.getElementById("vista-activa");
    const zonaMensajes = document.getElementById("zona-mensajes");
    const menuPrincipal = document.getElementById("menu-principal");
    const btnToggleMenu = document.getElementById("btn-toggle-menu");
    const selectPerfil = document.getElementById("select-perfil-activo");
    const modal = document.getElementById("modal-general");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal");

    const gestorVistas = new GestorVistas(contenedorVista, estado);

    gestorVistas.registrarMapa({
        "maison": (cont) => {
            cont.innerHTML = `
                <article class="bienvenida-maison">
                    <h2>Palais d’Or</h2>
                    <p>Alta costura especializada en gala, novia y quince años.</p>
                </article>
            `;
        }
    });

    estado.suscribir((evento, payload) => {
        if (evento === "vista:cambio") {
            gestorVistas.renderizar(payload.vista, payload.contexto);
            if (menuPrincipal && menuPrincipal.classList.contains("is-open")) {
                cerrarMenuMovil();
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

    function abrirMenuMovil() {
        if (!menuPrincipal || !btnToggleMenu) return;
        menuPrincipal.classList.add("is-open");
        btnToggleMenu.setAttribute("aria-expanded", "true");
    }

    function cerrarMenuMovil() {
        if (!menuPrincipal || !btnToggleMenu) return;
        menuPrincipal.classList.remove("is-open");
        btnToggleMenu.setAttribute("aria-expanded", "false");
    }

    if (btnToggleMenu && menuPrincipal) {
        btnToggleMenu.addEventListener("click", () => {
            const expandido = btnToggleMenu.getAttribute("aria-expanded") === "true";
            if (expandido) {
                cerrarMenuMovil();
            } else {
                abrirMenuMovil();
            }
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