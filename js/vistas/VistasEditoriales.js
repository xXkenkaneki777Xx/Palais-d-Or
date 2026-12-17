const TECNICAS_ATELIER = [
    { id: "TEC-01", nombre: "Bordado en hilo de oro", division: "Gala", detalle: "Puntadas artesanales sobre terciopelo y organza con canutillo metálico." },
    { id: "TEC-02", nombre: "Encaje aplicado a mano", division: "Novia", detalle: "Recorte y costura invisible de motivos Chantilly sobre tul." },
    { id: "TEC-03", nombre: "Corsetería estructurada", division: "XV años", detalle: "Varillado y entalle anatómico para sostener faldas de gran volumen." },
    { id: "TEC-04", nombre: "Drapeado imperial", division: "Gala", detalle: "Pliegues esculpidos en satén o seda para estilizar la silueta." },
    { id: "TEC-05", nombre: "Pedrería y cristales", division: "XV años", detalle: "Aplicación manual de cristales y perlas en corsé y cauda." },
    { id: "TEC-06", nombre: "Acabado de cauda catedral", division: "Novia", detalle: "Dobladillo fino y refuerzo de arrastre para ceremonias formales." }
];

const EVENTOS_PASARELA = [
    { id: "EVT-01", titulo: "Gala de Otoño en el Palacio", fecha: "2026-09-14", tipo: "Pasado", division: "Gala" },
    { id: "EVT-02", titulo: "Salón Nupcial de Primavera", fecha: "2026-10-22", tipo: "Pasado", division: "Novia" },
    { id: "EVT-03", titulo: "Noche de Coronación XV", fecha: "2027-02-20", tipo: "Futuro", division: "XV años" },
    { id: "EVT-04", titulo: "Pasarela Imperial de Invierno", fecha: "2027-04-10", tipo: "Futuro", division: "Gala" }
];

const ARTICULOS_JOURNAL = [
    { id: "ART-01", titulo: "Cómo elegir silueta y tejido según el horario del evento", categoria: "Guía", enlaceVista: "colecciones" },
    { id: "ART-02", titulo: "El significado del marfil y el oro en la alta costura", categoria: "Identidad", enlaceVista: "maison" },
    { id: "ART-03", titulo: "Preparación de pruebas de ajuste para vestidos de novia", categoria: "Novia", enlaceVista: "bridal-couture" },
    { id: "ART-04", titulo: "Volumen y movimiento en vestidos de quince años", categoria: "XV años", enlaceVista: "quinceanera" },
    { id: "ART-05", titulo: "Cuidado y resguardo de prendas bordadas a mano", categoria: "Conservación", enlaceVista: "haute-couture" },
    { id: "ART-06", titulo: "Planear tu cotización en Atelier Privé paso a paso", categoria: "Atelier", enlaceVista: "atelier-prive" }
];

export class VistaSavoirFaire {
    renderizar(contenedor, estado) {
        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Savoir-Faire — Técnicas y Oficio</h2>
                <p>Procesos artesanales que distinguen cada creación de Palais d’Or[cite: 9].</p>
            </header>
            <div class="grid-productos">
                ${TECNICAS_ATELIER.map((t) => `
                    <article class="tarjeta-item">
                        <span class="badge-categoria">${t.division}</span>
                        <h3>${t.nombre}</h3>
                        <p>${t.detalle}</p>
                    </article>
                `).join("")}
            </div>
        `;
    }
}

export class VistaRunway {
    renderizar(contenedor, estado) {
        const hoy = new Date().toISOString().split("T")[0];
        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Runway Experience — Pasarelas y Eventos</h2>
                <p>Encuentros pasados y próximas presentaciones del atelier[cite: 8, 9].</p>
            </header>
            <div class="grid-productos">
                ${EVENTOS_PASARELA.map((ev) => {
                    const esFuturo = ev.fecha >= hoy;
                    return `
                        <article class="tarjeta-item">
                            <span class="badge-categoria">${esFuturo ? "Próximo evento" : "Evento pasado"}</span>
                            <h3>${ev.titulo}</h3>
                            <p><strong>Fecha:</strong> ${ev.fecha} · <strong>División:</strong> ${ev.division}</p>
                            <button type="button" class="btn-secundario btn-ir-catalogo" data-vista="${ev.division === "Novia" ? "bridal-couture" : ev.division === "XV años" ? "quinceanera" : "haute-couture"}">
                                Ver línea ${ev.division}
                            </button>
                        </article>
                    `;
                }).join("")}
            </div>
        `;
        contenedor.querySelectorAll(".btn-ir-catalogo").forEach((btn) => {
            btn.addEventListener("click", () => estado.establecerVista(btn.dataset.vista));
        });
    }
}

export class VistaFashionJournal {
    renderizar(contenedor, estado) {
        contenedor.innerHTML = `
            <header class="cabecera-vista">
                <h2>Fashion Journal — Crónicas y Tendencias</h2>
                <p>Notas editoriales sobre confección, estilo y ceremonial[cite: 8, 9].</p>
            </header>
            <div class="grid-productos">
                ${ARTICULOS_JOURNAL.map((art) => `
                    <article class="tarjeta-item">
                        <span class="badge-categoria">${art.categoria}</span>
                        <h3>${art.titulo}</h3>
                        <button type="button" class="btn-secundario btn-art" data-vista="${art.enlaceVista}">
                            Explorar sección
                        </button>
                    </article>
                `).join("")}
            </div>
        `;
        contenedor.querySelectorAll(".btn-art").forEach((btn) => {
            btn.addEventListener("click", () => estado.establecerVista(btn.dataset.vista));
        });
    }
}
