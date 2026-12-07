
#  Tienda Virtual

Aplicación web de comercio electrónico desarrollada con HTML, CSS y
JavaScript.

El proyecto simula una tienda virtual donde los usuarios pueden consultar
productos, buscar y filtrar artículos y administrar un carrito de compras.

---

##  Descripción

La aplicación obtiene los productos mediante una API externa y los muestra
dinámicamente en la interfaz.

El usuario puede agregar productos al carrito, modificar cantidades,
eliminar productos y consultar el total de la compra.

El carrito se mantiene almacenado en `localStorage`, permitiendo conservar
los productos seleccionados aunque se recargue la página.

---

##  Funcionalidades

-  Portada editorial con un producto destacado.
-  Rejilla editorial: algunas piezas ocupan doble espacio cuando no hay filtros.
-  Vista rápida y «Añadir a la bolsa» al pasar el cursor sobre cada producto.
-  Animaciones de entrada al hacer scroll y la pieza que «vuela» a la bolsa al añadirla.
-  Aviso de producto añadido con la pieza, su precio y accesos a la bolsa y al pago.
-  Compra por categoría (Mujer, Hombre, Relojes, Accesorios, Tecnología).
-  Catálogo de 83 productos de DummyJSON, cargados de 12 en 12 con «Ver más productos».
-  Segundo ángulo de la foto al pasar el cursor, y galería en la vista rápida.
-  Etiquetas de rebaja, «Últimas unidades» y «Agotado» según el stock real de la API.
-  Opiniones de clientes en la vista rápida.
-  Búsqueda en vivo.
-  Filtrado por categoría.
-  Ordenamiento por precio, valoración y nombre.
-  Ficha de producto con valoración, descripción y selector de cantidad.
-  Bolsa lateral: aumentar, disminuir o quitar productos (con opción de deshacer).
-  Cálculo de subtotal, envío (gratis desde $50) y total.
-  Persistencia de la bolsa mediante `localStorage`.
-  Flujo de pago simulado con confirmación del pedido.
-  Interfaz en español e inglés.
-  Modo claro y oscuro (respeta la preferencia del sistema).
-  Diseño adaptable a móvil, navegable con teclado y con movimiento reducido.

---

##  Diseño

El concepto es una **vitrina**: cada producto se presenta sobre su propio fondo
blanco con una cartela debajo, como en una exposición. La interfaz usa una sola
tinta verde bosque sobre gris niebla, **Bodoni Moda** para los titulares y
**Hanken Grotesk** para el texto.

Los valores de diseño (colores, tipografía, espaciado, curvas de movimiento)
están como variables al inicio de `css/style.css`. El producto de portada, las
categorías de la API que se muestran, las reglas de envío y de rebajas se
cambian en `CONFIG`, al inicio de `js/app.js`; los textos de
la interfaz, en `I18N` del mismo archivo.

---

##  Tecnologías utilizadas

- HTML5 (`<dialog>`, `popover`)
- CSS3 (variables, `@starting-style`, container queries)
- JavaScript sin dependencias
- LocalStorage
- Fetch API
- DummyJSON
- Google Fonts

---

## 🔌 API utilizada

Los productos son obtenidos desde:

```text
https://dummyjson.com/products
```
#Imagenes
![Banner de tienda](https://github.com/user-attachments/assets/1b2d2c20-b83a-4e8a-80b6-d00504a6c196 )

![Banner de tienda](https://github.com/user-attachments/assets/8deb4ae5-6ba8-42f3-883b-4d3d971076a8)
