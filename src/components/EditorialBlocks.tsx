'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useShop, type Filter } from '@/context/ShopContext';
import { CAMPAIGN, unsplash } from '@/data/products';
import { EASE_OUT } from '@/lib/format';

// La foto se descubre de abajo arriba la primera vez que entra en pantalla
function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, margin: '0px 0px -120px 0px' }}
      transition={{ duration: 1.1, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Credit({ name }: { name: string }) {
  return (
    <span className="absolute bottom-3 right-4 text-[0.75rem] text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">
      Foto: {name} en Unsplash
    </span>
  );
}

export function EditorialBlocks() {
  const { setFilter } = useShop();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%']);

  const go = (f: Filter) => setFilter(f, true);

  return (
    <div className="space-y-24 py-8 lg:space-y-32">
      {/* Relojes: el bloque de más peso, a sangre */}
      <section aria-labelledby="relojes-titulo" className="bg-[#16201b] text-[#eef1ec]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-16 md:px-8 lg:grid-cols-12 lg:gap-8 lg:py-24">
          <div className="lg:col-span-5 lg:pr-10">
            <h2 id="relojes-titulo" className="serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] tracking-[-0.02em]">
              El tiempo, bien medido.
            </h2>
            <p className="mt-6 max-w-[40ch] text-[1.0625rem] leading-relaxed text-[#c2cbc5]">
              Relojes de cuarzo y automáticos, de Longines a Rolex. Elige la correa al comprar: la original, cuero negro o
              malla de acero.
            </p>
            <button
              type="button"
              onClick={() => go('watches')}
              className="btn mt-9 bg-[#eef1ec] text-[#16201b] transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.97]"
            >
              Ver relojes
            </button>
          </div>
          <div ref={ref} className="lg:col-span-7">
            <Reveal className="relative aspect-[4/3] overflow-hidden lg:aspect-[7/5]">
              <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
                <Image
                  src={unsplash(CAMPAIGN.watches.src, 1400)}
                  alt={CAMPAIGN.watches.alt}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </motion.div>
              <Credit name={CAMPAIGN.watches.credit} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Dos historias en paralelo, la segunda algo más baja para romper la simetría */}
      <section aria-label="Historias de temporada" className="mx-auto grid max-w-[1440px] gap-14 px-5 md:grid-cols-2 md:gap-6 md:px-8 lg:gap-10">
        <article>
          <Reveal className="relative aspect-[4/5] overflow-hidden bg-paper-2">
            <Image
              src={unsplash(CAMPAIGN.urban.src, 1100)}
              alt={CAMPAIGN.urban.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover grayscale"
            />
            <Credit name={CAMPAIGN.urban.credit} />
          </Reveal>
          <h2 className="serif mt-6 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight tracking-[-0.015em]">Abrigo para la ciudad</h2>
          <p className="mt-2 max-w-[44ch] text-muted">Camisas, zapatillas y capas para el día a día de hombre.</p>
          <button
            type="button"
            onClick={() => go('men')}
            className="mt-4 inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-line decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-ink"
          >
            Ver hombre
          </button>
        </article>

        <article className="md:mt-32">
          <Reveal delay={0.12} className="relative aspect-[4/5] overflow-hidden bg-paper-2">
            <Image
              src={unsplash(CAMPAIGN.accessories.src, 1100)}
              alt={CAMPAIGN.accessories.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top grayscale"
            />
            <Credit name={CAMPAIGN.accessories.credit} />
          </Reveal>
          <h2 className="serif mt-6 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight tracking-[-0.015em]">Lo que completa el abrigo</h2>
          <p className="mt-2 max-w-[44ch] text-muted">Gafas de sol, bolsos de piel y joyas para terminar el conjunto.</p>
          <button
            type="button"
            onClick={() => go('accessories')}
            className="mt-4 inline-flex min-h-11 items-center text-[0.9375rem] font-medium underline decoration-line decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-ink"
          >
            Ver accesorios
          </button>
        </article>
      </section>
    </div>
  );
}
