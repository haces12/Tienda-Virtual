'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { GROUPS } from '@/data/products';
import { useDialog } from '@/lib/useDialog';
import { EASE_OUT, money } from '@/lib/format';
import { FavButton } from './FavButton';
import { Gallery } from './Gallery';
import { ProductPurchase } from './ProductPurchase';
import { Rating } from './Rating';

export function QuickView() {
  const { quickView: product, closeQuickView } = useShop();
  const panel = useRef<HTMLDivElement>(null);
  useDialog(Boolean(product), closeQuickView, panel);

  return (
    <AnimatePresence>
      {product && (
        <div key="vista-rapida" className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-[rgb(12_18_15/0.5)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeQuickView}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vista-rapida-titulo"
            tabIndex={-1}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.18, ease: EASE_OUT } }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[14px] bg-paper shadow-float outline-none md:max-w-[960px] md:rounded-[8px]"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Cerrar vista rápida"
              className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-paper/90 transition-[background-color,transform] duration-200 hover:bg-paper-2 active:scale-[0.95]"
            >
              <X size={20} strokeWidth={1.6} aria-hidden />
            </button>

            <div className="grid gap-8 p-5 md:grid-cols-2 md:p-8">
              <Gallery key={product.id} product={product} sizes="(min-width: 768px) 460px, 100vw" />

              <div className="flex flex-col md:pt-6">
                <p className="text-[0.875rem] text-muted">
                  {product.brand ? `${product.brand}, ` : ''}
                  {GROUPS[product.group].name.toLowerCase()}
                </p>
                <h2 id="vista-rapida-titulo" className="serif mt-2 pr-10 text-[clamp(1.75rem,3vw,2.375rem)] leading-[1.05] tracking-[-0.015em]">
                  {product.title}
                </h2>
                <div className="mt-3">
                  <Rating value={product.rating} count={product.reviews.length} />
                </div>
                <p className="mt-5 flex items-baseline gap-3 text-[1.25rem] tabular-nums">
                  <span className={product.listPrice ? 'text-[#9a3b2a] dark:text-[#e79a84]' : ''}>{money(product.price)}</span>
                  {product.listPrice && (
                    <span className="text-[1rem] text-muted line-through">
                      <span className="sr-only">Antes </span>
                      {money(product.listPrice)}
                    </span>
                  )}
                </p>
                <p className="mt-4 line-clamp-4 text-[0.9375rem] leading-relaxed text-muted">{product.description}</p>

                <div className="mt-7">
                  <ProductPurchase key={product.id} product={product} onAdded={closeQuickView} />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <FavButton product={product} variant="inline" />
                <Link
                  href={`/producto/${product.id}`}
                  onClick={closeQuickView}
                  className="inline-flex min-h-11 items-center self-start text-[0.9375rem] font-medium underline decoration-line underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-ink"
                >
                  Ver todos los detalles
                </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
