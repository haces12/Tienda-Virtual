'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import type { Product } from '@/data/products';

export type Filter = 'all' | 'new' | 'sale' | 'limited' | Product['group'];

type ShopContextValue = {
  products: Product[];
  filter: Filter;
  setFilter: (f: Filter, scroll?: boolean) => void;
  quickView: Product | null;
  openQuickView: (p: Product) => void;
  closeQuickView: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [filter, setFilterState] = useState<Filter>('all');
  const [quickView, setQuickView] = useState<Product | null>(null);

  const value = useMemo<ShopContextValue>(
    () => ({
      products,
      filter,
      setFilter: (f, scroll = false) => {
        setFilterState(f);
        if (scroll) {
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          document.getElementById('coleccion')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }
      },
      quickView,
      openQuickView: setQuickView,
      closeQuickView: () => setQuickView(null),
    }),
    [products, filter, quickView],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop debe usarse dentro de <ShopProvider>');
  return ctx;
}

// Algunas piezas (cabecera, página de producto) viven fuera de la portada
export function useOptionalShop() {
  return useContext(ShopContext);
}
