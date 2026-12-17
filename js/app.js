import { EstadoAplicacion } from "./core/EstadoAplicacion.js";
import { GestorVistas } from "./core/GestorVistas.js";
import { StorageService } from "./servicios/StorageService.js";
import { crearTarjetaPrenda } from "./componentes/TarjetaPrenda.js";
import { VistaAtelierPrive } from "./vistas/VistaAtelierPrive.js";
import { VistaFichaPrenda } from "./vistas/VistaFichaPrenda.js";
import { VistaSalonPrivado } from "./vistas/VistaSalonPrivado.js";
import { VistaPalaisDOr } from "./vistas/VistaPalaisDOr.js";
import { VistaSavoirFaire, VistaRunway, VistaFashionJournal } from "./vistas/VistasEditoriales.js";
import { VistaBackstage } from "./vistas/VistaBackstage.js";

const estado = new EstadoAplicacion();
const storageService = new StorageService();
let temporizadorMensaje = null;
let intervaloHeroInicio = null;

function limpiarIntervaloHero() {
    if (intervaloHeroInicio) {
        clearInterval(intervaloHeroInicio);
        intervaloHeroInicio = null;
    }
}

function renderizarInicioHero(contenedor) {
    limpiarIntervaloHero();

    const diapositivas = [
        {
            imagen: "recursos/imagenes/v1.jpeg",
            etiqueta: "Haute Couture • Gala",
            titulo: "Palais d’Or",
            subtitulo: "Alta costura esculpida en terciopelo, seda y oro antiguo para noches inolvidables."
        },
        {
            imagen: "recursos/imagenes/v5.jpeg",
            etiqueta: "Bridal Couture • Novia",
            titulo: "Corte Real",
            subtitulo: "Siluetas nupciales atemporales confeccionadas a medida con encaje Chantilly y tul."
        },
        {
            imagen: "recursos/imagenes/v9.jpeg",
            etiqueta: "Quinceañera Couture • XV años",
            titulo: "Jardín de Versalles",
            subtitulo: "Creaciones majestuosas con volumen imperial y bordados en pedrería cristal."
        },
        {
            imagen: "recursos/imagenes/v12.jpeg",
            etiqueta: "Dinastía Dorada",
            titulo: "Esplendor de Corona",
            subtitulo: "El arte de la confección artesanal llevado a su máxima expresión."
        }
    ];

    contenedor.innerHTML = `
        <section class="hero-carrusel" aria-label="Galería principal Palais d’Or">
            <div class="hero-slides">
                ${diapositivas.map((slide, idx) => `
                    <article class="hero-slide ${idx === 0 ? "is-active" : ""}" data-index="${idx}">
                        <img src="${slide.imagen}" alt="${slide.titulo} — ${slide.etiqueta}" class="hero-img" />
                        <div class="hero-overlay"></div>
                        <div class="hero-contenido">
                            <span class="hero-etiqueta">${slide.etiqueta}</span>
                            <h2 class="hero-titulo">${slide.titulo}</h2>
                            <p class="hero-subtitulo">${slide.subtitulo}</p>
                            <button type="button" class="btn-hero-descubrir" data-vista="colecciones">
                                Descubre más
                            </button>
                        </div>
                    </article>
                `).join("")}
            </div>

            <div class="hero-indicadores" role="tablist" aria-label="Seleccionar imagen">
                ${diapositivas.map((_, idx) => `
                    <button type="button" class="hero-dot ${idx === 0 ? "is-active" : ""}" data-slide="${idx}" aria-label="Ver imagen ${idx + 1}"></button>
                `).join("")}
            </div>
        </section>
    `;

    const slidesEl = contenedor.querySelectorAll(".hero-slide");
    const dotsEl = contenedor.querySelectorAll(".hero-dot");
    let indiceActual = 0;

    function mostrarSlide(nuevoIndice) {
        indiceActual = (nuevoIndice + slidesEl.length) % slidesEl.length;
        slidesEl.forEach((s, i) => s.classList.toggle("is-active", i === indiceActual));
        dotsEl.forEach((d, i) => d.classList.toggle("is-active", i === indiceActual));
    }

    function reiniciarAutoCambio() {
        limpiarIntervaloHero();
        intervaloHeroInicio = setInterval(() => {
            if (!contenedor.querySelector(".hero-carrusel")) {
                limpiarIntervaloHero();
                return;
            }
            mostrarSlide(indiceActual + 1);
        }, 5500);
    }

    dotsEl.forEach((dot) => {
        dot.addEventListener("click", () => {
            const idx = Number(dot.dataset.slide);
            mostrarSlide(idx);
            reiniciarAutoCambio();
        });
    });

    reiniciarAutoCambio();
}

