'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { useCart, type CartLine } from '@/context/CartContext';
import { useShop } from '@/context/ShopContext';
import { SHOP } from '@/data/products';
import { useDialog } from '@/lib/useDialog';
import { EASE_DRAWER, EASE_OUT, money, plural } from '@/lib/format';

type Order = { number: string; items: number; total: number };
type Stage = 'bag' | 'processing' | 'done';

export function CartDrawer() {
  const cart = useCart();
  const { setFilter } = useShop();
  const onHome = usePathname() === '/';
  const panel = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>('bag');
  const [order, setOrder] = useState<Order | null>(null);
  const [undo, setUndo] = useState<{ line: CartLine; index: number } | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);
  const payTimer = useRef<number | undefined>(undefined);

  const close = () => {
    cart.close();
    window.clearTimeout(undoTimer.current);
    setUndo(null);
    if (stage === 'done') {
      // Al volver a abrir, la bolsa vacía en lugar del recibo
      window.setTimeout(() => setStage('bag'), 400);
    }
  };

  useDialog(cart.isOpen, close, panel);
  useEffect(
    () => () => {
      window.clearTimeout(undoTimer.current);
      window.clearTimeout(payTimer.current);
    },
    [],
  );

  const remove = (key: string) => {
    const snapshot = cart.remove(key);
    if (!snapshot) return;
    setUndo(snapshot);
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 5000);
  };

  const checkout = () => {
    setStage('processing');
    setUndo(null);
    payTimer.current = window.setTimeout(() => {
      setOrder({
        number: `VT-${Math.floor(100000 + Math.random() * 900000)}`,
        items: cart.count,
        total: cart.total,
      });
      cart.clear();
      setStage('done');
    }, 1500);
  };

  const remaining = Math.max(0, SHOP.freeShippingFrom - cart.subtotal);
  const progress = Math.min(1, cart.subtotal / SHOP.freeShippingFrom);

  return (
    <AnimatePresence>
      {cart.isOpen && (
        <div key="bolsa" className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-[rgb(12_18_15/0.45)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
            aria-hidden
          />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bolsa-titulo"
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 0.32, ease: EASE_DRAWER } }}
            transition={{ duration: 0.5, ease: EASE_DRAWER }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-paper shadow-float outline-none"
          >
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-6 pr-3">
              <h2 id="bolsa-titulo" className="serif text-[1.5rem]">
                Tu bolsa
                {stage === 'bag' && cart.count > 0 && (
                  <span className="ml-2 font-sans text-[0.9375rem] text-muted">{plural(cart.count, 'artículo', 'artículos')}</span>
                )}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar la bolsa"
                className="grid size-11 place-items-center rounded-full transition-[background-color,transform] duration-200 hover:bg-paper-2 active:scale-[0.95]"
              >
                <X size={20} strokeWidth={1.6} aria-hidden />
              </button>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              {stage === 'done' && order ? (
                <Receipt key="recibo" order={order} onClose={close} />
              ) : (
                <motion.div
                  key="lista"
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {cart.lines.length > 0 && (
                    <div className="shrink-0 border-b border-line px-6 py-4" aria-live="polite">
                      <p className="flex items-center gap-2 text-[0.875rem]">
                        {remaining > 0 ? (
                          <>
                            Te faltan <strong className="font-medium tabular-nums">{money(remaining)}</strong> para el envío gratis.
                          </>
                        ) : (
                          <>
                            <Check size={16} className="text-brass" aria-hidden /> Tu envío es gratis.
                          </>
                        )}
                      </p>
                      <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-line" aria-hidden>
                        <motion.div
                          className="h-full origin-left rounded-full bg-ink"
                          initial={false}
                          animate={{ scaleX: progress }}
                          transition={{ duration: 0.6, ease: EASE_OUT }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
                    {cart.lines.length === 0 && !undo ? (
                      <div className="flex h-full flex-col items-start justify-center gap-4 py-16">
                        <p className="serif text-[2rem] leading-tight">Tu bolsa está vacía.</p>
                        <p className="text-muted">Lo que añadas aparecerá aquí y se guarda aunque cierres la página.</p>
                        <Link
                          href="/#coleccion"
                          onClick={(e) => {
                            if (onHome) e.preventDefault();
                            close();
                            setFilter('all', onHome);
                          }}
                          className="btn btn-solid mt-2 active:scale-[0.97]"
                        >
                          Ver la colección
                        </Link>
                      </div>
                    ) : (
                      <ul role="list" className="divide-y divide-line">
                        <AnimatePresence initial={false} mode="popLayout">
                          {cart.lines.map((line) => (
                            <motion.li
                              key={line.key}
                              layout
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: 48, transition: { duration: 0.22, ease: EASE_OUT } }}
                              transition={{ duration: 0.35, ease: EASE_OUT, layout: { type: 'spring', duration: 0.4, bounce: 0 } }}
                              className="flex gap-4 py-5"
                            >
                              <LineItem line={line} onRemove={() => remove(line.key)} onQty={(q) => cart.setQuantity(line.key, q)} />
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    )}

                    <AnimatePresence>
                      {undo && (
                        <motion.div
                          key="deshacer"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT }}
                          className="my-4 flex items-center justify-between gap-3 rounded-[6px] bg-paper-2 px-4 py-3 text-[0.875rem]"
                          role="status"
                        >
                          <span className="line-clamp-1">Has quitado {undo.line.title}.</span>
                          <button
                            type="button"
                            onClick={() => {
                              cart.restore(undo);
                              setUndo(null);
                            }}
                            className="min-h-9 shrink-0 font-medium underline underline-offset-4"
                          >
                            Deshacer
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {cart.lines.length > 0 && (
                    <footer className="shrink-0 border-t border-line px-6 pb-6 pt-5">
                      <dl className="space-y-1.5 text-[0.9375rem]">
                        <div className="flex justify-between">
                          <dt className="text-muted">Subtotal</dt>
                          <dd className="tabular-nums">{money(cart.subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted">Envío</dt>
                          <dd className="tabular-nums">{cart.shipping ? money(cart.shipping) : 'Gratis'}</dd>
                        </div>
                        <div className="flex justify-between pt-2 text-[1.0625rem] font-medium">
                          <dt>Total</dt>
                          <dd className="tabular-nums">{money(cart.total)}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        onClick={checkout}
                        disabled={stage === 'processing'}
                        className="btn btn-solid mt-5 w-full transition-[background-color,transform,opacity] duration-200 active:scale-[0.98] disabled:opacity-100"
                      >
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={stage}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2, ease: EASE_OUT }}
                            className="flex items-center gap-2.5"
                          >
                            {stage === 'processing' ? (
                              <>
                                <span className="size-4 animate-spin rounded-full border-2 border-on-ink/30 border-t-on-ink" aria-hidden />
                                Procesando el pago…
                              </>
                            ) : (
                              <>Finalizar compra</>
                            )}
                          </motion.span>
                        </AnimatePresence>
                      </button>
                      <p className="mt-3 text-center text-[0.8125rem] text-muted">Tienda de demostración: no se hace ningún cargo.</p>
                    </footer>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function LineItem({ line, onRemove, onQty }: { line: CartLine; onRemove: () => void; onQty: (q: number) => void }) {
  return (
    <>
      <Link href={`/producto/${line.id}`} className="vitrina block h-[104px] w-[84px] shrink-0 rounded-[4px]" tabIndex={-1} aria-hidden>
        <Image src={line.image} alt="" fill sizes="84px" className="object-contain p-2" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/producto/${line.id}`} className="line-clamp-2 text-[0.9375rem] leading-snug hover:underline hover:underline-offset-4">
              {line.title}
            </Link>
            {line.option && (
              <p className="mt-0.5 text-[0.8125rem] text-muted">
                {line.optionLabel}: {line.option}
              </p>
            )}
          </div>
          <p className="shrink-0 text-[0.9375rem] tabular-nums">{money(line.price * line.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex h-9 items-center rounded-full border border-line" role="group" aria-label={`Cantidad de ${line.title}`}>
            <button
              type="button"
              onClick={() => onQty(line.quantity - 1)}
              aria-label={line.quantity === 1 ? `Quitar ${line.title}` : 'Quitar una unidad'}
              className="grid size-9 place-items-center rounded-full"
            >
              <Minus size={14} aria-hidden />
            </button>
            <span className="w-6 text-center text-[0.875rem] tabular-nums">{line.quantity}</span>
            <button
              type="button"
              onClick={() => onQty(line.quantity + 1)}
              disabled={line.quantity >= 99}
              aria-label="Añadir una unidad"
              className="grid size-9 place-items-center rounded-full disabled:opacity-40"
            >
              <Plus size={14} aria-hidden />
            </button>
          </div>
          <button type="button" onClick={onRemove} className="min-h-9 text-[0.8125rem] text-muted underline underline-offset-4 hover:text-ink">
            Quitar
          </button>
        </div>
      </div>
    </>
  );
}

function Receipt({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="flex flex-1 flex-col items-start justify-center gap-5 px-6 pb-16"
      role="status"
    >
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden className="text-ink">
        <motion.circle
          cx="32"
          cy="32"
          r="30"
          stroke="currentColor"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
        <motion.path
          d="M20 33.5l8 8 16-17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.55 }}
        />
      </svg>
      <h3 className="serif text-[2.25rem] leading-tight">Pedido confirmado</h3>
      <p className="text-muted">
        {plural(order.items, 'artículo', 'artículos')} por <span className="tabular-nums text-ink">{money(order.total)}</span>. Tu
        número de pedido es <span className="font-medium text-ink">{order.number}</span>.
      </p>
      <p className="text-[0.875rem] text-muted">Es una tienda de demostración: no se ha hecho ningún cargo.</p>
      <button type="button" onClick={onClose} className="btn btn-solid mt-2 active:scale-[0.97]">
        Seguir comprando
      </button>
    </motion.div>
  );
}
