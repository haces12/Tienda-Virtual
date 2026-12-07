'use client';

import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import type { Product } from '@/data/products';
import { useFavorites } from '@/lib/favorites';

/* Corazón para guardar. variant="float" va sobre la foto; "inline" junto al
   botón de compra, con texto. */
export function FavButton({ product, variant = 'float' }: { product: Product; variant?: 'float' | 'inline' }) {
  const { has, toggle } = useFavorites();
  const saved = has(product.id);

  const heart = (
    <motion.span
      key={saved ? 'on' : 'off'}
      initial={saved ? { scale: 0.6 } : false}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', duration: 0.45, bounce: 0.5 }}
      className="grid place-items-center"
    >
      <Heart
        size={variant === 'float' ? 18 : 20}
        strokeWidth={1.6}
        aria-hidden
        className={
          saved
            ? variant === 'float'
              ? 'fill-[#9a3b2a] text-[#9a3b2a]'
              : 'fill-[#9a3b2a] text-[#9a3b2a] dark:fill-[#e79a84] dark:text-[#e79a84]'
            : ''
        }
      />
    </motion.span>
  );

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={saved}
        className="btn btn-quiet min-h-12 gap-2 px-5 transition-[box-shadow,transform] duration-200 active:scale-[0.97]"
      >
        {heart}
        {saved ? 'Guardado' : 'Guardar'}
        <span className="sr-only"> en favoritos</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(product.id)}
      aria-pressed={saved}
      aria-label={saved ? `Quitar de favoritos: ${product.title}` : `Guardar en favoritos: ${product.title}`}
      className="absolute right-2 top-2 grid size-11 place-items-center rounded-full text-[#1d2b24] transition-[background-color,transform] duration-200 hover:bg-white/80 active:scale-[0.92]"
    >
      {heart}
    </button>
  );
}
