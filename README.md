# My Parade quince & Gala — Proyecto Integrador Front-End (SPA)

Aplicación web de página única (**SPA**) desarrollada con **HTML5 semántico**, **CSS3 responsive** y **JavaScript nativo (ES Modules y Programación Orientada a Objetos)** para la casa de modas ficticia **My Parade quince & Gala**, inspirada en el brillo teatral de Broadway y especializada en tres divisiones de alta costura: **Quinceañera Couture (XV años)**, **Haute Couture (Gala)** y **Bridal Couture (Novia)**.

> **Aviso académico:** Este sitio es un prototipo académico desarrollado para la asignatura *Introducción al Desarrollo Web Interactivo (AAD-2501)*. No cuenta con servidor propio, autenticación real, pagos en línea, envío de correos ni sincronización entre dispositivos. Todos los perfiles, datos personales, citas, precios y registros son ficticios.

---

## 1. Identidad y decisiones de diseño

- **Marca ficticia:** **My Parade quince & Gala**.
- **Paleta visual:** Combina tonos marfil (`#F8F5ED`), negro (`#141414`) y dorado (`#B69A60`) con acentos teatrales en rojo terciopelo/carmín (`#4A0E17`, `#7A1C28`), cuidando el contraste WCAG AA.
- **Tipografía:** Jerarquía editorial con **Limelight** y **Poiret One** para identidad y encabezados decorativos, **Playfair Display** para títulos editoriales, **Montserrat** y **Lato** para controles e interfaz, y **Space Grotesk** para códigos y precios tabulares.
- **Arquitectura SPA:** Un único `index.html` con navegación dinámica sin recarga gestionada por `GestorVistas` y estado centralizado en `EstadoAplicacion` / `CasaDeModas`.

---

## 2. Estructura del proyecto

```text
proyecto/
├── index.html
├── README.md
├── css/
│   ├── layout.css
│   ├── estilos.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── core/
│   │   ├── GestorVistas.js
│   │   └── EstadoAplicacion.js
│   ├── modelo/
│   │   ├── Prenda.js
│   │   ├── Coleccion.js
│   │   ├── Cliente.js
│   │   ├── Cita.js
│   │   ├── Configuracion.js
│   │   ├── Cotizacion.js
│   │   ├── Encargo.js
│   │   ├── Articulo.js
│   │   ├── Tecnica.js
│   │   ├── Evento.js
│   │   └── CasaDeModas.js
│   ├── servicios/
│   │   ├── MonedaService.js
│   │   └── StorageService.js
│   ├── componentes/
│   │   ├── TarjetaPrenda.js
│   │   ├── Filtros.js
│   │   ├── Modal.js
│   │   └── IndicadorCarga.js
│   └── vistas/
│       └── [Vistas de módulos públicos, ficha de prenda, área privada y administración]
└── recursos/
    ├── fuentes/
    └── imagenes/