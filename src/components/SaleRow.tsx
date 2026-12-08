'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { ProductCard } from './ProductCard';

/* Rebajas y últimas unidades: los descuentos reales y lo que se está acabando,
   juntos y arriba, para que no haya que buscarlos en la rejilla. */
export function SaleRow() {
  const { products, setFilter } = useShop();
  const rail = useRef<HTMLUListElement>(null);

  const items = products
    .filter((p) => !p.soldOut && (p.discount > 0 || p.lowStock))
    .sort((a, b) => b.discount - a.discount || Number(b.lowStock) - Number(a.lowStock))
    .slice(0, 8);
  const onSale = products.filter((p) => p.discount > 0);
  const best = Math.max(0, ...onSale.map((p) => p.discount));
  if (!items.length) return null;

  const scroll = (dir: 1 | -1) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="rebajas-titulo" className="mx-auto max-w-[1440px] px-5 pt-16 md:px-8 lg:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="rebajas-titulo" className="serif text-[1.75rem] tracking-[-0.01em]">
            Rebajas y últimas unidades
          </h2>
          <p className="mt-2 text-muted">Hasta un −{best}% y piezas a punto de agotarse.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/#coleccion"
            onClick={(e) => {
              e.preventDefault();
              setFilter('sale', true);
            }}
            className="mr-2 inline-flex min-h-11 items-center text-[0.9375rem] underline decoration-line underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-ink"
          >
            Ver las {onSale.length} rebajas
          </Link>
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => scroll(dir as 1 | -1)}
              aria-label={dir < 0 ? 'Ver anteriores' : 'Ver siguientes'}
              className="hidden size-11 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--line)] transition-[box-shadow,transform] duration-200 hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-[0.94] md:grid"
            >
              {dir < 0 ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={rail}
        role="list"
        className="no-scrollbar relative -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:scroll-px-0 md:px-0 lg:gap-6"
      >
        {items.map((p) => (
          <li key={p.id} className="w-[46vw] shrink-0 snap-start sm:w-[31vw] lg:w-[calc((100%-4.5rem)/4.25)]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
