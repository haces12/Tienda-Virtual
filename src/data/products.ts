/* Catálogo de la tienda.
   Los productos vienen de DummyJSON y se completan aquí con lo que la API no trae:
   la sección de la tienda, tallas o correas, novedades y ediciones limitadas. */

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
    title: p.title,
    description: p.description,
    brand: p.brand ?? '',
    group: SUB_TO_GROUP[p.category],
    subcategory: p.category,
    price: onSale ? Math.round(p.price * (100 - discount)) / 100 : p.price,
    listPrice: onSale ? p.price : null,
    discount: onSale ? discount : 0,
    images: (p.images ?? []).filter(Boolean),
    rating: p.rating,
    reviews: p.reviews ?? [],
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
  hero: {
    src: 'https://images.unsplash.com/photo-1603189343302-e603f7add05a',
    alt: 'Silueta con chaqueta negra de mangas amplias sobre fondo blanco',
    credit: 'Malicki M Beser',
  },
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

export const unsplash = (src: string, w: number) => `${src}?auto=format&fit=crop&w=${w}&q=80`;
