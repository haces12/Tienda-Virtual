#  Vitrina, tienda virtual

Tienda en línea de ropa, relojes, accesorios y tecnología hecha con
**Next.js (App Router)**, **TypeScript**, **Tailwind CSS** y **Motion**.

El catálogo (83 productos) se descarga de DummyJSON al compilar y se publica
como sitio estático, así que funciona en GitHub Pages sin servidor.

---

##  Funcionalidades

-  Portada a pantalla completa con vídeos y fotos de campaña en blanco y negro que
   se suceden con un fundido (sin sonido, con botón de pausa, indicador de escena
   y foto fija si el sistema pide menos movimiento). El titular entra línea a línea.
-  Vídeo grande de cierre antes del pie, que solo se descarga al llegar a él.
-  Clic en la foto de un producto: ficha completa. El botón «Vista rápida» abre
   la ventana con galería sin salir de la página.
-  Titular que dice qué se vende y para quién, y un botón principal claro
   («Ver las 83 piezas»).
-  Garantías (envío, devoluciones y pago) justo debajo de la portada y junto
   al catálogo.
-  Rebajas y últimas unidades en una fila propia, y filtro «Rebajas».
-  Buscador de tres preguntas (para quién, qué y cuánto) que propone hasta
   tres piezas.
-  Valoración con estrellas en cada tarjeta. «Añadir a la bolsa» mete el
   producto directamente; «Elegir talla/correa» abre la vista rápida.
-  En el móvil la colección aparece justo después de la portada.
-  Preguntas frecuentes.
-  SEO: enlace canónico, Open Graph, tarjeta de Twitter, datos estructurados
   (tienda, producto y preguntas frecuentes) y `llms.txt` para asistentes de IA.
-  Compra por sección: Mujer, Hombre, Relojes, Accesorios y Tecnología.
-  Lookbook de invierno: 8 fotos en blanco y negro que pasan en horizontal al
   bajar (en móvil se deslizan con el dedo); cada una lleva a su sección.
-  Filtros Todo, Novedades, secciones y Edición limitada; la pastilla activa se
   desliza de un filtro a otro y la rejilla se reordena con animación.
-  Rejilla editorial: dos piezas ocupan doble espacio cuando no hay filtros.
-  Tarjetas con segunda foto al pasar el cursor y etiquetas Nuevo, Edición
   limitada, Agotado, rebaja y Últimas unidades.
-  Búsqueda en vivo y orden por destacados, novedades, precio o valoración.
-  Vista rápida con galería, talla (ropa y calzado) o correa (relojes) y cantidad.
-  Ficha de producto en `/producto/[id]` con opiniones y piezas relacionadas.
-  Favoritos: corazón en cada producto, contador en la cabecera y página
   `/favoritos` que se conserva al recargar.
-  Nombres, descripciones y opiniones traducidos al español
   (`src/data/translations.ts`).
-  Bolsa lateral: cantidades, quitar con «Deshacer», barra de envío gratis,
   subtotal y total. Se guarda en `localStorage`.
-  Pago simulado con confirmación animada y número de pedido.
-  Modo claro y oscuro (sigue al sistema hasta que eliges uno).
-  Adaptada a móvil, navegable con teclado y con movimiento reducido si el
   sistema lo pide.

---

##  Estructura

```text
src/
  app/
    layout.tsx              Fuentes, tema, proveedores, cabecera, bolsa y pie
    page.tsx                Portada
    producto/[id]/page.tsx  Ficha de producto (una página estática por producto)
    globals.css             Colores, tipografía y piezas comunes
  components/               Header, Hero, Catalog, ProductCard, QuickView,
                            CartDrawer, AddedToast, EditorialBlocks…
  context/
    CartContext.tsx         Bolsa: líneas, totales, envío y persistencia
    ShopContext.tsx         Catálogo, filtro activo y vista rápida
  data/products.ts          Descarga y adapta DummyJSON; reglas de la tienda
  lib/                      Formato de precios, curvas de animación, modales
```

Las reglas de la tienda (envío gratis desde $50, rebajas desde 18 %, «últimas
unidades» con 5 o menos, edición limitada desde $5000, novedades y piezas
destacadas) están en `SHOP`, dentro de `src/data/products.ts`.

---

##  Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # genera el sitio estático en out/
npm run lint
```

---

##  Publicación

`.github/workflows/deploy.yml` compila y publica la tienda en GitHub Pages en
cada push a `main`. Hay que activarlo una vez en el repositorio:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

Para Vercel no hace falta configurar nada: importa el repositorio y despliega.

---

##  Créditos

- Productos: [DummyJSON](https://dummyjson.com)
- Fotografía de campaña y lookbook: varios autores en [Unsplash](https://unsplash.com)
  (los nombres aparecen sobre cada foto y en el pie)
- Vídeos de portada y cierre: cottonbro studio en [Pexels](https://www.pexels.com)
- Tipografías: Bodoni Moda y Hanken Grotesk (Google Fonts)

#Imagenes
![Banner de tienda](https://github.com/user-attachments/assets/1b2d2c20-b83a-4e8a-80b6-d00504a6c196 )

![Banner de tienda](https://github.com/user-attachments/assets/8deb4ae5-6ba8-42f3-883b-4d3d971076a8)
