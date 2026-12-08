import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/data/products";
import { ProductDetail } from "@/components/ProductDetail";

// Todas las fichas se generan en el build; cualquier otro id es un 404
export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) return {};
  return {
    title: product.title,
    description: product.description,
    alternates: { canonical: `/producto/${product.id}/` },
    openGraph: { type: "website", title: product.title, description: product.description, images: product.images.slice(0, 1) },
    twitter: { card: "summary_large_image", title: product.title, description: product.description, images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: PageProps<"/producto/[id]">) {
  const { id } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.id === Number(id));
  if (!product) notFound();

  const related = products.filter((p) => p.group === product.group && p.id !== product.id).slice(0, 4);

  // Precio, stock y valoraciones en el formato que entienden los buscadores
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images,
    sku: String(product.id),
    ...(product.brand && { brand: { "@type": "Brand", name: product.brand } }),
    ...(product.reviews.length > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Math.round(product.rating * 10) / 10,
        reviewCount: product.reviews.length,
      },
    }),
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "USD",
      availability: product.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductDetail product={product} related={related} />
    </>
  );
}