function renderizarCatalogo(contenedor, tituloSeccion, subtituloSeccion, filtroCategoria = null) {
    limpiarIntervaloHero();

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

    grid.querySelectorAll(".btn-ver-ficha").forEach((btn) => {
        btn.addEventListener("click", () => {
            estado.establecerVista("ficha-prenda", { codigo: btn.dataset.codigo });
        });
    });

    grid.querySelectorAll(".btn-favorito").forEach((btn) => {
        btn.addEventListener("click", () => {
            const cliente = (estado.datos.clientes || []).find((c) => c.id === estado.perfilActivoId)
                || (estado.datos.clientes || [])[0];
            if (!cliente) {
                estado.notificar("No hay perfiles de cliente disponibles para guardar favoritos.", "aviso");
                return;
            }
            if (!estado.perfilActivoId) {
                estado.establecerPerfilActivo(cliente.id);
            }
            const cod = btn.dataset.codigo;
            if (cliente.favoritos.includes(cod)) {
                cliente.quitarFavorito(cod);
                estado.notificar(`Prenda ${cod} removida de favoritos de ${cliente.nombre}.`, "info");
            } else {
                cliente.agregarFavorito(cod);
                estado.notificar(`Prenda ${cod} guardada en favoritos de ${cliente.nombre}.`, "exito");
            }
            estado.actualizarDatos({ clientes: [...estado.datos.clientes] });
        });
    });
}

async function inicializarShell() {
    const contenedor = document.querySelector(".contenedor");
    const contenedorVista = document.getElementById("vista-activa");
    const zonaMensajes = document.getElementById("zona-mensajes");
    const zonaCarga = document.getElementById("zona-carga");
    const menuPrincipal = document.getElementById("menu-principal");
    const btnToggleMenu = document.getElementById("btn-toggle-menu");
    const modal = document.getElementById("modal-general");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal");

    const gestorVistas = new GestorVistas(contenedorVista, estado);
    const vistaAtelierPrive = new VistaAtelierPrive();
    const vistaFichaPrenda = new VistaFichaPrenda();
    const vistaSalonPrivado = new VistaSalonPrivado();
    const vistaPalaisDOr = new VistaPalaisDOr();
    const vistaSavoirFaire = new VistaSavoirFaire();
    const vistaRunway = new VistaRunway();
    const vistaFashionJournal = new VistaFashionJournal();
    const vistaBackstage = new VistaBackstage();

    gestorVistas.registrarMapa({
        "maison": (cont) => {
            renderizarInicioHero(cont);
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
        "ficha-prenda": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaFichaPrenda.renderizar(cont, est, params);
        },
        "atelier-prive": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaAtelierPrive.renderizar(cont, est, params);
        },
        "savoir-faire": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaSavoirFaire.renderizar(cont, est, params);
        },
        "runway": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaRunway.renderizar(cont, est, params);
        },
        "fashion-journal": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaFashionJournal.renderizar(cont, est, params);
        },
        "salon-privado": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaSalonPrivado.renderizar(cont, est, params);
        },
        "mi-maison": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaPalaisDOr.renderizar(cont, est, params);
        },
        "v-palaisDOr": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaPalaisDOr.renderizar(cont, est, params);
        },
        "backstage": (cont, est, params) => {
            limpiarIntervaloHero();
            vistaBackstage.renderizar(cont, est, params);
        }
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
            gestorVistas.renderizar(estado.vistaActual);
        }

        if (evento === "mensaje:estado" && zonaMensajes) {
            zonaMensajes.textContent = payload.mensaje || "";
            zonaMensajes.dataset.tipo = payload.tipo || "info";
            zonaMensajes.classList.toggle("oculto", !payload.mensaje);

            if (temporizadorMensaje) {
                clearTimeout(temporizadorMensaje);
                temporizadorMensaje = null;
            }

            if (payload.mensaje) {
                temporizadorMensaje = setTimeout(() => {
                    zonaMensajes.textContent = "";
                    zonaMensajes.classList.add("oculto");
                }, 4500);
            }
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
    } catch (error) {
        estado.notificar(`Error al cargar datos iniciales: ${error.message}`, "error");
    } finally {
        if (zonaCarga) zonaCarga.classList.add("oculto");
    }

    gestorVistas.renderizar(estado.vistaActual);
}

document.addEventListener("DOMContentLoaded", inicializarShell);
