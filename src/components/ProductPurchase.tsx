'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';

/* Elegir talla o correa, cantidad y añadir. Lo comparten la vista rápida y la ficha. */
export function ProductPurchase({ product, onAdded }: { product: Product; onAdded?: () => void }) {
  const { add } = useCart();
  const id = useId();
  const [choice, setChoice] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const max = Math.max(1, Math.min(product.stock, 10));

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const submit = () => {
    if (product.option && !choice) {
      setMissing(true);
      document.getElementById(`${id}-0`)?.focus();
      return;
    }
    add(product, qty, choice);
    if (onAdded) {
      onAdded();
      return;
    }
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1800);
  };

  return (
    <div className="space-y-6">
      {product.option && (
        <fieldset>
          <legend className="flex w-full items-baseline justify-between text-[0.9375rem]">
            <span>
              {product.option.label}
              {choice && <span className="text-muted">: {choice}</span>}
            </span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.option.values.map((v, i) => (
              <label key={v} className="relative">
                <input
                  id={`${id}-${i}`}
                  type="radio"
                  name={`${id}-option`}
                  value={v}
                  checked={choice === v}
                  disabled={product.soldOut}
                  onChange={() => {
                    setChoice(v);
                    setMissing(false);
                  }}
                  className="peer sr-only"
                />
                <span className="flex h-11 min-w-12 cursor-pointer items-center justify-center rounded-full border border-line px-4 text-[0.9375rem] transition-[background-color,color,border-color,transform] duration-200 hover:border-ink active:scale-[0.96] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-on-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-50">
                  {v}
                </span>
              </label>
            ))}
          </div>
          <p aria-live="polite" className="min-h-6 pt-2 text-[0.875rem] text-[#9a3b2a] dark:text-[#e79a84]">
            {missing ? `Elige una ${product.option.label.toLowerCase()} para añadirlo a la bolsa.` : ''}
          </p>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-line" role="group" aria-label="Cantidad">
          <button
            type="button"
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            disabled={qty <= 1 || product.soldOut}
            aria-label="Quitar una unidad"
            className="grid size-11 place-items-center rounded-full disabled:opacity-40"
          >
            <Minus size={16} aria-hidden />
          </button>
          <output aria-live="polite" className="w-8 text-center tabular-nums">
            {qty}
          </output>
          <button
            type="button"
            onClick={() => setQty((n) => Math.min(max, n + 1))}
            disabled={qty >= max || product.soldOut}
            aria-label="Añadir una unidad"
            className="grid size-11 place-items-center rounded-full disabled:opacity-40"
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={product.soldOut}
          data-autofocus={product.option ? undefined : true}
          className="btn btn-solid relative min-w-56 flex-1 overflow-hidden transition-[background-color,transform] duration-200 active:scale-[0.97]"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={done ? 'done' : 'idle'}
              initial={{ opacity: 0, y: 12, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(2px)' }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="flex items-center gap-2"
            >
              {product.soldOut ? (
                'Agotado'
              ) : done ? (
                <>
                  <Check size={18} aria-hidden /> Añadido a la bolsa
                </>
              ) : (
                <>
                  Añadir a la bolsa <span className="tabular-nums opacity-70">{money(product.price * qty)}</span>
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <p className="flex items-center gap-2 text-[0.875rem] text-muted">
        <span
          aria-hidden
          className={`size-2 rounded-full ${product.soldOut ? 'bg-[#9a3b2a]' : product.lowStock ? 'bg-brass' : 'bg-[#3f7d5a]'}`}
        />
        {product.soldOut
          ? 'Agotado por ahora.'
          : product.lowStock
            ? `Quedan ${product.stock}. Sale del almacén en 24 horas.`
            : 'En stock. Sale del almacén en 24 horas.'}
      </p>
    </div>
  );
}
