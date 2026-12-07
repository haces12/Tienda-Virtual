'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { GROUPS, SHOP, type Product } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';
import { FavButton } from './FavButton';
import { Gallery } from './Gallery';
import { ProductCard } from './ProductCard';
import { ProductPurchase } from './ProductPurchase';
import { Rating } from './Rating';

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const { setFilter } = useShop();

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-6 md:px-8">
        <nav aria-label="Ruta" className="text-[0.875rem] text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-ink">
                Inicio
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/#coleccion" onClick={() => setFilter(product.group)} className="hover:text-ink">
                {GROUPS[product.group].name}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="line-clamp-1 text-ink">
              {product.title}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="lg:col-span-7"
          >
            <Gallery product={product} priority sizes="(min-width: 1024px) 56vw, 100vw" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.08 }}
            className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start"
          >
            <p className="text-[0.875rem] text-muted">{product.brand || GROUPS[product.group].name}</p>
            <h1 className="serif mt-2 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.02em]">{product.title}</h1>
            <div className="mt-4">
              <Rating value={product.rating} count={product.reviews.length} />
            </div>
            <p className="mt-6 flex items-baseline gap-3 text-[1.5rem] tabular-nums">
              <span className={product.listPrice ? 'text-[#9a3b2a] dark:text-[#e79a84]' : ''}>{money(product.price)}</span>
              {product.listPrice && (
                <>
                  <span className="text-[1.0625rem] text-muted line-through">
                    <span className="sr-only">Antes </span>
                    {money(product.listPrice)}
                  </span>
                  <span className="text-[0.875rem] text-muted">Ahorras {money(product.listPrice - product.price)}</span>
                </>
              )}
            </p>
            <p className="mt-6 max-w-[52ch] leading-relaxed text-muted">{product.description}</p>

            <div className="mt-8">
              <ProductPurchase product={product} />
            </div>
            <div className="mt-4">
              <FavButton product={product} variant="inline" />
            </div>

            <div className="mt-10 divide-y divide-line border-y border-line">
              <Details title="Envío y devoluciones" open>
                Envío gratis en pedidos desde {money(SHOP.freeShippingFrom)}; por debajo, {money(SHOP.shippingCost)}. Llega en 2 a 4
                días laborables. Tienes 30 días para devolverlo sin coste.
              </Details>
              {product.option && (
                <Details title={product.option.label === 'Correa' ? 'Sobre las correas' : 'Guía de tallas'}>
                  {product.option.label === 'Correa'
                    ? 'La correa original es la que muestran las fotos. El cuero negro y la malla de acero se montan en el taller antes del envío, sin coste.'
                    : 'Si dudas entre dos tallas, elige la mayor: el cambio es gratuito durante 30 días.'}
                </Details>
              )}
            </div>
          </motion.div>
        </div>

        {product.reviews.length > 0 && (
          <section aria-labelledby="opiniones-titulo" className="mt-24">
            <h2 id="opiniones-titulo" className="serif text-[clamp(1.75rem,3vw,2.5rem)] tracking-[-0.015em]">
              Opiniones
            </h2>
            <ul role="list" className="mt-8 grid gap-6 md:grid-cols-3">
              {product.reviews.map((r, i) => (
                <li key={i} className="rounded-[6px] border border-line p-6">
                  <Rating value={r.rating} />
                  <p className="mt-3 text-[1.0625rem]">«{r.comment}»</p>
                  <p className="mt-4 text-[0.875rem] text-muted">{r.reviewerName}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionados-titulo" className="border-t border-line">
          <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-8">
            <h2 id="relacionados-titulo" className="serif text-[clamp(1.75rem,3vw,2.5rem)] tracking-[-0.015em]">
              También en {GROUPS[product.group].name.toLowerCase()}
            </h2>
            <ul role="list" className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

function Details({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group py-1">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[0.9375rem] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={18} aria-hidden className="text-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <p className="pb-5 pr-8 text-[0.9375rem] leading-relaxed text-muted">{children}</p>
    </details>
  );
}
