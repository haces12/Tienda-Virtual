'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useShop } from '@/context/ShopContext';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/lib/favorites';
import { EASE_OUT, money, plural } from '@/lib/format';
import { ProductCard } from './ProductCard';

export function Favorites() {
  const { products } = useShop();
  const { ids } = useFavorites();
  const { add } = useCart();

  // Se respeta el orden en que se guardaron: lo último, primero
  const saved = ids.map((id) => products.find((p) => p.id === id)).filter((p) => p !== undefined);
  const ready = saved.filter((p) => !p.soldOut && !p.option);
  const total = saved.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 md:px-8">
      <div className="flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="serif text-[clamp(2.5rem,5vw,4.25rem)] leading-none tracking-[-0.02em]">Favoritos</h1>
          <p className="mt-3 text-muted" aria-live="polite">
            {saved.length
              ? `${plural(saved.length, 'pieza guardada', 'piezas guardadas')}, ${money(total)} en total.`
              : 'Guarda piezas con el corazón y las encontrarás aquí, aunque cierres la página.'}
          </p>
        </div>
        {ready.length > 1 && (
          <button
            type="button"
            onClick={() => ready.forEach((p) => add(p))}
            className="btn btn-solid self-start active:scale-[0.97] md:self-auto"
          >
            Añadir {ready.length} a la bolsa
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="flex flex-col items-start gap-4 py-20">
          <p className="serif text-[1.75rem]">Todavía no has guardado nada.</p>
          <Link href="/#coleccion" className="btn btn-solid active:scale-[0.97]">
            Ver la colección
          </Link>
        </div>
      ) : (
        <ul role="list" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {saved.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2, ease: EASE_OUT } }}
                transition={{ duration: 0.4, ease: EASE_OUT, layout: { type: 'spring', duration: 0.5, bounce: 0.1 } }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
