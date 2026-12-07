'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { EASE_OUT, money } from '@/lib/format';

const DURATION = 4500;

/* Aviso discreto bajo la cabecera (abajo en móvil). Se pausa mientras
   el cursor o el foco están encima. */
export function AddedToast() {
  const { notice, isOpen, open, dismissNotice, count } = useCart();
  const [paused, setPaused] = useState(false);
  const visible = notice && !isOpen ? notice : null;

  useEffect(() => {
    if (!visible || paused) return;
    const t = window.setTimeout(dismissNotice, DURATION);
    return () => window.clearTimeout(t);
  }, [visible, paused, dismissNotice]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex justify-center sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-[84px]"
    >
      <AnimatePresence mode="popLayout">
        {visible && (
          <motion.div
            key={visible.stamp}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.2, ease: EASE_OUT } }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="pointer-events-auto flex w-full max-w-[380px] items-center gap-4 rounded-[10px] bg-paper p-3 pr-2 shadow-float"
          >
            <span className="vitrina relative block size-16 shrink-0 rounded-[6px]">
              <Image src={visible.line.image} alt="" fill sizes="64px" className="object-contain p-1.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.8125rem] text-muted">
                Añadido a la bolsa{visible.quantity > 1 ? ` (${visible.quantity})` : ''}
              </p>
              <p className="truncate text-[0.9375rem]">{visible.line.title}</p>
              <p className="text-[0.8125rem] tabular-nums text-muted">
                {visible.line.option ? `${visible.line.optionLabel}: ${visible.line.option}. ` : ''}
                {money(visible.line.price)}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                type="button"
                onClick={dismissNotice}
                aria-label="Cerrar aviso"
                className="grid size-8 place-items-center rounded-full text-muted hover:text-ink"
              >
                <X size={16} aria-hidden />
              </button>
              <button
                type="button"
                onClick={open}
                className="rounded-full bg-ink px-3.5 py-2 text-[0.8125rem] font-medium text-on-ink transition-transform duration-150 active:scale-[0.97]"
              >
                Ver bolsa ({count})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
