'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { FILM, SHOP } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';
import { useMedia } from '@/lib/useMedia';
import { AddButton } from './AddButton';

const lines = ['Piezas', 'para', 'quedarse.'];

const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.09, delayChildren: 0.35 } },
};
const line: Variants = {
  hidden: { y: '105%' },
  shown: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } },
};
const fade: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

/* Portada a sangre con vídeo de campaña en blanco y negro, como las grandes
   tiendas de moda. El vídeo va sin sonido, se puede pausar y no arranca si el
   sistema pide menos movimiento. */
export function Hero() {
  const { products, setFilter } = useShop();
  const featured = products.find((p) => p.id === SHOP.featuredId);
  const reduce = useReducedMotion();
  const prefersStill = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 767px)');

  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (prefersStill) v.pause();
    else v.play().catch(() => {});
  }, [prefersStill, small]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  // Al bajar, el vídeo se queda algo atrás y el texto se aleja
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const mediaY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '22%']);
  const mediaScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.02, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section
      ref={ref}
      aria-labelledby="portada-titulo"
      className="relative h-[78svh] min-h-[540px] overflow-hidden bg-[#0f1311] text-[#f4f5f1] lg:h-[calc(100svh-6.5rem)] lg:max-h-[980px]"
    >
      <motion.div
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: reduce ? 0 : 1.2, ease: EASE_OUT }}
        className="absolute inset-0"
      >
        <motion.div style={{ y: mediaY, scale: mediaScale }} className="absolute inset-0">
          <video
            ref={video}
            key={small ? 'sd' : 'hd'}
            className="absolute inset-0 size-full object-cover object-[50%_35%] grayscale contrast-[1.05]"
            poster={FILM.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source src={small ? FILM.srcSmall : FILM.src} type="video/mp4" />
          </video>
        </motion.div>
        {/* Velo para que el texto blanco se lea sobre cualquier fotograma */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_14_12/0.78)_0%,rgb(10_14_12/0.25)_45%,rgb(10_14_12/0.05)_70%),linear-gradient(to_right,rgb(10_14_12/0.45),transparent_55%)]"
        />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        variants={container}
        initial="hidden"
        animate="shown"
        className="relative mx-auto flex h-full max-w-[1440px] items-end px-5 pb-12 md:px-8 lg:pb-16"
      >
        <div className="grid w-full items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.p variants={fade} className="mb-5 text-[0.9375rem] text-white/80">
              Colección de invierno 2026
            </motion.p>
            <h1 id="portada-titulo" className="serif text-[clamp(3.5rem,8vw,7.5rem)] leading-[0.92] tracking-[-0.025em]">
              {lines.map((text) => (
                <span key={text} className="block overflow-hidden pb-[0.06em]">
                  <motion.span variants={line} className="block">
                    {text}{' '}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p variants={fade} className="mt-6 max-w-[36ch] text-[1.0625rem] leading-relaxed text-white/85 md:text-[1.125rem]">
              Ropa, relojes, accesorios y tecnología elegidos uno a uno. Precios sin sorpresas y 30 días para devolver.
            </motion.p>
            <motion.div variants={fade} className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/#coleccion"
                onClick={(e) => {
                  e.preventDefault();
                  setFilter('all', true);
                }}
                className="btn bg-[#f4f5f1] text-[#16201b] transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.97]"
              >
                Ver la colección
              </Link>
              <Link
                href="/#coleccion"
                onClick={(e) => {
                  e.preventDefault();
                  setFilter('watches', true);
                }}
                className="btn text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55)] transition-[box-shadow,transform] duration-200 hover:shadow-[inset_0_0_0_1px_#fff] active:scale-[0.97]"
              >
                Relojes
              </Link>
            </motion.div>
          </div>

          {featured && (
            <motion.article
              variants={{
                hidden: { opacity: 0, y: 30 },
                shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT, delay: 0.85 } },
              }}
              className="hidden w-[300px] justify-self-end overflow-hidden rounded-[6px] bg-paper text-ink shadow-float lg:col-span-5 lg:block"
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
          )}
        </div>
      </motion.div>

      <div className="absolute right-4 top-4 flex items-center gap-3 md:right-8 md:top-6">
        <span className="hidden text-[0.75rem] text-white/75 sm:inline">Vídeo: {FILM.credit} en Pexels</span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Pausar el vídeo de portada' : 'Reproducir el vídeo de portada'}
          className="grid size-11 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-[background-color,transform] duration-200 hover:bg-black/50 active:scale-[0.94]"
        >
          {playing ? <Pause size={16} fill="currentColor" aria-hidden /> : <Play size={16} fill="currentColor" aria-hidden />}
        </button>
      </div>
    </section>
  );
}
