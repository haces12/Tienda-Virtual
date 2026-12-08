'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { GROUPS, GROUP_ORDER } from '@/data/products';
import { plural } from '@/lib/format';

export function CategoryRail() {
  const { products, setFilter } = useShop();

  return (
    <section aria-labelledby="secciones-titulo" className="mx-auto max-w-[1440px] px-5 pt-16 md:px-8 lg:pt-24">
      <h2 id="secciones-titulo" className="serif text-[1.75rem] tracking-[-0.01em]">
        Por sección
      </h2>
      <ul role="list" className="no-scrollbar relative -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
        {GROUP_ORDER.map((g) => {
          const cover = products.find((p) => p.id === GROUPS[g].cover);
          const count = products.filter((p) => p.group === g).length;
          return (
            <li key={g} className="w-[42vw] shrink-0 snap-start sm:w-[30vw] md:w-auto">
              <button
                type="button"
                onClick={() => setFilter(g, true)}
                className="group block w-full text-left transition-transform duration-150 ease-[var(--ease-out-strong)] active:scale-[0.98]"
              >
                <span className="vitrina block aspect-square rounded-[4px]">
                  {cover && (
                    <Image
                      src={cover.images[0]}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 20vw, 42vw"
                      className="object-contain p-6 transition-transform duration-500 ease-[var(--ease-out-strong)] group-hover:scale-[1.05]"
                    />
                  )}
                </span>
                <span className="mt-3 flex items-center justify-between gap-2">
                  <span>
                    <span className="block text-[1rem] font-medium">{GROUPS[g].name}</span>
                    <span className="block text-[0.8125rem] text-muted">{plural(count, 'pieza', 'piezas')}</span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden
                    className="text-muted transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
