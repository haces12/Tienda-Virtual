'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { useShop } from '@/context/ShopContext';
import { CAMPAIGN, SHOP, unsplash } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';
import { AddButton } from './AddButton';

const lines = ['Piezas', 'para', 'quedarse.'];

const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } },
};
const line: Variants = {
  hidden: { y: '105%' },
  shown: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } },
};
const fade: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

export function Hero() {
  const { products, setFilter } = useShop();
  const featured = products.find((p) => p.id === SHOP.featuredId);
  const reduce = useReducedMotion();

  // Al bajar, la foto se desplaza más despacio que la página
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '16%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.04, 1.14]);
  const cardY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -70]);

  return (
    <section ref={ref} aria-labelledby="portada-titulo" className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-10 md:px-8 lg:pb-24 lg:pt-14">
      <motion.div
        variants={container}
        initial="hidden"
        animate="shown"
        className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8"
      >
        <div className="lg:col-span-5 lg:pb-10">
          <motion.p variants={fade} className="mb-6 text-[0.9375rem] text-muted">
            Colección de invierno 2026
          </motion.p>
          <h1 id="portada-titulo" className="serif text-[clamp(3.25rem,6.6vw,6.25rem)] leading-[0.94] tracking-[-0.025em]">
            {lines.map((text) => (
              <span key={text} className="block overflow-hidden pb-[0.06em]">
                <motion.span variants={line} className="block">
                  {text}{' '}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p variants={fade} className="mt-7 max-w-[34ch] text-[1.125rem] leading-relaxed text-muted">
            Ropa, relojes, accesorios y tecnología elegidos uno a uno. Fotos claras, precios sin sorpresas y 30 días para
            devolver.
          </motion.p>
          <motion.div variants={fade} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/#coleccion"
              onClick={(e) => {
                e.preventDefault();
                setFilter('all', true);
              }}
              className="btn btn-solid active:scale-[0.97]"
            >
              Ver la colección
            </Link>
            <Link
              href="/#coleccion"
              onClick={(e) => {
                e.preventDefault();
                setFilter('watches', true);
              }}
              className="btn btn-quiet active:scale-[0.97]"
            >
              Relojes
            </Link>
          </motion.div>
        </div>

        <div className="relative lg:col-span-7">
          <motion.figure
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: reduce ? 0 : 1.2, ease: EASE_OUT, delay: 0.1 }}
            className="relative aspect-[4/5] overflow-hidden bg-paper-2 sm:aspect-[5/4] lg:aspect-[6/7] lg:max-h-[calc(100svh-150px)] lg:w-full"
          >
            <motion.div style={{ y: imageY, scale: imageScale }} className="absolute inset-0">
              <Image
                src={unsplash(CAMPAIGN.hero.src, 1600)}
                alt={CAMPAIGN.hero.alt}
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover object-[50%_30%] grayscale"
              />
            </motion.div>
            <figcaption className="absolute bottom-3 right-4 text-[0.75rem] text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
              Foto: {CAMPAIGN.hero.credit} en Unsplash
            </figcaption>
          </motion.figure>

          {featured && (
            <motion.div
              style={{ y: cardY }}
              className="relative -mt-24 ml-auto mr-4 w-[min(78%,300px)] sm:mr-6 lg:absolute lg:-left-16 lg:bottom-10 lg:mt-0 lg:mr-0"
            >
              <motion.article
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT, delay: 0.75 } },
                }}
                className="overflow-hidden rounded-[6px] bg-paper shadow-float"
              >
                <Link href={`/producto/${featured.id}`} className="vitrina block aspect-[4/3]" tabIndex={-1} aria-hidden>
                  <Image src={featured.images[0]} alt="" fill sizes="300px" className="object-contain p-5" />
                </Link>
                <div className="p-4">
                  <p className="text-[0.8125rem] text-muted">La pieza de la semana</p>
                  <h2 className="mt-1 text-[1rem] font-medium leading-snug">
                    <Link href={`/producto/${featured.id}`} className="hover:underline hover:underline-offset-4">
                      {featured.title}
                    </Link>
                  </h2>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="tabular-nums">{money(featured.price)}</span>
                    <AddButton product={featured} compact />
                  </div>
                </div>
              </motion.article>
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
