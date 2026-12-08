'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Moon, Search, ShoppingBag, Sun } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useShop } from '@/context/ShopContext';
import { GROUPS, GROUP_ORDER, SHOP, type Group } from '@/data/products';
import { useTheme } from '@/lib/useTheme';
import { useFavorites } from '@/lib/favorites';
import { EASE_OUT, money } from '@/lib/format';

export function Header() {
  const pathname = usePathname();
  const onHome = pathname === '/';
  const { filter, setFilter } = useShop();
  const { count, open, notice } = useCart();
  const { theme, toggle } = useTheme();
  const favorites = useFavorites();

  const goTo = (e: React.MouseEvent, group: Group) => {
    if (onHome) {
      e.preventDefault();
      setFilter(group, true);
    } else {
      setFilter(group);
    }
  };

  const openSearch = (e: React.MouseEvent) => {
    if (!onHome) return;
    e.preventDefault();
    setFilter('all', true);
    window.setTimeout(() => document.getElementById('buscar')?.focus({ preventScroll: true }), 350);
  };

  const nav = GROUP_ORDER.map((g) => (
    <li key={g}>
      <Link
        href="/#coleccion"
        onClick={(e) => goTo(e, g)}
        aria-current={onHome && filter === g ? 'true' : undefined}
        className="relative inline-flex min-h-11 items-center whitespace-nowrap text-[0.9375rem] text-muted transition-colors duration-200 hover:text-ink aria-[current]:text-ink"
      >
        {GROUPS[g].name}
      </Link>
    </li>
  ));

  return (
    <>
      <p className="bg-[var(--announce-bg)] px-4 py-2 text-center text-[0.8125rem] text-[var(--announce-fg)]">
        Envío gratis en pedidos desde {money(SHOP.freeShippingFrom)}. Tienes 30 días para devolver lo que no te convenza.
      </p>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/80">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 px-5 md:px-8 lg:grid-cols-[1fr_auto_1fr]">
          <nav aria-label="Secciones" className="hidden lg:block">
            <ul className="flex items-center gap-7">{nav}</ul>
          </nav>

          <Link href="/" className="serif justify-self-start text-[1.75rem] leading-none tracking-[-0.01em] lg:justify-self-center" aria-label="Vitrina, inicio">
            Vitrina
          </Link>

          <div className="flex items-center justify-end gap-1">
            <Link
              href="/#coleccion"
              onClick={openSearch}
              aria-label="Buscar en la colección"
              className="grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-paper-2"
            >
              <Search size={20} strokeWidth={1.6} aria-hidden />
            </Link>

            <Link
              href="/favoritos"
              aria-label={favorites.count ? `Favoritos, ${favorites.count} guardados` : 'Favoritos'}
              aria-current={pathname.replace(/\/$/, '') === '/favoritos' ? 'page' : undefined}
              className="relative grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-paper-2"
            >
              <Heart size={20} strokeWidth={1.6} aria-hidden />
              <AnimatePresence initial={false}>
                {favorites.count > 0 && (
                  <motion.span
                    key="fav-count"
                    aria-hidden
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', duration: 0.35, bounce: 0.3 }}
                    className="absolute right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[0.625rem] font-medium tabular-nums text-on-ink"
                  >
                    {favorites.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Usar modo claro' : 'Usar modo oscuro'}
              className="grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-paper-2"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme ?? 'unknown'}
                  initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.8 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="grid place-items-center"
                >
                  {theme === 'dark' ? <Sun size={20} strokeWidth={1.6} aria-hidden /> : <Moon size={20} strokeWidth={1.6} aria-hidden />}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={open}
              aria-label={count ? `Abrir la bolsa, ${count} ${count === 1 ? 'artículo' : 'artículos'}` : 'Abrir la bolsa, vacía'}
              className="relative flex h-11 items-center gap-2 rounded-full pl-3 pr-3 transition-[background-color,transform] duration-200 ease-[var(--ease-out-strong)] hover:bg-paper-2 active:scale-[0.97]"
            >
              <motion.span
                key={notice?.stamp ?? 0}
                initial={notice ? { scale: 0.82 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.45, bounce: 0.45 }}
                className="grid place-items-center"
              >
                <ShoppingBag size={20} strokeWidth={1.6} aria-hidden />
              </motion.span>
              <span className="hidden text-[0.9375rem] sm:inline">Bolsa</span>
              <span
                aria-hidden
                className="relative grid h-5 min-w-5 place-items-center overflow-hidden rounded-full bg-ink px-1.5 text-[0.75rem] font-medium tabular-nums text-on-ink transition-opacity duration-200 data-[empty=true]:opacity-0"
                data-empty={count === 0}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="block"
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
          </div>
        </div>

        <nav aria-label="Secciones" className="no-scrollbar relative overflow-x-auto border-t border-line lg:hidden">
          <ul className="flex items-center gap-6 px-5 md:px-8">{nav}</ul>
        </nav>
      </header>
    </>
  );
}
