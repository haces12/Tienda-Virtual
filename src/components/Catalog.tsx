'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ChevronDown, RotateCcw, Search, Truck, X } from 'lucide-react';
import { useShop, type Filter } from '@/context/ShopContext';
import { GROUPS, GROUP_ORDER, SHOP, type Product } from '@/data/products';
import { EASE_OUT, money, plural } from '@/lib/format';
import { ProductCard } from './ProductCard';

type Sort = 'featured' | 'new' | 'price-asc' | 'price-desc' | 'rating';

const SORTS: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Destacados' },
  { value: 'new', label: 'Novedades primero' },
  { value: 'price-asc', label: 'Precio: de menor a mayor' },
  { value: 'price-desc', label: 'Precio: de mayor a menor' },
  { value: 'rating', label: 'Mejor valorados' },
];

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todo' },
  { value: 'new', label: 'Novedades' },
  { value: 'sale', label: 'Rebajas' },
  ...GROUP_ORDER.map((g) => ({ value: g as Filter, label: GROUPS[g].name })),
  { value: 'limited', label: 'Edición limitada' },
];

const FIRST_PAGE_WITH_FEATURES = 14;

function matches(p: Product, filter: Filter) {
  if (filter === 'all') return true;
  if (filter === 'new') return p.isNew;
  if (filter === 'sale') return p.discount > 0;
  if (filter === 'limited') return p.limited;
  return p.group === filter;
}

// Las dos piezas grandes se colocan donde la rejilla queda asimétrica pero ordenada
function withFeatures(list: Product[]) {
  const [a, b] = SHOP.gridFeatures;
  const fa = list.find((p) => p.id === a);
  const fb = list.find((p) => p.id === b);
  const rest = list.filter((p) => p.id !== a && p.id !== b);
  if (!fa || !fb) return list;
  return [fa, ...rest.slice(0, 6), fb, ...rest.slice(6)];
}

