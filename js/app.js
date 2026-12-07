/* ==========================================================================
   Vitrina — lógica de la tienda
   Carrito con localStorage, catálogo desde DummyJSON, filtros,
   búsqueda, orden, detalle de producto, idioma ES/EN y modo oscuro.
   ========================================================================== */

const CONFIG = {
    // DummyJSON: catálogo de ~190 productos con varias fotos, marca, stock y opiniones
    endpoint: 'https://dummyjson.com/products?limit=0&select=title,description,category,price,discountPercentage,rating,stock,brand,images,availabilityStatus,reviews',
    featuredId: 93,                     // producto de la portada
    freeShippingFrom: 50,               // envío gratis desde este subtotal
    shippingCost: 5.99,
    pageSize: 12,                       // productos por tanda en «Ver más»
    saleFrom: 18,                       // sólo los descuentos desde este % se muestran como rebaja
    lowStockAt: 5,                      // «Últimas unidades» con este stock o menos
    // Las categorías de la API se agrupan en las secciones de la tienda
    groups: {
        women: ['womens-dresses', 'tops', 'womens-shoes'],
        men: ['mens-shirts', 'mens-shoes'],
        watches: ['mens-watches', 'womens-watches'],
        accessories: ['womens-bags', 'womens-jewellery', 'sunglasses'],
        tech: ['smartphones', 'laptops', 'tablets', 'mobile-accessories']
    },
    excludeIds: [109, 110, 111, 112],   // accesorios que no encajan con la tienda
    categoryCovers: { women: 177, men: 85, watches: 94, accessories: 173, tech: 123 },
    categoryOrder: ['women', 'men', 'watches', 'accessories', 'tech'],
    gridFeatures: [181, 90]             // piezas que ocupan doble espacio en la rejilla editorial
};

/* --------------------------------------------------------------------------
   Textos de la interfaz
   -------------------------------------------------------------------------- */

