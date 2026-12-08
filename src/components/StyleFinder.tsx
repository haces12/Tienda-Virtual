'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Star } from 'lucide-react';
import { useShop, type Filter } from '@/context/ShopContext';
import type { Product } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';
import { AddButton } from './AddButton';

type Who = 'women' | 'men' | 'gift';
type What = 'clothes' | 'watch' | 'accessory' | 'tech';
type Budget = 'low' | 'mid' | 'high';
type Answers = { who?: Who; what?: What; budget?: Budget };

const QUESTIONS = [
  {
    key: 'who',
    title: '¿Para quién es?',
    options: [
      { value: 'women', label: 'Para mí (mujer)' },
      { value: 'men', label: 'Para mí (hombre)' },
      { value: 'gift', label: 'Es un regalo' },
    ],
  },
  {
    key: 'what',
    title: '¿Qué buscas?',
    options: [
      { value: 'clothes', label: 'Ropa o calzado' },
      { value: 'watch', label: 'Un reloj' },
      { value: 'accessory', label: 'Un accesorio' },
      { value: 'tech', label: 'Tecnología' },
    ],
  },
  {
    key: 'budget',
    title: '¿Cuánto quieres gastar?',
    options: [
      { value: 'low', label: 'Menos de $50' },
      { value: 'mid', label: 'De $50 a $200' },
      { value: 'high', label: 'Más de $200' },
    ],
  },
] as const;

const RANGES: Record<Budget, [number, number]> = { low: [0, 50], mid: [50, 200], high: [200, Infinity] };

function recommend(products: Product[], a: Required<Answers>) {
  let pool = products.filter((p) => !p.soldOut);
  if (a.what === 'clothes') pool = pool.filter((p) => (a.who === 'gift' ? p.group === 'women' || p.group === 'men' : p.group === a.who));
  if (a.what === 'watch')
    pool = pool.filter((p) => p.group === 'watches' && (a.who === 'gift' || p.subcategory === `${a.who === 'women' ? 'womens' : 'mens'}-watches`));
  if (a.what === 'accessory') pool = pool.filter((p) => p.group === 'accessories' && (a.who !== 'men' || p.subcategory === 'sunglasses'));
  if (a.what === 'tech') pool = pool.filter((p) => p.group === 'tech');

  const [min, max] = RANGES[a.budget];
  const inRange = pool.filter((p) => p.price >= min && p.price < max).sort((x, y) => y.rating - x.rating);
  // Si hay menos de tres en ese precio, se completa con lo más cercano
  const dist = (p: Product) => (p.price < min ? min - p.price : p.price - max);
  const nearest = pool.filter((p) => !inRange.includes(p)).sort((x, y) => dist(x) - dist(y));
  return { picks: [...inRange, ...nearest].slice(0, 3), exact: inRange.length > 0 };
}

const SECTION: Record<What, Filter> = { clothes: 'all', watch: 'watches', accessory: 'accessories', tech: 'tech' };

