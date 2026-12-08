'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronRight, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useShop } from '@/context/ShopContext';
import type { Product } from '@/data/products';
import { EASE_OUT } from '@/lib/format';

/* Botón de compra de las tarjetas, siempre relleno para que sea la acción
   principal. «Añadir a la bolsa» (con +) mete el producto directamente;
   «Elegir talla/correa» (con flecha) abre la vista rápida para elegir antes. */
export function AddButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useCart();
  const { openQuickView } = useShop();
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (product.soldOut) {
    return (
      <button type="button" disabled className={`btn btn-quiet min-h-11 px-4 text-[0.875rem] ${compact ? '' : 'w-full'}`}>
        Agotado
      </button>
    );
  }

  const needsChoice = Boolean(product.option);
  const label = needsChoice ? `Elegir ${product.option!.label.toLowerCase()}` : compact ? 'Añadir' : 'Añadir a la bolsa';

  const onClick = () => {
    if (needsChoice) {
      openQuickView(product);
      return;
    }
    add(product);
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${needsChoice ? label : 'Añadir a la bolsa'}: ${product.title}`}
      className={`btn btn-solid relative min-h-11 overflow-hidden px-4 text-[0.875rem] transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] ${compact ? '' : 'w-full'}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={done ? 'done' : 'idle'}
          initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(2px)' }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
          className="flex items-center gap-1.5"
        >
          {done ? (
            <>
              <Check size={16} strokeWidth={2} aria-hidden /> Añadido
            </>
          ) : (
            <>
              {!needsChoice && <Plus size={16} strokeWidth={1.8} aria-hidden />}
              {label}
              {needsChoice && <ChevronRight size={16} strokeWidth={1.8} aria-hidden className="-mr-1" />}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
