/* Catálogo de la tienda.
   Los productos vienen de DummyJSON y se completan aquí con lo que la API no trae:
   la sección de la tienda, tallas o correas, novedades y ediciones limitadas. */

import { ES, REVIEW_ES } from './translations';

export type Group = 'women' | 'men' | 'watches' | 'accessories' | 'tech';

export type ProductOption = { label: string; values: string[] };

export type Review = { rating: number; comment: string; reviewerName: string };

export type Product = {
  id: number;
  title: string;
  description: string;
  brand: string;
  group: Group;
  subcategory: string;
  price: number;
  listPrice: number | null;
  discount: number;
  images: string[];
  rating: number;
  reviews: Review[];
  stock: number;
  soldOut: boolean;
  lowStock: boolean;
  isNew: boolean;
  limited: boolean;
  option: ProductOption | null;
};

const ENDPOINT =
  'https://dummyjson.com/products?limit=0&select=title,description,category,price,discountPercentage,rating,stock,brand,images,availabilityStatus,reviews';

export const GROUPS: Record<Group, { name: string; subcategories: string[]; cover: number }> = {
  women: { name: 'Mujer', subcategories: ['womens-dresses', 'tops', 'womens-shoes'], cover: 177 },
  men: { name: 'Hombre', subcategories: ['mens-shirts', 'mens-shoes'], cover: 85 },
  watches: { name: 'Relojes', subcategories: ['mens-watches', 'womens-watches'], cover: 94 },
  accessories: { name: 'Accesorios', subcategories: ['womens-bags', 'womens-jewellery', 'sunglasses'], cover: 173 },
  tech: { name: 'Tecnología', subcategories: ['smartphones', 'laptops', 'tablets', 'mobile-accessories'], cover: 123 },
};

export const GROUP_ORDER: Group[] = ['women', 'men', 'watches', 'accessories', 'tech'];

export const SHOP = {
  freeShippingFrom: 50,
  shippingCost: 5.99,
  pageSize: 12,
  saleFrom: 18,
  lowStockAt: 5,
  limitedFrom: 5000,
  featuredId: 93,
  gridFeatures: [181, 90],
  newIds: [181, 179, 186, 90, 91, 93, 173, 156, 123, 160],
  excludeIds: [109, 110, 111, 112],
};

const SUB_TO_GROUP = Object.fromEntries(
  Object.entries(GROUPS).flatMap(([group, g]) => g.subcategories.map((sub) => [sub, group])),
) as Record<string, Group>;

function optionFor(subcategory: string): ProductOption | null {
  if (['womens-dresses', 'tops', 'mens-shirts'].includes(subcategory)) {
    return { label: 'Talla', values: ['XS', 'S', 'M', 'L', 'XL'] };
  }
  if (['womens-shoes', 'mens-shoes'].includes(subcategory)) {
    return { label: 'Talla', values: ['37', '38', '39', '40', '41', '42', '43', '44'] };
  }
  if (['mens-watches', 'womens-watches'].includes(subcategory)) {
    return { label: 'Correa', values: ['Original', 'Cuero negro', 'Malla de acero'] };
  }
  return null;
}

type ApiProduct = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating: number;
  stock: number;
  brand?: string;
  images?: string[];
  availabilityStatus?: string;
  reviews?: Review[];
};

function normalize(p: ApiProduct): Product {
  const discount = Math.round(p.discountPercentage ?? 0);
  const onSale = discount >= SHOP.saleFrom;
  return {
    id: p.id,
    title: ES[p.id]?.title ?? p.title,
    description: ES[p.id]?.description ?? p.description,
    brand: p.brand ?? '',
    group: SUB_TO_GROUP[p.category],
    subcategory: p.category,
    price: onSale ? Math.round(p.price * (100 - discount)) / 100 : p.price,
    listPrice: onSale ? p.price : null,
    discount: onSale ? discount : 0,
    images: (p.images ?? []).filter(Boolean),
    rating: p.rating,
    reviews: (p.reviews ?? []).map((r) => ({ ...r, comment: REVIEW_ES[r.comment] ?? r.comment })),
    stock: p.stock,
    soldOut: p.stock === 0 || p.availabilityStatus === 'Out of Stock',
    lowStock: p.stock > 0 && p.stock <= SHOP.lowStockAt,
    isNew: SHOP.newIds.includes(p.id),
    limited: p.price >= SHOP.limitedFrom,
    option: optionFor(p.category),
  };
}

// Alterna secciones para que la primera vista mezcle ropa, relojes y accesorios
function interleave(products: Product[]): Product[] {
  const buckets = GROUP_ORDER.map((g) => products.filter((p) => p.group === g));
  const out: Product[] = [];
  for (let i = 0; buckets.some((b) => i < b.length); i++) {
    for (const b of buckets) if (b[i]) out.push(b[i]);
  }
  return out;
}

