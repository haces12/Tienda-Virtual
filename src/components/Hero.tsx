'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { AnimatePresence, motion, useIsPresent, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { Check, Pause, Play } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { SCENES, SHOP, unsplash, type Scene } from '@/data/products';
import { EASE_OUT, money } from '@/lib/format';
import { useMedia } from '@/lib/useMedia';
import { AddButton } from './AddButton';

// El titular dice qué se vende y para quién; la frase de marca pasa al texto de apoyo
const lines = ['Ropa, relojes', 'y accesorios para', 'mujer y hombre.'];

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

const IMAGE_HOLD = 6000; // ms que se queda cada foto
const VIDEO_MAX = 12; // s como máximo por vídeo, para que la portada no se haga larga
const FADE = 1.2;

/* Una escena de la portada: vídeo o foto. Avisa con onDone cuando le toca a la
   siguiente. Mientras sale (fundido) ya no avisa. */
function SceneLayer({ scene, stopped, small, onDone }: { scene: Scene; stopped: boolean; small: boolean; onDone: () => void }) {
  const present = useIsPresent();
  const video = useRef<HTMLVideoElement>(null);
  const done = useRef(false);
  const finish = useCallback(() => {
    if (!present || done.current) return;
    done.current = true;
    onDone();
  }, [present, onDone]);

  useEffect(() => {
    if (scene.kind === 'image') {
      if (stopped || !present) return;
      const t = setTimeout(finish, IMAGE_HOLD);
      return () => clearTimeout(t);
    }
    const v = video.current;
    if (!v) return;
    if (stopped) v.pause();
    else v.play().catch(() => {});
  }, [scene, stopped, present, finish]);

  if (scene.kind === 'image') {
    return (
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.03 }}
        animate={stopped ? undefined : { scale: 1.12 }}
        transition={{ duration: (IMAGE_HOLD / 1000) + FADE * 2, ease: 'linear' }}
      >
        <Image src={unsplash(scene.src, 2000)} alt="" fill sizes="100vw" className="object-cover object-[50%_30%] grayscale" />
      </motion.div>
    );
  }

  return (
    <video
      ref={video}
      key={small ? 'sd' : 'hd'}
      src={small ? scene.srcSmall : scene.src}
      poster={scene.poster}
      className="absolute inset-0 size-full object-cover object-[50%_35%] grayscale contrast-[1.05]"
      autoPlay={!stopped}
      muted
      playsInline
      preload="auto"
      aria-hidden
      onEnded={finish}
      onError={finish}
      onTimeUpdate={(e) => {
        if (e.currentTarget.currentTime >= VIDEO_MAX) finish();
      }}
    />
  );
}

/* Portada a sangre con vídeos y fotos de campaña en blanco y negro, como las
   grandes tiendas de moda. Sin sonido, se puede pausar y no arranca si el
   sistema pide menos movimiento. */