export function Catalog() {
  const { products, filter, setFilter } = useShop();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('featured');
  const [pages, setPages] = useState(1);
  const deferredQuery = useDeferredValue(query);

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.value, products.filter((p) => matches(p, f.value)).length])),
    [products],
  );

  const q = deferredQuery.trim().toLowerCase();
  const showFeatures = filter === 'all' && !q && sort === 'featured';

  const results = useMemo(() => {
    let list = products.filter((p) => matches(p, filter));
    if (q) {
      list = list.filter((p) =>
        [p.title, p.brand, GROUPS[p.group].name, p.subcategory.replace('-', ' ')].some((s) => s.toLowerCase().includes(q)),
      );
    }
    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sort === 'new') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    // Lo agotado va al final, sin esconderlo
    sorted.sort((a, b) => Number(a.soldOut) - Number(b.soldOut));
    return showFeatures ? withFeatures(sorted) : sorted;
  }, [products, filter, q, sort, showFeatures]);

  const firstPage = showFeatures ? FIRST_PAGE_WITH_FEATURES : SHOP.pageSize;
  const limit = firstPage + (pages - 1) * SHOP.pageSize;
  const visible = results.slice(0, limit);
  const remaining = results.length - visible.length;

  const choose = (f: Filter) => {
    setFilter(f);
    setPages(1);
  };

  return (
    <section id="coleccion" aria-labelledby="coleccion-titulo" className="mx-auto max-w-[1440px] px-5 pb-20 pt-12 md:px-8 md:pt-20 lg:py-28">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="coleccion-titulo" className="serif text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] tracking-[-0.02em]">
            La colección
          </h2>
          <p className="mt-3 max-w-[48ch] text-muted">
            {plural(products.length, 'pieza', 'piezas')} entre ropa, relojes, accesorios y tecnología. Cada una con sus fotos,
            su stock real y su precio final.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative min-w-0 flex-1 sm:flex-none">
            <label htmlFor="buscar" className="sr-only">
              Buscar en la colección
            </label>
            <Search size={18} strokeWidth={1.6} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="buscar"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPages(1);
              }}
              placeholder="Buscar: reloj, bolso…"
              autoComplete="off"
              className="h-12 w-full rounded-full border border-line bg-transparent pl-11 pr-11 text-[1rem] placeholder:text-muted/80 transition-colors duration-200 focus:border-ink focus:outline-none sm:w-72 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Borrar búsqueda"
                className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>

          <div className="relative">
            <label htmlFor="ordenar" className="sr-only">
              Ordenar
            </label>
            <select
              id="ordenar"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort);
                setPages(1);
              }}
              className="h-12 w-[8.5rem] appearance-none truncate rounded-full border border-line bg-paper pl-5 pr-10 text-[0.9375rem] transition-colors duration-200 focus:border-ink focus:outline-none sm:w-auto"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
          </div>
        </div>
      </div>

      {/* Filtros: la pastilla oscura viaja de uno a otro */}
      <LayoutGroup id="filtros">
        <div className="no-scrollbar relative -mx-5 mt-10 overflow-x-auto px-5 md:mx-0 md:px-0">
          <ul role="list" aria-label="Filtrar la colección" className="flex w-max gap-1 border-b border-line pb-3 md:w-auto md:flex-wrap">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <li key={f.value}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => choose(f.value)}
                    className={`relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[0.9375rem] transition-colors duration-200 ${
                      active ? 'text-on-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="filtro-activo"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
                      />
                    )}
                    <span className="relative">{f.label}</span>
                    <span className={`relative text-[0.75rem] tabular-nums ${active ? 'text-on-ink/75' : 'text-muted'}`}>
                      {counts[f.value]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </LayoutGroup>

      <div className="mt-5 flex flex-col gap-2 text-[0.875rem] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite">
          {results.length
            ? `Mostrando ${visible.length} de ${plural(results.length, 'pieza', 'piezas')}${q ? ` para «${deferredQuery.trim()}»` : ''}`
            : ''}
        </p>
        {/* Las promesas de envío y devolución, también al lado de los productos */}
        <p className="hidden flex-wrap items-center gap-x-4 gap-y-1 sm:flex">
          <span className="inline-flex items-center gap-1.5">
            <Truck size={15} strokeWidth={1.6} aria-hidden className="text-brass" />
            Envío gratis desde {money(SHOP.freeShippingFrom)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw size={15} strokeWidth={1.6} aria-hidden className="text-brass" />
            30 días para devolver
          </span>
        </p>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-4 rounded-[4px] border border-dashed border-line p-10">
          <p className="serif text-[1.75rem]">Nada coincide con «{deferredQuery.trim()}».</p>
          <p className="text-muted">Prueba con otra palabra o mira toda la colección.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              choose('all');
            }}
            className="btn btn-solid active:scale-[0.97]"
          >
            Ver todo
          </button>
        </div>
      ) : (
        <ul role="list" className="mt-6 grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => {
              const feature = showFeatures && SHOP.gridFeatures.includes(p.id);
              return (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -60px 0px' }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2, ease: EASE_OUT } }}
                  transition={{
                    layout: { type: 'spring', duration: 0.55, bounce: 0.1 },
                    default: { duration: 0.6, ease: EASE_OUT, delay: (i % 4) * 0.06 },
                  }}
                  className={feature ? 'col-span-2 md:row-span-2' : ''}
                >
                  <ProductCard product={p} feature={feature} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {remaining > 0 && (
        <div className="mt-16 flex flex-col items-center gap-4">
          <div className="h-px w-48 overflow-hidden bg-line" aria-hidden>
            <motion.div
              className="h-full origin-left bg-ink"
              animate={{ scaleX: visible.length / results.length }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            />
          </div>
          <button type="button" onClick={() => setPages((n) => n + 1)} className="btn btn-quiet active:scale-[0.97]">
            Mostrar {Math.min(SHOP.pageSize, remaining)} más
          </button>
        </div>
      )}
    </section>
  );
}