// Se ejecuta durante el build: la tienda se publica como sitio estático
export async function getProducts(): Promise<Product[]> {
  const res = await fetch(ENDPOINT, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`DummyJSON respondió ${res.status}`);
  const data: { products: ApiProduct[] } = await res.json();
  return interleave(
    data.products
      .filter((p) => SUB_TO_GROUP[p.category] && !SHOP.excludeIds.includes(p.id))
      .map(normalize),
  );
}

export async function getProduct(id: number): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.id === id);
}

/* Fotografía de campaña (Unsplash, licencia gratuita de uso comercial) */
export const CAMPAIGN = {
  watches: {
    src: 'https://images.unsplash.com/photo-1616928231359-fc8b7e244c3b',
    alt: 'Reloj de esfera blanca con correa de cuero negro sobre fondo oscuro',
    credit: 'Marios Gkortsilas',
  },
  urban: {
    src: 'https://images.unsplash.com/photo-1532332248682-206cc786359f',
    alt: 'Hombre con chaqueta de borrego y gorro frente a un edificio de cristal',
    credit: 'Prince Akachi',
  },
  accessories: {
    src: 'https://images.unsplash.com/photo-1645561305502-63a9ba09ab09',
    alt: 'Retrato en blanco y negro de una mujer con gafas de sol y abrigo',
    credit: 'mojtaba mosayebzadeh',
  },
};

/* Vídeos de campaña (Pexels, licencia gratuita). Se sirven desde su CDN y,
   mientras cargan o si el sistema pide menos movimiento, se ve el fotograma fijo. */
export type Film = { src: string; srcSmall: string; poster: string; credit: string };

const pexels = (id: number, slug = `pexels-photo-${id}`): Film => ({
  src: `https://videos.pexels.com/video-files/${id}/${id}-hd_1366_720_25fps.mp4`,
  srcSmall: `https://videos.pexels.com/video-files/${id}/${id}-sd_960_506_25fps.mp4`,
  poster: `https://images.pexels.com/videos/${id}/${slug}.jpeg?auto=compress&w=1600`,
  credit: 'cottonbro studio',
});

/* Portada: vídeos y fotos que se suceden. Cada vídeo pasa al siguiente al
   terminar; cada foto se queda unos segundos con un zoom lento. */
export type Scene =
  | ({ kind: 'video' } & Film)
  | { kind: 'image'; src: string; alt: string; credit: string };

/* Vídeo grande del final de la página */
export const CLOSING_FILM = pexels(8443733);

/* Lookbook de temporada: cada foto lleva a la sección que la inspira */
export type Look = { id: string; src: string; alt: string; credit: string; title: string; group: Group };

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const LOOKBOOK: Look[] = [
  { id: 'blazer', src: u('1613915617430-8ab0fd7c6baf'), alt: 'Mujer con americana de cuadros y pantalón negro, mano en el bolsillo', credit: 'Chyntia Juls', title: 'Americana sobre negro', group: 'women' },
  { id: 'cuero', src: u('1620867286243-c5fe394733b6'), alt: 'Hombre con chaqueta de cuero negra junto a una pared blanca', credit: 'Khalid Boutchich', title: 'Cuero para todos los días', group: 'men' },
  { id: 'gafas', src: u('1754639347079-d8d8aa8c99f6'), alt: 'Mujer vestida de negro con gafas de sol blancas', credit: 'Sina Malek', title: 'Gafas que se notan', group: 'accessories' },
  { id: 'cuadros', src: u('1613209642416-6fd8bad78817'), alt: 'Hombre con abrigo de cuadros y corbata negra de noche', credit: 'Benyamin Bohlouli', title: 'Cuadros de noche', group: 'men' },
  { id: 'abrigo', src: u('1654536118851-7dc3b1875f7e'), alt: 'Mujer con abrigo negro largo caminando sobre un suelo de damero', credit: 'Louis Paulin', title: 'El abrigo largo', group: 'women' },
  { id: 'reloj', src: u('1564859227714-785fc80f4a12'), alt: 'Muñeca de un hombre con reloj de esfera blanca y correa negra', credit: 'Sincerely Media', title: 'Esfera blanca, correa negra', group: 'watches' },
  { id: 'sombrero', src: u('1495462911434-be47104d70fa'), alt: 'Retrato de mujer con sombrero negro de ala ancha sobre fondo negro', credit: 'Luke Braswell', title: 'Ala ancha', group: 'accessories' },
  { id: 'paso', src: u('1637248666519-350550c76c6d'), alt: 'Persona con traje y bolso de mano caminando sobre adoquines', credit: 'Peter Kokhanets', title: 'Traje y adoquín', group: 'men' },
];

export const SCENES: Scene[] = [
  { kind: 'video', ...pexels(6539172, 'business-business-woman-career-copy-space-6539172') },
  { kind: 'image', ...LOOKBOOK.find((l) => l.id === 'abrigo')! },
  { kind: 'video', ...pexels(8428486) },
  { kind: 'image', ...CAMPAIGN.accessories },
  { kind: 'video', ...pexels(7760062) },
];

export const unsplash = (src: string, w: number) => `${src}?auto=format&fit=crop&w=${w}&q=80`;
