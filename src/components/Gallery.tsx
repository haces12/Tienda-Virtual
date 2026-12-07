'use client';

import Image from 'next/image';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '@/data/products';
import { EASE_OUT } from '@/lib/format';
import { Badges } from './Badges';

export function Gallery({ product, sizes, priority = false }: { product: Product; sizes: string; priority?: boolean }) {
  const [index, setIndex] = useState(0);
  const images = product.images;

  return (
    <div className="flex flex-col gap-3">
      <div className="vitrina aspect-square rounded-[4px]">
        <AnimatePresence initial={false}>
          <motion.div
            key={images[index]}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="absolute inset-0"
          >
            <Image
              src={images[index]}
              alt={`${product.title}, foto ${index + 1} de ${images.length}`}
              fill
              priority={priority}
              sizes={sizes}
              className="object-contain p-8 md:p-12"
            />
          </motion.div>
        </AnimatePresence>
        <Badges product={product} className="absolute left-3 top-3" />
      </div>

      {images.length > 1 && (
        <ul role="list" aria-label="Fotos del producto" className="flex gap-2">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className="vitrina block size-16 rounded-[4px] ring-1 ring-line transition-[box-shadow,transform] duration-200 active:scale-[0.96] aria-[current]:ring-2 aria-[current]:ring-ink md:size-20"
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain p-2" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
