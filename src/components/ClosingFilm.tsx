'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { CLOSING_FILM as FILM } from '@/data/products';
import { EASE_OUT } from '@/lib/format';
import { useMedia } from '@/lib/useMedia';

/* Cierre de la portada: un vídeo a sangre, grande, antes del pie. Solo se
   descarga y se reproduce cuando llega a la pantalla. */
export function ClosingFilm() {
  const { setFilter } = useShop();
  const reduce = useReducedMotion();
  const prefersStill = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 767px)');
  const [paused, setPaused] = useState<boolean | null>(null);
  const stopped = paused ?? prefersStill;

  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const near = useInView(ref, { margin: '200px 0px' });

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (near && !stopped) v.play().catch(() => {});
    else v.pause();
  }, [near, stopped, small]);

  // El vídeo se acerca un poco mientras se cruza la sección
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.15, 1]);

  return (
    <section
      ref={ref}
      aria-labelledby="cierre-titulo"
      className="relative h-[88svh] min-h-[520px] overflow-hidden bg-[#0f1311] text-[#f4f5f1] lg:max-h-[1000px] [&_:focus-visible]:outline-white"
    >
      <motion.div style={{ scale }} className="absolute inset-0">
        <video
          ref={video}
          key={small ? 'sd' : 'hd'}
          src={near ? (small ? FILM.srcSmall : FILM.src) : undefined}
          poster={FILM.poster}
          className="absolute inset-0 size-full object-cover grayscale contrast-[1.05]"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
        />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_14_12/0.85)_0%,rgb(10_14_12/0.35)_50%,rgb(10_14_12/0.1)_100%),linear-gradient(to_right,rgb(10_14_12/0.5),transparent_60%)]"
      />

      <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-14 md:px-8 lg:pb-20">
        <motion.h2
          id="cierre-titulo"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
          className="serif max-w-[12ch] text-[clamp(3rem,7.5vw,7rem)] leading-[0.95] tracking-[-0.025em]"
        >
          El invierno, en blanco y negro.
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }}
          className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <p className="max-w-[40ch] text-[1.0625rem] leading-relaxed text-white/85">
            Piezas en blanco y negro que combinan con todo lo que ya tienes. Envío gratis desde $50 y 30 días para devolver.
          </p>
          <div className="flex flex-wrap gap-3">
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
              href="/favoritos"
              className="btn text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55)] transition-[box-shadow,transform] duration-200 hover:shadow-[inset_0_0_0_1px_#fff] active:scale-[0.97]"
            >
              Tus favoritos
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="absolute right-3 top-3 flex items-center gap-3 md:right-8 md:top-6">
        <span className="hidden text-[0.75rem] text-white/75 sm:inline">Vídeo: {FILM.credit} en Pexels</span>
        <button
          type="button"
          onClick={() => setPaused(!stopped)}
          aria-label={stopped ? 'Reproducir el vídeo' : 'Pausar el vídeo'}
          className="grid size-11 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-[background-color,transform] duration-200 hover:bg-black/50 active:scale-[0.94]"
        >
          {stopped ? <Play size={16} fill="currentColor" aria-hidden /> : <Pause size={16} fill="currentColor" aria-hidden />}
        </button>
      </div>
    </section>
  );
}