export function Hero() {
  const { products, setFilter } = useShop();
  const featured = products.find((p) => p.id === SHOP.featuredId);
  const reduce = useReducedMotion();
  const prefersStill = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 767px)');

  // step crece siempre: sirve de clave y de orden de apilado en los fundidos
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const stopped = paused ?? prefersStill;
  const index = step % SCENES.length;
  const scene = SCENES[index];
  const next = useCallback(() => setStep((s) => s + 1), []);
  const goTo = (i: number) => setStep((s) => s + ((i - (s % SCENES.length) + SCENES.length) % SCENES.length));

  // Deja lista la imagen de la escena siguiente para que el fundido no se vea vacío
  preload(SCENES[0].kind === 'video' ? SCENES[0].poster : unsplash(SCENES[0].src, 2000), { as: 'image', fetchPriority: 'high' });
  const upcoming = SCENES[(index + 1) % SCENES.length];
  preload(upcoming.kind === 'video' ? upcoming.poster : unsplash(upcoming.src, 2000), { as: 'image' });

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
      className="relative h-[78svh] min-h-[540px] overflow-hidden bg-[#0f1311] text-[#f4f5f1] lg:h-[calc(100svh-6.5rem)] lg:max-h-[980px] [&_:focus-visible]:outline-white"
    >
      <motion.div
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: reduce ? 0 : 1.2, ease: EASE_OUT }}
        className="absolute inset-0"
      >
        <motion.div style={{ y: mediaY, scale: mediaScale }} className="absolute inset-0 isolate">
          <AnimatePresence initial={false}>
            <motion.div
              key={step}
              className="absolute inset-0"
              style={{ zIndex: step + 1 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduce ? 0 : FADE, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: 0, delay: reduce ? 0 : FADE } }}
            >
              <SceneLayer scene={scene} stopped={stopped} small={small} onDone={next} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {/* Velo para que el texto blanco se lea sobre cualquier fotograma */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_14_12/0.78)_0%,rgb(10_14_12/0.25)_45%,rgb(10_14_12/0.05)_70%),linear-gradient(to_right,rgb(10_14_12/0.45),transparent_55%),radial-gradient(ellipse_70%_60%_at_0%_100%,rgb(10_14_12/0.55),transparent)]"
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
            <h1 id="portada-titulo" className="serif text-[clamp(2.75rem,5.6vw,5.75rem)] leading-[0.95] tracking-[-0.025em]">
              {lines.map((text) => (
                <span key={text} className="block overflow-hidden pb-[0.06em]">
                  <motion.span variants={line} className="block">
                    {text}{' '}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p variants={fade} className="mt-6 max-w-[36ch] text-[1.0625rem] leading-relaxed text-white/85 md:text-[1.125rem]">
              Piezas para quedarse, elegidas una a una. Precios sin sorpresas, envío gratis desde $50 y 30 días para devolver.
            </motion.p>
            <motion.div variants={fade} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/#coleccion"
                onClick={(e) => {
                  e.preventDefault();
                  setFilter('all', true);
                }}
                className="btn min-h-14 bg-white px-8 text-[1rem] text-[#16201b] shadow-[0_12px_32px_-12px_rgb(0_0_0/0.7)] transition-[background-color,transform] duration-200 hover:bg-[#eef1ec] active:scale-[0.97]"
              >
                Ver las {products.length} piezas
              </Link>
              <Link
                href="/#coleccion"
                onClick={(e) => {
                  e.preventDefault();
                  setFilter('watches', true);
                }}
                className="inline-flex min-h-11 items-center text-[0.9375rem] text-white underline decoration-white/50 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-white"
              >
                O ve directo a relojes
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
                <p className="mt-1.5 flex items-center gap-1.5 text-[0.8125rem] text-muted">
                  <Check size={14} strokeWidth={2} aria-hidden className="shrink-0 text-brass" />
                  Envío gratis y 30 días para devolver incluidos.
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="tabular-nums">{money(featured.price)}</span>
                  <AddButton product={featured} compact />
                </div>
              </div>
            </motion.article>
          )}
        </div>
      </motion.div>

      <div className="absolute right-3 top-3 flex items-center gap-2 md:right-8 md:top-6">
        <span className="mr-2 hidden text-[0.75rem] text-white/75 sm:inline">
          {scene.kind === 'video' ? 'Vídeo' : 'Foto'}: {scene.credit} en {scene.kind === 'video' ? 'Pexels' : 'Unsplash'}
        </span>
        <div className="flex items-center" role="group" aria-label="Escenas de la portada">
          {SCENES.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Escena ${i + 1} de ${SCENES.length}`}
              aria-current={i === index}
              className="group/seg grid h-11 w-7 place-items-center"
            >
              <span
                className={`block h-[2px] w-5 origin-left rounded-full transition-[transform,background-color] duration-300 ease-[var(--ease-out-strong)] ${
                  i === index ? 'scale-x-100 bg-white' : 'scale-x-50 bg-white/45 group-hover/seg:bg-white/75'
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused(!stopped)}
          aria-label={stopped ? 'Reproducir la portada' : 'Pausar la portada'}
          className="grid size-11 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-[background-color,transform] duration-200 hover:bg-black/50 active:scale-[0.94]"
        >
          {stopped ? <Play size={16} fill="currentColor" aria-hidden /> : <Pause size={16} fill="currentColor" aria-hidden />}
        </button>
      </div>
    </section>
  );
}