/* Buscador de tres preguntas: lleva a una pieza concreta en unos segundos */
export function StyleFinder() {
  const { products, setFilter } = useShop();
  const [answers, setAnswers] = useState<Answers>({});
  const step = QUESTIONS.findIndex((q) => !answers[q.key]);
  const done = step === -1;
  const result = done ? recommend(products, answers as Required<Answers>) : null;
  const question = done ? null : QUESTIONS[step];

  const sectionFilter: Filter | null = answers.what
    ? answers.what === 'clothes'
      ? answers.who === 'gift'
        ? 'all'
        : (answers.who as Filter)
      : SECTION[answers.what]
    : null;

  return (
    <section aria-labelledby="buscador-titulo" className="bg-[#16201b] text-[#eef1ec] [&_:focus-visible]:outline-[#eef1ec]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-8 lg:py-24">
        <h2 id="buscador-titulo" className="serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.02em]">
          Encuentra tu pieza en 3 pasos
        </h2>
        <p className="mt-3 max-w-[48ch] text-[1.0625rem] text-[#eef1ec]/80">Responde tres preguntas y te llevamos a lo que buscas.</p>

        <div className="mt-10 grid overflow-hidden rounded-[6px] md:grid-cols-[1.15fr_1fr]">
          <div className="bg-paper p-6 text-ink md:p-10">
            {/* Respuestas ya dadas: se pueden tocar para cambiarlas */}
            {step !== 0 && (
              <ul role="list" className="mb-6 flex flex-wrap gap-2">
                {QUESTIONS.map((q, i) => {
                  const value = answers[q.key];
                  if (!value) return null;
                  const label = q.options.find((o) => o.value === value)?.label;
                  return (
                    <li key={q.key}>
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((a) => Object.fromEntries(QUESTIONS.slice(0, i).map((x) => [x.key, a[x.key]])) as Answers)
                        }
                        aria-label={`Cambiar: ${q.title} ${label}`}
                        className="inline-flex min-h-9 items-center rounded-full bg-paper-2 px-3.5 text-[0.875rem] transition-colors duration-200 hover:bg-line"
                      >
                        {label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {question ? (
                <motion.fieldset
                  key={question.key}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <legend className="sr-only">{question.title}</legend>
                  <p className="text-[0.875rem] text-muted">Paso {step + 1} de 3</p>
                  <p aria-hidden className="serif mt-2 text-[1.75rem] leading-tight">
                    {question.title}
                  </p>
                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    {question.options.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, [question.key]: o.value }))}
                        className="btn btn-quiet justify-start bg-stage/60 text-left active:scale-[0.98]"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </motion.fieldset>
              ) : (
                <motion.div
                  key="hecho"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <p className="serif text-[1.75rem] leading-tight">Listo. Estas son para ti.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setAnswers({})} className="btn btn-quiet active:scale-[0.97]">
                      <RotateCcw size={16} strokeWidth={1.7} aria-hidden />
                      Empezar de nuevo
                    </button>
                    {sectionFilter && (
                      <Link
                        href="/#coleccion"
                        onClick={(e) => {
                          e.preventDefault();
                          setFilter(sectionFilter, true);
                        }}
                        className="btn btn-solid active:scale-[0.97]"
                      >
                        Ver toda la sección
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-[#22302a] p-6 md:p-10" aria-live="polite">
            {!result ? (
              <>
                <p className="serif text-[1.5rem]">Tu pieza aparece aquí</p>
                <p className="mt-3 max-w-[40ch] text-[#eef1ec]/80">
                  Al responder la última pregunta verás hasta tres piezas con su precio, y podrás añadirlas a la bolsa desde aquí.
                </p>
              </>
            ) : (
              <>
                {!result.exact && (
                  <p className="mb-4 text-[0.9375rem] text-[#eef1ec]/80">No hay nada en ese precio; estas son las más cercanas.</p>
                )}
                <ul role="list" className="space-y-3">
                  {result.picks.map((p, i) => (
                    <motion.li
                      key={p.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE_OUT, delay: i * 0.06 }}
                      className="flex items-center gap-4 rounded-[4px] bg-paper p-3 text-ink"
                    >
                      <Link href={`/producto/${p.id}`} className="vitrina block size-20 shrink-0 rounded-[3px]" tabIndex={-1} aria-hidden>
                        <Image src={p.images[0]} alt="" fill sizes="80px" className="object-contain p-2" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link href={`/producto/${p.id}`} className="line-clamp-2 text-[0.9375rem] leading-snug hover:underline hover:underline-offset-4">
                          {p.title}
                        </Link>
                        <p className="mt-1 flex items-center gap-2 text-[0.875rem] tabular-nums">
                          {money(p.price)}
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Star size={12} strokeWidth={1.4} aria-hidden className="fill-brass text-brass" />
                            <span className="sr-only">Valoración: </span>
                            {(Math.round(p.rating * 10) / 10).toLocaleString('es')}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0">
                        <AddButton product={p} compact />
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
