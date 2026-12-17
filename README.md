# Palais d'Or

Proyecto integrador de la materia **Introducción al Desarrollo Web Interactivo** (IT Zitácuaro).

Es una página web tipo SPA (Single Page Application) para una casa de modas ficticia llamada **Palais d'Or**, enfocada en vestidos de **Gala**, **Novia** y **XV años**. Todo está hecho con HTML, CSS y JavaScript puro usando módulos ES y guardado local en el navegador con `localStorage`.

> **Nota:** Es solo un prototipo escolar. No tiene backend, base de datos real ni pagos, y todos los nombres de clientes son inventados.

## Qué se puede hacer en la página

* **Inicio:** Tiene un banner grande con 4 imágenes que van cambiando solas y un botón de *Descubre más* que lleva a las colecciones.
* **Colecciones / Catálogo:** Se muestran las **28 prendas** (8 de gala, 8 de novia y 12 de XV años) repartidas en 6 colecciones. Se puede ver la ficha de cada vestido y guardarlo en favoritos.
* **Atelier Privé (Cotizar):** Permite armar un vestido eligiendo tipo, silueta, tela, color, extras y si es a medida. Va calculando el precio en MXN al momento y guarda las cotizaciones para poder duplicarlas o pedir cita.
* **Salón Privado (Citas y Encargos):** Sirve para agendar citas (lunes a sábado, de 10:00 a 18:00), cancelarlas si ya no se ocupan, crear encargos ligados a una cotización y avanzar sus etapas (Consulta, Patronaje, Confección, Prueba y Entrega).
* **Mi espacio:** Deja elegir uno de los 3 clientes de prueba para ver solo sus favoritos, citas, cotizaciones y encargos.
* **Secciones editoriales:** Savoir-Faire, Runway Experience y Fashion Journal.
* **Backstage (Admin):** Sirve para agregar prendas nuevas (incluyendo subir una foto desde la compu), activarlas o desactivarlas, y borrar colecciones siempre y cuando no tengan prendas activas.

## Estructura de carpetas

* `index.html` - Archivo principal.
* `css/` - `estilos.css`, `layout.css` y `responsive.css` (para que se vea bien en celular y tablet).
* `datos/semillas.json` - Los datos iniciales (colecciones, 28 vestidos, clientes, citas, cotización y encargo).
* `recursos/imagenes/` - Las fotos de los vestidos (`v1.jpeg` a `v12.jpeg`).
* `js/modelo/` - Las clases de POO (`Prenda`, `PrendaNovia`, `PrendaQuinceanera`, `Coleccion`, `Cliente`, `Cita`, `Configuracion`, `Cotizacion`, `Encargo`).
* `js/core/` - El estado de la app y el cambio de vistas.
* `js/servicios/` - `StorageService.js` para cargar el JSON y guardar en `localStorage`.
* `js/vistas/` - El código de cada pantalla.


### Si quieres reiniciar los datos

Como los cambios se guardan en `localStorage`, si hiciste pruebas y quieres volver a dejar todo como al inicio, abre la consola del navegador (`F12` -> Console) y pon:

```javascript
localStorage.clear();
location.reload();
```

## Notas finales

* Las imágenes usadas en `recursos/imagenes/` son solo para fines del proyecto escolar.
* Para las APIs externas del documento, todavía falta integrarlas en caso de que se requieran para la entrega final.