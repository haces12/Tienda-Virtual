'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useShop } from '@/context/ShopContext';
import { GROUPS, LOOKBOOK, unsplash, type Look } from '@/data/products';
import { useMedia } from '@/lib/useMedia';

/* Lookbook de temporada. En escritorio la página se queda quieta y las fotos
   pasan de derecha a izquierda mientras bajas; en móvil, o si el sistema pide
   menos movimiento, es una fila que se desliza con el dedo. */
export function Lookbook() {
  const pinned = useMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  return pinned ? <PinnedLookbook /> : <SwipeLookbook />;
}

function Intro() {
  return (
    <div className="max-w-[30ch]">
      <h2 id="lookbook-titulo" className="serif text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] tracking-[-0.02em]">
        Lookbook de invierno
      </h2>
      <p className="mt-4 text-muted">
        {LOOKBOOK.length} formas de llevar la temporada. Cada foto te lleva a la sección donde están las piezas.
      </p>
    </div>
  );
}

function LookCard({ look, index, tall }: { look: Look; index: number; tall: boolean }) {
  const { setFilter } = useShop();
  return (
    <figure className="group flex shrink-0 flex-col">
      <div
        className={`relative aspect-[3/4] overflow-hidden bg-paper-2 ${
          tall ? 'w-[72vw] sm:w-[46vw] md:h-[62vh] md:w-auto' : 'w-[72vw] sm:w-[46vw] md:h-[50vh] md:w-auto'
        }`}
      >
        <Image
          src={unsplash(look.src, 900)}
          alt={look.alt}
          fill
          sizes="(min-width: 768px) 40vw, 72vw"
          className="object-cover grayscale transition-transform duration-700 ease-[var(--ease-out-strong)] group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-2.5 right-3 text-[0.6875rem] text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.5)]">
          Foto: {look.credit}
        </span>
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between gap-4">
        <span>
          <span className="mr-3 text-[0.8125rem] tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
          <span className="serif text-[1.25rem]">{look.title}</span>
        </span>
        <button
          type="button"
          onClick={() => setFilter(look.group, true)}
          className="inline-flex min-h-11 shrink-0 items-center text-[0.875rem] underline decoration-line underline-offset-[5px] transition-[text-decoration-color] duration-200 hover:decoration-ink"
        >
          Ver {GROUPS[look.group].name.toLowerCase()}
        </button>
      </figcaption>
    </figure>
  );
}

function PinnedLookbook() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  // Lo que hay que desplazar es lo que la fila sobresale de la pantalla
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  return (
    <section
      ref={section}
      aria-labelledby="lookbook-titulo"
      className="relative mt-24"
      style={{ height: `calc(100svh - 4rem + ${distance}px)` }}
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-10 pl-8 pr-[12vw] lg:gap-14">
          <div className="w-[min(36vw,480px)] shrink-0 pr-6">
            <Intro />
          </div>
          {LOOKBOOK.map((look, i) => (
            <div key={look.id} className={i % 2 ? 'self-end pb-[4vh]' : 'self-start pt-[3vh]'}>
              <LookCard look={look} index={i} tall={i % 2 === 0} />
            </div>
          ))}
        </motion.div>

        <div className="absolute inset-x-8 bottom-6 h-px bg-line" aria-hidden>
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-ink" />
        </div>
      </div>
    </section>
  );
}

function SwipeLookbook() {
  return (
    <section aria-labelledby="lookbook-titulo" className="mx-auto mt-20 max-w-[1440px] md:mt-24">
      <div className="px-5 md:px-8">
        <Intro />
      </div>
      <ul
        role="list"
        className="no-scrollbar relative mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:scroll-px-8 md:px-8"
      >
        {LOOKBOOK.map((look, i) => (
          <li key={look.id} className="snap-start">
            <LookCard look={look} index={i} tall />
          </li>
        ))}
      </ul>
    </section>
  );
}
