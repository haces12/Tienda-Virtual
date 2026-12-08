'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Eye, Star } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import type { Product } from '@/data/products';
import { money } from '@/lib/format';
import { AddButton } from './AddButton';
import { Badges } from './Badges';
import { FavButton } from './FavButton';


export function ProductCard({ product, feature = false }: { product: Product; feature?: boolean }) {
  const { openQuickView } = useShop();
  const [first, second] = product.images;
  const href = `/producto/${product.id}`;

  return (
    <article className="group flex h-full flex-col">
      <div
        className={`vitrina rounded-[4px] ${feature ? 'aspect-[4/5] sm:aspect-[16/11] md:aspect-auto md:flex-1 md:min-h-[420px]' : 'aspect-[4/5]'}`}
      >
        {/* Clic en la foto: ficha completa del producto. La vista rápida va en su propio botón. */}
        <Link href={href} className="absolute inset-0 block" tabIndex={-1} aria-hidden>
          <Image
            src={first}
            alt=""
            fill
            sizes={feature ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw'}
            className={`object-contain transition-[opacity,transform] duration-500 ease-[var(--ease-out-strong)] group-hover:scale-[1.03] ${
              feature ? 'p-10 lg:p-16' : 'p-6 md:p-8'
            } ${second ? 'group-hover:opacity-0' : ''}`}
          />
          {second && (
            <Image
              src={second}
              alt=""
              fill
              sizes={feature ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw'}
              className={`hidden object-contain opacity-0 transition-[opacity,transform] [@media(hover:hover)_and_(pointer:fine)]:block duration-500 ease-[var(--ease-out-strong)] group-hover:scale-[1.03] group-hover:opacity-100 ${
                feature ? 'p-10 lg:p-16' : 'p-6 md:p-8'
              }`}
            />
          )}
        </Link>

        <Badges product={product} className="absolute left-3 top-3 max-w-[calc(100%-4rem)]" />
        <FavButton product={product} />

        {/* Ratón: barra que sube al pasar por encima. Táctil: icono siempre visible. */}
        <button
          type="button"
          onClick={() => openQuickView(product)}
          className={`absolute inset-x-3 bottom-3 hidden h-11 translate-y-2 items-center justify-center gap-2 rounded-full bg-white/90 text-[0.875rem] font-medium text-[#1d2b24] opacity-0 shadow-[0_0_0_1px_#d2d6ce] backdrop-blur transition-[opacity,transform] duration-300 ease-[var(--ease-out-strong)] group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 active:scale-[0.98] [@media(hover:hover)_and_(pointer:fine)]:flex`}
        >
          <Eye size={16} strokeWidth={1.7} aria-hidden />
          Vista rápida<span className="sr-only">: {product.title}</span>
        </button>
        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`Vista rápida: ${product.title}`}
          className={`absolute bottom-2 right-2 grid size-11 place-items-center rounded-full bg-white/90 text-[#1d2b24] shadow-[0_0_0_1px_#d2d6ce] active:scale-[0.95] [@media(hover:hover)_and_(pointer:fine)]:hidden`}
        >
          <Eye size={18} strokeWidth={1.7} aria-hidden />
        </button>
      </div>

      <div className={`flex flex-col gap-1 pt-4 ${feature ? '' : 'flex-1'}`}>
        <p className="min-h-[1.25rem] text-[0.8125rem] text-muted">{product.brand || ' '}</p>
        <h3 className={`${feature ? 'serif text-[1.5rem] leading-tight lg:text-[1.875rem]' : 'text-[0.9375rem] leading-snug'}`}>
          <Link href={href} className="decoration-1 underline-offset-4 hover:underline">
            {product.title}
          </Link>
        </h3>
        {product.rating > 0 && (
          <p className="flex items-center gap-1 text-[0.8125rem] text-muted">
            <Star size={13} strokeWidth={1.4} aria-hidden className="fill-brass text-brass" />
            <span className="sr-only">Valoración: </span>
            <span className="tabular-nums text-ink">{(Math.round(product.rating * 10) / 10).toLocaleString('es')}</span>
            <span className="sr-only"> de 5</span>
            {product.reviews.length > 0 && (
              <span>
                ({product.reviews.length} {product.reviews.length === 1 ? 'opinión' : 'opiniones'})
              </span>
            )}
          </p>
        )}
        <p className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span className={product.listPrice ? 'text-[#9a3b2a] dark:text-[#e79a84]' : ''}>{money(product.price)}</span>
          {product.listPrice && (
            <span className="text-[0.875rem] text-muted line-through">
              <span className="sr-only">Antes </span>
              {money(product.listPrice)}
            </span>
          )}
        </p>
        <div className={`mt-auto pt-3 ${feature ? 'max-w-[220px]' : ''}`}>
          <AddButton product={product} />
        </div>
      </div>
    </article>
  );
}