const I18N = {
    es: {
        skip: 'Saltar a la colección',
        announce: 'Envío gratis desde $50 y 30 días para devolver cualquier pedido.',
        'meta.title': 'Vitrina — Ropa, relojes y accesorios',
        navLabel: 'Categorías',
        search: 'Buscar',
        langSwitch: 'Cambiar idioma a inglés',
        themeToDark: 'Activar modo oscuro',
        themeToLight: 'Activar modo claro',
        bag: 'Bolsa',
        'hero.l1': 'Pocas cosas,',
        'hero.l2': 'bien elegidas.',
        'hero.lede': 'Ropa, relojes, accesorios y tecnología que revisamos uno por uno antes de ponerlos a la venta. Si algo no te convence, tienes 30 días para devolverlo.',
        'hero.cta': 'Ver la colección',
        'hero.cta2': 'Relojes',
        'cats.title': 'Compra por categoría',
        'collection.title': 'La colección',
        filterLabel: 'Filtrar por categoría',
        searchPlaceholder: 'Buscar en la colección',
        sortLabel: 'Ordenar',
        'sort.featured': 'Destacados',
        'sort.priceAsc': 'Precio: de menor a mayor',
        'sort.priceDesc': 'Precio: de mayor a menor',
        'sort.rating': 'Mejor valorados',
        'sort.az': 'Nombre: A–Z',
        'sort.za': 'Nombre: Z–A',
        'cat.all': 'Todo',
        'cat.women': 'Mujer',
        'cat.men': 'Hombre',
        'cat.watches': 'Relojes',
        'cat.accessories': 'Accesorios',
        'cat.tech': 'Tecnología',
        'assurance.title': 'Cómo compramos contigo',
        'assurance.shipTitle': 'Envío en 48 horas',
        'assurance.shipBody': 'Preparamos tu pedido el mismo día. Es gratis a partir de $50 y te avisamos cuando sale.',
        'assurance.returnTitle': '30 días para devolver',
        'assurance.returnBody': 'Si no es lo que esperabas, lo recogemos sin costo y te reembolsamos el total.',
        'assurance.payTitle': 'Pago protegido',
        'assurance.payBody': 'Tus datos viajan cifrados y no guardamos la información de tu tarjeta.',
        'footer.note': 'Tienda de demostración. Los productos provienen de DummyJSON.',
        'footer.contact': 'Escríbenos',
        bagTitle: 'Tu bolsa',
        closeBag: 'Cerrar bolsa',
        'empty.title': 'Tu bolsa está vacía.',
        'empty.body': 'Explora la colección y añade lo que te guste.',
        keepShopping: 'Seguir comprando',
        subtotal: 'Subtotal',
        shipping: 'Envío',
        total: 'Total',
        checkout: 'Pagar',
        'done.title': 'Pedido confirmado',
        // Dinámicos
        products: n => n === 1 ? '1 producto' : `${n} productos`,
        pieces: n => n === 1 ? '1 pieza' : `${n} piezas`,
        reviews: n => `(${n})`,
        reviewsLong: (r, n) => `${r} de 5, ${n} reseñas`,
        add: 'Añadir',
        added: 'Añadido',
        quickView: 'Vista rápida',
        qtyLine: (n, m) => n > 1 ? `${n} × ${m}` : m,
        goCheckout: 'Pagar',
        addToBag: 'Añadir a la bolsa',
        addedToBag: 'Añadido a tu bolsa',
        viewBag: 'Ver bolsa',
        removed: t => `Quitaste ${t}`,
        undo: 'Deshacer',
        remove: 'Quitar',
        less: 'Quitar uno',
        more: 'Añadir uno',
        quantity: 'Cantidad',
        close: 'Cerrar',
        viewDetail: t => `Ver detalle de ${t}`,
        free: 'Gratis',
        freeReached: 'Tu pedido tiene envío gratis.',
        freeMissing: m => `Te faltan ${m} para el envío gratis.`,
        payAmount: m => `Pagar ${m}`,
        processing: 'Procesando pago',
        orderText: (id, m) => `Tu pedido ${id} por ${m} está en camino. Te enviaremos el seguimiento por correo.`,
        factShip: 'Envío gratis desde $50. Sale en 48 horas.',
        factReturn: 'Devoluciones gratuitas durante 30 días.',
        noResultsTitle: 'No encontramos nada con esa búsqueda.',
        noResultsBody: 'Prueba con otra palabra o quita el filtro de categoría.',
        clearFilters: 'Ver toda la colección',
        errorTitle: 'No pudimos cargar la colección.',
        errorBody: 'Revisa tu conexión a internet y vuelve a intentarlo.',
        retry: 'Intentar de nuevo',
        categories: { women: 'Mujer', men: 'Hombre', watches: 'Relojes', accessories: 'Accesorios', tech: 'Tecnología' },
        showing: (n, total) => `Mostrando ${n} de ${total}`,
        loadMore: 'Ver más productos',
        soldOut: 'Agotado',
        lowStock: 'Últimas unidades',
        lowStockLong: n => n === 1 ? 'Queda 1 unidad.' : `Quedan ${n} unidades.`,
        sale: d => `−${d} %`,
        wasPrice: m => `Antes ${m}`,
        reviewsTitle: 'Opiniones',
        reviewsCount: n => n === 1 ? '1 opinión' : `${n} opiniones`,
        photo: n => `Foto ${n}`
    },
    en: {
        skip: 'Skip to the collection',
        announce: 'Free shipping over $50 and 30 days to return any order.',
        'meta.title': 'Vitrina — Clothing, watches and accessories',
        navLabel: 'Categories',
        search: 'Search',
        langSwitch: 'Switch language to Spanish',
        themeToDark: 'Turn on dark mode',
        themeToLight: 'Turn on light mode',
        bag: 'Bag',
        'hero.l1': 'Fewer things,',
        'hero.l2': 'chosen well.',
        'hero.lede': 'Clothing, watches, accessories and tech we check one by one before putting them on sale. If something isn’t right, you have 30 days to send it back.',
        'hero.cta': 'Shop the collection',
        'hero.cta2': 'Watches',
        'cats.title': 'Shop by category',
        'collection.title': 'The collection',
        filterLabel: 'Filter by category',
        searchPlaceholder: 'Search the collection',
        sortLabel: 'Sort',
        'sort.featured': 'Featured',
        'sort.priceAsc': 'Price: low to high',
        'sort.priceDesc': 'Price: high to low',
        'sort.rating': 'Top rated',
        'sort.az': 'Name: A–Z',
        'sort.za': 'Name: Z–A',
        'cat.all': 'All',
        'cat.women': 'Women',
        'cat.men': 'Men',
        'cat.watches': 'Watches',
        'cat.accessories': 'Accessories',
        'cat.tech': 'Tech',
        'assurance.title': 'How we sell to you',
        'assurance.shipTitle': 'Ships in 48 hours',
        'assurance.shipBody': 'We pack your order the same day. It’s free over $50 and we let you know when it leaves.',
        'assurance.returnTitle': '30 days to return',
        'assurance.returnBody': 'If it isn’t what you expected, we pick it up at no cost and refund you in full.',
        'assurance.payTitle': 'Protected payment',
        'assurance.payBody': 'Your details are encrypted and we never store your card information.',
        'footer.note': 'Demo store. Products come from DummyJSON.',
        'footer.contact': 'Contact us',
        bagTitle: 'Your bag',
        closeBag: 'Close bag',
        'empty.title': 'Your bag is empty.',
        'empty.body': 'Browse the collection and add what you like.',
        keepShopping: 'Keep shopping',
        subtotal: 'Subtotal',
        shipping: 'Shipping',
        total: 'Total',
        checkout: 'Check out',
        'done.title': 'Order confirmed',
        products: n => n === 1 ? '1 product' : `${n} products`,
        pieces: n => n === 1 ? '1 piece' : `${n} pieces`,
        reviews: n => `(${n})`,
        reviewsLong: (r, n) => `${r} out of 5, ${n} reviews`,
        add: 'Add',
        added: 'Added',
        quickView: 'Quick view',
        qtyLine: (n, m) => n > 1 ? `${n} × ${m}` : m,
        goCheckout: 'Check out',
        addToBag: 'Add to bag',
        addedToBag: 'Added to your bag',
        viewBag: 'View bag',
        removed: t => `Removed ${t}`,
        undo: 'Undo',
        remove: 'Remove',
        less: 'Remove one',
        more: 'Add one',
        quantity: 'Quantity',
        close: 'Close',
        viewDetail: t => `View details for ${t}`,
        free: 'Free',
        freeReached: 'Your order ships free.',
        freeMissing: m => `Add ${m} more for free shipping.`,
        payAmount: m => `Pay ${m}`,
        processing: 'Processing payment',
        orderText: (id, m) => `Your order ${id} for ${m} is on its way. We’ll email you the tracking details.`,
        factShip: 'Free shipping over $50. Ships in 48 hours.',
        factReturn: 'Free returns for 30 days.',
        noResultsTitle: 'Nothing matches that search.',
        noResultsBody: 'Try another word or clear the category filter.',
        clearFilters: 'See the whole collection',
        errorTitle: 'We couldn’t load the collection.',
        errorBody: 'Check your internet connection and try again.',
        retry: 'Try again',
        categories: { women: 'Women', men: 'Men', watches: 'Watches', accessories: 'Accessories', tech: 'Tech' },
        showing: (n, total) => `Showing ${n} of ${total}`,
        loadMore: 'Show more products',
        soldOut: 'Sold out',
        lowStock: 'Last units',
        lowStockLong: n => n === 1 ? 'Only 1 left.' : `Only ${n} left.`,
        sale: d => `−${d}%`,
        wasPrice: m => `Was ${m}`,
        reviewsTitle: 'Reviews',
        reviewsCount: n => n === 1 ? '1 review' : `${n} reviews`,
        photo: n => `Photo ${n}`
    }
};

let lang = localStorage.getItem('lang') === 'en' ? 'en' : 'es';
const t = (key, ...args) => {
    const v = I18N[lang][key] ?? I18N.es[key] ?? key;
    return typeof v === 'function' ? v(...args) : v;
};
const money = n => new Intl.NumberFormat(lang === 'es' ? 'es-US' : 'en-US', { style: 'currency', currency: 'USD' }).format(n);
const categoryName = c => I18N[lang].categories[c] || c;

