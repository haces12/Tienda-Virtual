'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useShop } from '@/context/ShopContext';
import type { Product } from '@/data/products';
import { EASE_OUT } from '@/lib/format';

/* Botón de compra de las tarjetas. Si el producto pide talla o correa, abre la
   vista rápida para elegirla; si no, lo añade y confirma con un check. */
export function AddButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useCart();
  const { openQuickView } = useShop();
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (product.soldOut) {
    return (
      <button type="button" disabled className="btn btn-quiet min-h-10 px-4 text-[0.875rem]">
        Agotado
      </button>
    );
  }

  const needsChoice = Boolean(product.option);
  const label = needsChoice ? `Elegir ${product.option!.label.toLowerCase()}` : 'Añadir';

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
      className={`btn ${done ? 'btn-solid' : 'btn-quiet'} relative min-h-10 overflow-hidden px-4 text-[0.875rem] transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] ${compact ? '' : 'w-full'}`}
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
              {!needsChoice && <Plus size={16} strokeWidth={1.8} aria-hidden />} {label}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