const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const ICON = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8L12 2.8Z"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>'
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Imagen dentro de una vitrina: aparece suavemente al cargar */
const vitrinaImg = (src, alt = '', eager = false) =>
    `<img src="${esc(src)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onload="this.classList.add('is-loaded')">`;

/* Revelado al entrar en pantalla: cada lote aparece escalonado, una sola vez */
const Reveal = {
    io: null,
    init() {
        if (!('IntersectionObserver' in window)) return;
        this.io = new IntersectionObserver(entries => {
            const visible = entries.filter(e => e.isIntersecting).map(e => e.target);
            visible.forEach((el, i) => {
                // Retrasos que se acortan: el lote se lee como un solo gesto
                el.style.setProperty('--reveal-delay', `${Math.round(i * 70 * Math.pow(0.88, i))}ms`);
                el.classList.add('is-in');
                this.io.unobserve(el);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    },
    observe(root = document) {
        root.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => {
            if (this.io) this.io.observe(el);
            else el.classList.add('is-in');
        });
    }
};

/* La pieza viaja de su vitrina a la bolsa: confirma dónde quedó */
function flyToBag(img) {
    const bag = document.getElementById('cartIcon');
    if (!img || !img.complete || prefersReducedMotion()) return;
    const from = img.getBoundingClientRect();
    const to = bag.getBoundingClientRect();
    if (!from.width) return;

    const ghost = img.cloneNode();
    ghost.removeAttribute('loading');
    ghost.className = 'fly-ghost';
    Object.assign(ghost.style, {
        left: `${from.left}px`, top: `${from.top}px`,
        width: `${from.width}px`, height: `${from.height}px`
    });
    document.body.appendChild(ghost);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const scale = Math.max(28 / from.width, 0.08);
    ghost.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 40}px) scale(${(1 + scale) / 2.4})`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.2 }
    ], { duration: 720, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' })
        .finished.then(() => ghost.remove());
}

/* Cierra un <dialog> con su animación de salida */
function closeDialog(dialog) {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    const done = () => {
        dialog.classList.remove('is-closing');
        dialog.close();
    };
    setTimeout(done, prefersReducedMotion() ? 0 : 280);
}

/* --------------------------------------------------------------------------
   Avisos (toasts)
   -------------------------------------------------------------------------- */

const Toast = {
    region: null,
    duration: 4500,

    // Aviso corto con una acción opcional (p. ej. «Deshacer»)
    show(message, action) {
        const el = document.createElement('div');
        el.className = 'toast toast--note';
        el.innerHTML = `<p>${esc(message)}</p>`;
        if (action) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'toast__link';
            btn.textContent = action.label;
            btn.addEventListener('click', () => { action.onClick(); this.dismiss(el); });
            el.appendChild(btn);
        }
        this.mount(el);
    },

    // Tarjeta de «añadido a tu bolsa» con la pieza, su precio y dos salidas
    added(product, qty, { onView, onCheckout }) {
        const el = document.createElement('div');
        el.className = 'toast toast--added';
        el.innerHTML = `
            <span class="vitrina toast__thumb">${vitrinaImg(product.image)}</span>
            <div class="toast__info">
                <p class="toast__eyebrow">${ICON.check}${esc(t('addedToBag'))}</p>
                <p class="toast__title">${esc(product.title)}</p>
                <p class="toast__price">${esc(t('qtyLine', qty, money(product.price)))}</p>
            </div>
            <div class="toast__actions">
                <button type="button" class="btn btn--quiet" data-toast="view">${esc(t('viewBag'))}</button>
                <button type="button" class="btn btn--solid" data-toast="checkout">${esc(t('goCheckout'))}</button>
            </div>
            <button type="button" class="icon-btn toast__close" aria-label="${esc(t('close'))}">${ICON.close}</button>
            <span class="toast__timer" aria-hidden="true"></span>`;
        el.querySelector('[data-toast="view"]').addEventListener('click', () => { this.dismiss(el); onView(); });
        el.querySelector('[data-toast="checkout"]').addEventListener('click', () => { this.dismiss(el); onCheckout(); });
        el.querySelector('.toast__close').addEventListener('click', () => this.dismiss(el));
        this.mount(el);
    },

    mount(el) {
        this.region ??= document.getElementById('toastRegion');
        this.region.querySelectorAll('.toast').forEach(old => this.dismiss(old));
        el.style.setProperty('--toast-duration', `${this.duration}ms`);
        // Justo debajo de la cabecera, cerca de la bolsa
        const headerBottom = document.querySelector('.site-header').getBoundingClientRect().bottom;
        this.region.style.top = `${Math.max(headerBottom, 0) + 12}px`;
        this.region.appendChild(el);
        // El aviso vive en la capa superior para verse encima de la bolsa o el detalle
        if (this.region.showPopover) {
            if (this.region.matches(':popover-open')) this.region.hidePopover();
            this.region.showPopover();
        }

        // El tiempo se detiene mientras el cursor está encima o la pestaña está oculta
        let remaining = this.duration;
        let started = performance.now();
        let timer = setTimeout(() => this.dismiss(el), remaining);
        const pause = () => {
            clearTimeout(timer);
            remaining -= performance.now() - started;
            el.classList.add('is-paused');
        };
        const resume = () => {
            started = performance.now();
            clearTimeout(timer);
            timer = setTimeout(() => this.dismiss(el), Math.max(remaining, 1200));
            el.classList.remove('is-paused');
        };
        el.addEventListener('pointerenter', pause);
        el.addEventListener('pointerleave', resume);
        el.addEventListener('focusin', pause);
        el.addEventListener('focusout', resume);
        const onVisibility = () => (document.hidden ? pause() : resume());
        document.addEventListener('visibilitychange', onVisibility);
        el._cleanup = () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVisibility); };
    },
    dismiss(el) {
        if (el.classList.contains('is-leaving')) return;
        el._cleanup?.();
        el.classList.add('is-leaving');
        setTimeout(() => {
            el.remove();
            if (!this.region.children.length && this.region.matches?.(':popover-open')) this.region.hidePopover();
        }, 260);
    }
};

/* --------------------------------------------------------------------------
   Catálogo: de la respuesta de DummyJSON al modelo de la tienda
   -------------------------------------------------------------------------- */

const CART_KEY = 'shoppingCart.v2';
const GROUP_OF = Object.fromEntries(
    Object.entries(CONFIG.groups).flatMap(([group, subs]) => subs.map(sub => [sub, group]))
);

function normalizeProduct(p) {
    const discount = Math.round(p.discountPercentage || 0);
    const onSale = discount >= CONFIG.saleFrom;
    const images = (p.images || []).filter(Boolean);
    const reviews = p.reviews || [];
    return {
        id: p.id,
        title: p.title,
        description: p.description,
        brand: p.brand || '',
        category: GROUP_OF[p.category],
        subcategory: p.category,
        price: onSale ? Math.round(p.price * (100 - discount)) / 100 : p.price,
        listPrice: onSale ? p.price : null,
        discount: onSale ? discount : 0,
        image: images[0],
        altImage: images[1] || null,
        images,
        rating: { rate: p.rating, count: reviews.length },
        reviews,
        stock: p.stock,
        soldOut: p.stock === 0 || p.availabilityStatus === 'Out of Stock',
        lowStock: p.stock > 0 && p.stock <= CONFIG.lowStockAt
    };
}

// Alterna secciones para que la primera vista mezcle ropa, relojes y accesorios
function interleaveByGroup(products) {
    const buckets = CONFIG.categoryOrder.map(g => products.filter(p => p.category === g));
    const out = [];
    for (let i = 0; buckets.some(b => i < b.length); i++) {
        buckets.forEach(b => { if (b[i]) out.push(b[i]); });
    }
    return out;
}

/* --------------------------------------------------------------------------
   Carrito
   -------------------------------------------------------------------------- */

class Cart {
    constructor() {
        this.items = this.loadCart() || [];
        this.total = 0;
        this.count = 0;
        this.updateCart();
    }

    // Cargar carrito desde LocalStorage
    loadCart() {
        try {
            const savedCart = localStorage.getItem(CART_KEY);
            return savedCart ? JSON.parse(savedCart) : null;
        } catch {
            return null;
        }
    }

    // Guardar carrito en LocalStorage
    saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(this.items));
    }

    // Agregar productos al carrito
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                quantity
            });
        }
        this.updateCart();
        this.bump();
    }

    // Quitar un producto; devuelve lo necesario para deshacer
    removeItem(productId) {
        const index = this.items.findIndex(item => item.id === productId);
        if (index === -1) return null;
        const [removed] = this.items.splice(index, 1);
        this.updateCart();
        return { removed, index };
    }

    restoreItem({ removed, index }) {
        this.items.splice(index, 0, removed);
        this.updateCart();
    }

    // Cambiar la cantidad de un producto
    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        if (!item) return;
        if (newQuantity <= 0) {
            this.removeItem(productId);
            return;
        }
        item.quantity = Math.min(newQuantity, 99);
        this.updateCart();
    }

    clear() {
        this.items = [];
        this.updateCart();
    }

    // Calcular totales
    calculateTotal() {
        this.subtotal = this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        this.count = this.items.reduce((count, item) => count + item.quantity, 0);
        this.shipping = this.subtotal === 0 || this.subtotal >= CONFIG.freeShippingFrom ? 0 : CONFIG.shippingCost;
        this.total = this.subtotal + this.shipping;
    }

    updateCart() {
        this.calculateTotal();
        this.saveCart();
        this.renderCart();
        this.updateCartCounter();
    }

    // Pintar la bolsa
    renderCart() {
        const list = document.getElementById('cartList');
        const emptyMessage = document.getElementById('cartEmptyMessage');
        const summary = document.getElementById('cartSummary');
        const empty = this.items.length === 0;

        emptyMessage.hidden = !empty;
        summary.hidden = empty;
        document.getElementById('cartTitleCount').textContent = empty ? '' : `(${this.count})`;

        list.innerHTML = this.items.map((item, i) => `
            <li class="cart-item" style="--i:${i}" data-id="${item.id}">
                <div class="vitrina">${vitrinaImg(item.image)}</div>
                <div>
                    <p class="cart-item__title">${esc(item.title)}</p>
                    <p class="cart-item__unit">${money(item.price)}</p>
                    <div class="cart-item__row">
                        <div class="qty qty--sm">
                            <button type="button" class="minus" data-id="${item.id}" aria-label="${esc(t('less'))}">${ICON.minus}</button>
                            <input type="number" class="cart-item-quantity" value="${item.quantity}" min="1" max="99" inputmode="numeric" data-id="${item.id}" aria-label="${esc(t('quantity'))}">
                            <button type="button" class="plus" data-id="${item.id}" aria-label="${esc(t('more'))}">${ICON.plus}</button>
                        </div>
                        <span class="cart-item__line">${money(item.price * item.quantity)}</span>
                    </div>
                    <button type="button" class="link-btn remove-item" data-id="${item.id}">${esc(t('remove'))}</button>
                </div>
            </li>
        `).join('');

        if (empty) return;

        const missing = CONFIG.freeShippingFrom - this.subtotal;
        const progress = Math.min(this.subtotal / CONFIG.freeShippingFrom, 1);
        document.getElementById('shipNote').innerHTML = `
            ${esc(missing > 0 ? t('freeMissing', money(missing)) : t('freeReached'))}
            <span class="ship-meter" aria-hidden="true"><span style="transform: scaleX(${progress})"></span></span>`;
        document.getElementById('cartSubtotal').textContent = money(this.subtotal);
        document.getElementById('cartShipping').textContent = this.shipping === 0 ? t('free') : money(this.shipping);
        document.getElementById('cartTotal').textContent = money(this.total);
        const checkout = document.getElementById('checkoutBtn');
        if (!checkout.disabled) checkout.textContent = t('payAmount', money(this.total));
    }

    updateCartCounter() {
        const badge = document.getElementById('cartCounter');
        badge.textContent = this.count;
        badge.dataset.empty = String(this.count === 0);
    }

    bump() {
        const badge = document.getElementById('cartCounter');
        if (prefersReducedMotion()) return;
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
    }
}

/* --------------------------------------------------------------------------
   Tienda
   -------------------------------------------------------------------------- */

class Store {
    constructor(endpoint = CONFIG.endpoint) {
        this.endpoint = endpoint;
        this.products = [];
        this.filteredProducts = [];
        this.currentSort = '';
        this.currentCategory = '';
        this.currentSearch = '';
        this.visibleCount = CONFIG.pageSize;
        this.cart = new Cart(); // carga el carrito guardado
        this.cartDrawer = document.getElementById('cartDrawer');
        this.productDialog = document.getElementById('productDialog');
    }

    async executeRequest() {
        this.renderSkeleton();
        try {
            const response = await fetch(this.endpoint);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            this.products = interleaveByGroup(
                data.products
                    .filter(p => GROUP_OF[p.category] && !CONFIG.excludeIds.includes(p.id))
                    .map(normalizeProduct)
            );
            this.filteredProducts = [...this.products];
            this.renderHero();
            this.renderCategories();
            this.applyFilters();
        } catch (error) {
            console.error('Error fetching products:', error);
            this.renderError();
        }
    }

    /* ---------- Render ---------- */

    renderSkeleton() {
        const container = document.getElementById('products-container');
        container.setAttribute('aria-busy', 'true');
        container.innerHTML = Array.from({ length: 8 }, () => `
            <div class="card card--skeleton" aria-hidden="true">
                <div class="vitrina"></div>
                <div class="card__body"><div class="sk"></div><div class="sk"></div></div>
            </div>`).join('');
    }

    renderError() {
        const container = document.getElementById('products-container');
        container.setAttribute('aria-busy', 'false');
        container.innerHTML = `
            <div class="grid-message">
                <h3>${esc(t('errorTitle'))}</h3>
                <p>${esc(t('errorBody'))}</p>
                <button type="button" class="btn btn--solid" data-action="retry">${esc(t('retry'))}</button>
            </div>`;
    }

    renderHero() {
        const product = this.products.find(p => p.id === CONFIG.featuredId) || this.products[0];
        if (!product) return;
        const img = document.getElementById('heroImage');
        img.onload = () => img.classList.add('is-loaded');
        img.setAttribute('fetchpriority', 'high');
        img.src = product.image;
        img.alt = product.title;
        document.getElementById('heroOpen').dataset.id = product.id;
        document.getElementById('heroOpen').setAttribute('aria-label', t('viewDetail', product.title));
        const name = document.getElementById('heroName');
        name.classList.remove('skeleton-text');
        name.textContent = product.title;
        document.getElementById('heroMeta').textContent = `${product.brand || categoryName(product.category)}, ${money(product.price)}`;
    }

    renderCategories() {
        const rail = document.getElementById('categoryRail');
        rail.innerHTML = CONFIG.categoryOrder.map(cat => {
            const items = this.products.filter(p => p.category === cat);
            if (!items.length) return '';
            const cover = items.find(p => p.id === CONFIG.categoryCovers[cat]) || items[0];
            return `
                <li data-reveal>
                    <button type="button" class="cat-tile" data-nav-category="${esc(cat)}">
                        <span class="vitrina">${vitrinaImg(cover.image)}</span>
                        <span class="placard">
                            <span class="placard__title">${esc(categoryName(cat))}</span>
                            <span class="placard__meta">${esc(t('pieces', items.length))}</span>
                        </span>
                    </button>
                </li>`;
        }).join('');
        Reveal.observe(rail);
    }

    ratingHTML(product) {
        const r = product.rating;
        if (!r) return '';
        return `<span class="rating" aria-label="${esc(t('reviewsLong', r.rate.toFixed(1), r.count))}">${ICON.star}<span aria-hidden="true">${r.rate.toFixed(1)}</span></span>`;
    }

    priceHTML(product, cls = 'card__price') {
        const was = product.listPrice
            ? ` <s class="price-was"><span class="visually-hidden">${esc(t('wasPrice', money(product.listPrice)))}</span><span aria-hidden="true">${money(product.listPrice)}</span></s>`
            : '';
        return `<span class="${cls}${product.listPrice ? ' is-sale' : ''}">${money(product.price)}${was}</span>`;
    }

    badgeHTML(product) {
        if (product.soldOut) return `<span class="badge badge--muted">${esc(t('soldOut'))}</span>`;
        if (product.discount) return `<span class="badge badge--sale">${esc(t('sale', product.discount))}</span>`;
        if (product.lowStock) return `<span class="badge">${esc(t('lowStock'))}</span>`;
        return '';
    }

    cardHTML(product, feature = false, side = '') {
        const soldOut = product.soldOut;
        const alt = product.altImage
            ? `<img class="img-alt" src="${esc(product.altImage)}" alt="" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')">`
            : '';
        const addAttrs = soldOut ? 'disabled aria-disabled="true"' : '';
        return `
            <article class="card product-card${feature ? ` card--feature card--${side}` : ''}${soldOut ? ' is-sold-out' : ''}${product.altImage ? ' has-alt' : ''}" data-id="${product.id}" data-reveal>
                <div class="card__media">
                    <button type="button" class="card__open" data-open="${product.id}" aria-label="${esc(t('viewDetail', product.title))}">
                        <span class="vitrina">${vitrinaImg(product.image, product.title)}${alt}</span>
                    </button>
                    ${this.badgeHTML(product)}
                    <div class="card__actions">
                        <button type="button" class="card__action" data-open="${product.id}">${ICON.eye}<span>${esc(t('quickView'))}</span></button>
                        <button type="button" class="card__action card__action--solid btn-add-to-cart" data-id="${product.id}" ${addAttrs}>${esc(soldOut ? t('soldOut') : t('addToBag'))}</button>
                    </div>
                </div>
                <div class="card__body">
                    <p class="card__brand">${product.brand ? esc(product.brand) : '&nbsp;'}</p>
                    <h3 class="card__title">${esc(product.title)}</h3>
                    <p class="card__meta"><span>${esc(categoryName(product.category))}</span>${this.ratingHTML(product)}</p>
                    <div class="card__foot">
                        ${this.priceHTML(product)}
                        <button type="button" class="add-btn btn-add-to-cart" data-id="${product.id}" ${addAttrs}>${esc(soldOut ? t('soldOut') : t('add'))}</button>
                    </div>
                </div>
            </article>`;
    }

    // Pintar los productos de la colección (por tandas)
    renderProducts(append = false) {
        const container = document.getElementById('products-container');
        const total = this.filteredProducts.length;
        container.setAttribute('aria-busy', 'false');
        document.getElementById('resultCount').textContent = t('products', total);

        if (total === 0) {
            container.innerHTML = `
                <div class="grid-message">
                    <h3>${esc(t('noResultsTitle'))}</h3>
                    <p>${esc(t('noResultsBody'))}</p>
                    <button type="button" class="btn btn--quiet" data-action="clear-filters">${esc(t('clearFilters'))}</button>
                </div>`;
            this.renderPager();
            return;
        }

        // Sin filtros, algunas piezas ocupan doble espacio: la rejilla se lee como una revista
        const editorial = !this.currentSearch && !this.currentCategory && !this.currentSort;
        const from = append ? container.querySelectorAll('.card').length : 0;
        const slice = this.filteredProducts.slice(0, this.visibleCount);
        let featureCount = slice.slice(0, from).filter(p => editorial && CONFIG.gridFeatures.includes(p.id)).length;

        const html = slice.slice(from).map(product => {
            const feature = editorial && CONFIG.gridFeatures.includes(product.id);
            const side = feature ? (featureCount++ % 2 === 0 ? 'right' : 'left') : '';
            return this.cardHTML(product, feature, side);
        }).join('');

        if (append) container.insertAdjacentHTML('beforeend', html);
        else container.innerHTML = html;
        Reveal.observe(container);
        this.renderPager();
    }

    renderPager() {
        const pager = document.getElementById('pager');
        const total = this.filteredProducts.length;
        const shown = Math.min(this.visibleCount, total);
        pager.hidden = total === 0;
        document.getElementById('pagerText').textContent = t('showing', shown, total);
        document.getElementById('pagerBar').style.transform = `scaleX(${total ? shown / total : 0})`;
        const btn = document.getElementById('loadMore');
        btn.hidden = shown >= total;
        btn.textContent = t('loadMore');
    }

    loadMore() {
        const firstNew = this.visibleCount;
        this.visibleCount += CONFIG.pageSize;
        this.renderProducts(true);
        // Lleva el foco a la primera pieza nueva para quien navega con teclado
        document.querySelectorAll('#products-container .card')[firstNew]?.querySelector('.card__open')?.focus({ preventScroll: true });
    }

    // Vista rápida: galería, marca, stock y opiniones
    showProductDetailsModal(product) {
        const body = document.getElementById('productDialogBody');
        const thumbs = product.images.length > 1 ? `
            <div class="pd-thumbs" role="group" aria-label="${esc(t('quickView'))}">
                ${product.images.map((src, i) => `
                    <button type="button" class="pd-thumb" data-photo="${i}" aria-pressed="${i === 0}" aria-label="${esc(t('photo', i + 1))}">
                        <img src="${esc(src)}" alt="" loading="lazy">
                    </button>`).join('')}
            </div>` : '';
        const reviews = product.reviews.length ? `
            <section class="pd-reviews" aria-labelledby="pdReviews">
                <h3 id="pdReviews">${esc(t('reviewsTitle'))} <span>${esc(t('reviewsCount', product.reviews.length))}</span></h3>
                <ul role="list">
                    ${product.reviews.map(r => `
                        <li>
                            <span class="rating" aria-label="${esc(t('reviewsLong', r.rating, 1))}">${ICON.star}<span aria-hidden="true">${r.rating}</span></span>
                            <p>${esc(r.comment)}</p>
                            <span class="pd-reviews__who">${esc(r.reviewerName)}</span>
                        </li>`).join('')}
                </ul>
            </section>` : '';
        const addAttrs = product.soldOut ? 'disabled aria-disabled="true"' : '';

        body.innerHTML = `
            <div class="pd-gallery">
                <div class="vitrina" id="pdStage">${vitrinaImg(product.image, product.title, true)}</div>
                ${thumbs}
            </div>
            <div class="pd">
                <button type="button" class="icon-btn pd__close" data-close-dialog aria-label="${esc(t('close'))}">${ICON.close}</button>
                <p class="pd__cat">${esc([product.brand, categoryName(product.category)].filter(Boolean).join(', '))}</p>
                <h2 class="pd__title" id="pdTitle">${esc(product.title)}</h2>
                <div class="pd__row">
                    ${this.priceHTML(product, 'pd__price')}
                    <span class="pd__rating">${this.ratingHTML(product)}</span>
                </div>
                ${product.soldOut ? `<p class="pd__stock">${esc(t('soldOut'))}</p>` : product.lowStock ? `<p class="pd__stock">${esc(t('lowStockLong', product.stock))}</p>` : ''}
                <p class="pd__desc">${esc(product.description)}</p>
                <div class="pd__buy">
                    <div class="qty" data-qty>
                        <button type="button" data-step="-1" aria-label="${esc(t('less'))}" ${addAttrs}>${ICON.minus}</button>
                        <output aria-label="${esc(t('quantity'))}">1</output>
                        <button type="button" data-step="1" aria-label="${esc(t('more'))}" ${addAttrs}>${ICON.plus}</button>
                    </div>
                    <button type="button" class="btn btn--solid btn-modal-add-to-cart" data-id="${product.id}" ${addAttrs}>${esc(product.soldOut ? t('soldOut') : t('addToBag'))}</button>
                </div>
                <ul class="pd__facts" role="list">
                    <li>${esc(t('factShip'))}</li>
                    <li>${esc(t('factReturn'))}</li>
                </ul>
                ${reviews}
            </div>`;

        const dialog = this.productDialog;
        if (!dialog.open) dialog.showModal();
        body.querySelector(product.soldOut ? '.pd__close' : '.btn-modal-add-to-cart').focus({ preventScroll: true });
    }

    // Cambia la foto principal de la vista rápida con un fundido corto
    showPhoto(index) {
        const product = this.products.find(p => p.id === Number(this.productDialog.querySelector('[data-id]')?.dataset.id));
        if (!product) return;
        const stage = document.getElementById('pdStage');
        const old = stage.querySelector('img');
        const next = document.createElement('img');
        next.alt = product.title;
        next.decoding = 'async';
        next.onload = () => {
            next.classList.add('is-loaded');
            old?.classList.add('is-leaving');
            setTimeout(() => old?.remove(), 320);
        };
        next.src = product.images[index];
        stage.appendChild(next);
        this.productDialog.querySelectorAll('.pd-thumb').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.photo) === index)));
    }

    /* ---------- Bolsa ---------- */

    openCart() {
        document.getElementById('orderDone').hidden = true;
        document.getElementById('cartItemsContainer').hidden = false;
        if (this.productDialog.open) this.productDialog.close();
        if (this.cartDrawer.open) return;
        this.cartDrawer.classList.add('is-entering');
        this.cartDrawer.showModal();
        clearTimeout(this._enterTimer);
        this._enterTimer = setTimeout(() => this.cartDrawer.classList.remove('is-entering'), 900);
    }

    goToCheckout() {
        this.openCart();
        document.getElementById('checkoutBtn').focus();
    }

    // Aviso + vuelo a la bolsa al añadir
    announceAdd(product, qty, img) {
        flyToBag(img);
        Toast.added(product, qty, {
            onView: () => this.openCart(),
            onCheckout: () => this.goToCheckout()
        });
    }

    closeCart() {
        closeDialog(this.cartDrawer);
    }

    async checkout() {
        if (this.cart.items.length === 0) return;
        const btn = document.getElementById('checkoutBtn');
        const amount = money(this.cart.total);
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner" aria-hidden="true"></span>${esc(t('processing'))}`;

        await new Promise(resolve => setTimeout(resolve, 1400)); // pago simulado

        const orderId = `#${Math.floor(100000 + Math.random() * 900000)}`;
        this.cart.clear();
        localStorage.removeItem(CART_KEY);
        btn.disabled = false;

        document.getElementById('cartItemsContainer').hidden = true;
        document.getElementById('cartSummary').hidden = true;
        document.getElementById('orderDoneText').textContent = t('orderText', orderId, amount);
        const done = document.getElementById('orderDone');
        done.hidden = false;
        done.querySelector('button').focus();
    }

    /* ---------- Idioma y tema ---------- */

    applyLanguage() {
        document.documentElement.lang = lang;
        document.title = t('meta.title');
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
        document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
        const toggle = document.getElementById('langToggle');
        toggle.textContent = lang === 'es' ? 'EN' : 'ES';
        this.syncThemeLabel();

        if (this.products.length) {
            this.renderHero();
            this.renderCategories();
            this.renderProducts();
        }
        this.cart.renderCart();
    }

    syncThemeLabel() {
        const dark = document.documentElement.dataset.theme === 'dark';
        document.getElementById('themeToggle').setAttribute('aria-label', t(dark ? 'themeToLight' : 'themeToDark'));
        document.querySelector('meta[name="theme-color"]').content = dark ? '#131A16' : '#F1F2EE';
    }

    /* ---------- Filtros ---------- */

    setCategory(category, scroll = false) {
        this.currentCategory = category;
        document.querySelectorAll('#categoryChips .chip').forEach(chip => {
            chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
        });
        document.querySelectorAll('.site-nav__link').forEach(link => {
            link.setAttribute('aria-current', String(link.dataset.navCategory === category));
        });
        this.applyFilters();
        if (scroll) document.getElementById('coleccion').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }

    // Aplicar búsqueda, categoría y orden
    applyFilters() {
        let list = [...this.products];

        if (this.currentSearch) {
            const searchTerm = this.currentSearch.toLowerCase().trim();
            list = list.filter(product =>
                product.title.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm) ||
                product.brand.toLowerCase().includes(searchTerm) ||
                product.subcategory.replace('-', ' ').includes(searchTerm) ||
                categoryName(product.category).toLowerCase().includes(searchTerm)
            );
        }

        if (this.currentCategory) {
            list = list.filter(product => product.category === this.currentCategory);
        }

        const sorters = {
            'price-asc': (a, b) => a.price - b.price,
            'price-desc': (a, b) => b.price - a.price,
            'rating': (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
            'az-asc': (a, b) => a.title.localeCompare(b.title),
            'az-desc': (a, b) => b.title.localeCompare(a.title)
        };
        if (sorters[this.currentSort]) list.sort(sorters[this.currentSort]);

        this.filteredProducts = list;
        this.visibleCount = CONFIG.pageSize;
        this.renderProducts();
    }

    /* ---------- Eventos ---------- */

    setupEventListeners() {
        const findProduct = id => this.products.find(p => p.id === Number(id));

        // Tema
        document.getElementById('themeToggle').addEventListener('click', () => {
            const dark = document.documentElement.dataset.theme !== 'dark';
            document.documentElement.dataset.theme = dark ? 'dark' : 'light';
            localStorage.setItem('theme', dark ? 'dark' : 'light');
            this.syncThemeLabel();
        });

        // Idioma
        document.getElementById('langToggle').addEventListener('click', () => {
            lang = lang === 'es' ? 'en' : 'es';
            localStorage.setItem('lang', lang);
            this.applyLanguage();
        });

        // Cabecera con filete al hacer scroll
        const header = document.querySelector('.site-header');
        const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // Atajo de búsqueda
        document.getElementById('searchShortcut').addEventListener('click', () => {
            const input = document.getElementById('searchInput');
            document.getElementById('coleccion').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            input.focus({ preventScroll: true });
        });

        // Búsqueda en vivo
        let searchTimer;
        document.getElementById('searchInput').addEventListener('input', e => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                this.currentSearch = e.target.value;
                this.applyFilters();
            }, 150);
        });

        // Orden
        document.getElementById('sortSelect').addEventListener('change', e => {
            this.currentSort = e.target.value;
            this.applyFilters();
        });

        // Bolsa
        document.getElementById('cartIcon').addEventListener('click', () => this.openCart());
        document.getElementById('closeCart').addEventListener('click', () => this.closeCart());
        document.getElementById('checkoutBtn').addEventListener('click', () => this.checkout());

        // Cerrar diálogos con Escape (con animación) o tocando el fondo
        [this.cartDrawer, this.productDialog].forEach(dialog => {
            dialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(dialog); });
            dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(dialog); });
        });

        // Clics delegados
        document.addEventListener('click', e => {
            const el = e.target.closest('button, a');
            if (!el) return;

            if (el.matches('[data-category]')) return this.setCategory(el.dataset.category);
            if (el.matches('[data-nav-category]')) return this.setCategory(el.dataset.navCategory, true);
            if (el.matches('[data-action="clear-filters"]')) {
                this.currentSearch = '';
                document.getElementById('searchInput').value = '';
                return this.setCategory('');
            }
            if (el.matches('[data-action="retry"]')) return this.executeRequest();
            if (el.matches('#loadMore')) return this.loadMore();
            if (el.matches('.pd-thumb')) return this.showPhoto(Number(el.dataset.photo));

            // Abrir detalle
            if (el.matches('[data-open], #heroOpen')) {
                const product = findProduct(el.dataset.open ?? el.dataset.id);
                if (product) this.showProductDetailsModal(product);
                return;
            }
            if (el.matches('[data-close-dialog]')) return closeDialog(this.productDialog);
            if (el.matches('[data-close-cart]')) return this.closeCart();

            // Añadir desde la rejilla
            if (el.matches('.btn-add-to-cart')) {
                const product = findProduct(el.dataset.id);
                if (!product || product.soldOut) return;
                this.cart.addItem(product);
                const card = el.closest('.card');
                card?.querySelectorAll('.btn-add-to-cart').forEach(btn => {
                    const label = btn.classList.contains('add-btn') ? t('add') : t('addToBag');
                    btn.classList.add('is-added');
                    btn.innerHTML = `${ICON.check}<span>${esc(t('added'))}</span>`;
                    clearTimeout(btn._reset);
                    btn._reset = setTimeout(() => {
                        btn.textContent = label;
                        btn.classList.remove('is-added');
                    }, 1600);
                });
                this.announceAdd(product, 1, card?.querySelector('.vitrina img:not(.img-alt)'));
                return;
            }

            // Cantidad en el detalle
            if (el.matches('[data-qty] [data-step]')) {
                const out = el.parentElement.querySelector('output');
                out.value = String(Math.min(99, Math.max(1, Number(out.value) + Number(el.dataset.step))));
                return;
            }

            // Añadir desde el detalle
            if (el.matches('.btn-modal-add-to-cart')) {
                const product = findProduct(el.dataset.id);
                const qty = Number(this.productDialog.querySelector('[data-qty] output').value) || 1;
                if (!product || product.soldOut) return;
                this.cart.addItem(product, qty);
                this.announceAdd(product, qty, this.productDialog.querySelector('#pdStage img.is-loaded:not(.is-leaving)'));
                closeDialog(this.productDialog);
                return;
            }

            // Cantidades en la bolsa
            if (el.matches('.minus, .plus')) {
                const id = Number(el.dataset.id);
                const item = this.cart.items.find(i => i.id === id);
                if (!item) return;
                if (el.matches('.minus') && item.quantity === 1) return this.removeWithUndo(id, e.detail === 0);
                this.cart.updateQuantity(id, item.quantity + (el.matches('.plus') ? 1 : -1));
                document.querySelector(`#cartList .${el.matches('.plus') ? 'plus' : 'minus'}[data-id="${id}"]`)?.focus();
                return;
            }

            if (el.matches('.remove-item')) return this.removeWithUndo(Number(el.dataset.id), e.detail === 0);
        });

        // Cantidad escrita a mano en la bolsa
        document.addEventListener('change', e => {
            if (!e.target.classList.contains('cart-item-quantity')) return;
            const id = Number(e.target.dataset.id);
            const n = parseInt(e.target.value, 10);
            this.cart.updateQuantity(id, Number.isNaN(n) || n < 1 ? 1 : n);
        });
    }

    removeWithUndo(id, fromKeyboard = false) {
        const row = document.querySelector(`#cartList .cart-item[data-id="${id}"]`);
        if (row && !prefersReducedMotion()) {
            row.style.pointerEvents = 'none';
            row.style.overflow = 'hidden';
            row.animate(
                [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(24px)' }],
                { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
            ).finished.then(() => {
                const h = row.offsetHeight;
                row.animate([{ height: `${h}px` }, { height: '0px', paddingTop: '0px', paddingBottom: '0px' }],
                    { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' })
                    .finished.then(() => this.finishRemove(id, fromKeyboard));
            });
            return;
        }
        this.finishRemove(id, fromKeyboard);
    }

    finishRemove(id, fromKeyboard = false) {
        const snapshot = this.cart.removeItem(id);
        if (!snapshot) return;
        const title = snapshot.removed.title.length > 32 ? snapshot.removed.title.slice(0, 30).trim() + '…' : snapshot.removed.title;

        // Con la bolsa abierta, el «deshacer» ocupa el lugar de la fila quitada
        if (this.cartDrawer.open) {
            const list = document.getElementById('cartList');
            const row = document.createElement('li');
            row.className = 'cart-undo';
            row.innerHTML = `<p>${esc(t('removed', title))}</p><button type="button" class="toast__link">${esc(t('undo'))}</button>`;
            list.insertBefore(row, list.children[snapshot.index] || null);
            const btn = row.querySelector('button');
            btn.addEventListener('click', () => this.cart.restoreItem(snapshot));
            if (fromKeyboard) btn.focus();
            setTimeout(() => {
                if (!row.isConnected) return;
                row.classList.add('is-leaving');
                setTimeout(() => row.remove(), 240);
            }, 6000);
            return;
        }

        Toast.show(t('removed', title), { label: t('undo'), onClick: () => this.cart.restoreItem(snapshot) });
    }
}

// Inicializar la tienda
document.getElementById('year').textContent = new Date().getFullYear();
Reveal.init();
Reveal.observe();
const store = new Store();
store.setupEventListeners();
store.applyLanguage();
store.executeRequest();
