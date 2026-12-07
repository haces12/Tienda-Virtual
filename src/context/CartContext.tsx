'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { SHOP, type Product } from '@/data/products';

export type CartLine = {
  key: string;
  id: number;
  title: string;
  brand: string;
  price: number;
  image: string;
  option: string | null;
  optionLabel: string | null;
  quantity: number;
};

export type AddedNotice = { line: CartLine; quantity: number; stamp: number };

type State = { lines: CartLine[]; hydrated: boolean };

type Action =
  | { type: 'hydrate'; lines: CartLine[] }
  | { type: 'add'; line: CartLine }
  | { type: 'setQty'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'restore'; line: CartLine; index: number }
  | { type: 'clear' };

const STORAGE_KEY = 'vitrina.cart.v3';

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { lines: action.lines, hydrated: true };
    case 'add': {
      const existing = state.lines.find((l) => l.key === action.line.key);
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.key === action.line.key ? { ...l, quantity: Math.min(99, l.quantity + action.line.quantity) } : l,
          ),
        };
      }
      return { ...state, lines: [...state.lines, action.line] };
    }
    case 'setQty':
      return {
        ...state,
        lines: state.lines
          .map((l) => (l.key === action.key ? { ...l, quantity: Math.min(99, action.quantity) } : l))
          .filter((l) => l.quantity > 0),
      };
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.key !== action.key) };
    case 'restore': {
      const lines = [...state.lines];
      lines.splice(action.index, 0, action.line);
      return { ...state, lines };
    }
    case 'clear':
      return { ...state, lines: [] };
  }
}

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  isOpen: boolean;
  notice: AddedNotice | null;
  open: () => void;
  close: () => void;
  add: (product: Product, quantity?: number, option?: string | null) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => { line: CartLine; index: number } | null;
  restore: (snapshot: { line: CartLine; index: number }) => void;
  clear: () => void;
  dismissNotice: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [], hydrated: false });
  const [isOpen, setOpen] = useState(false);
  const [notice, setNotice] = useState<AddedNotice | null>(null);

  // La bolsa se guarda en el navegador para que sobreviva a una recarga
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      dispatch({ type: 'hydrate', lines: saved ? JSON.parse(saved) : [] });
    } catch {
      dispatch({ type: 'hydrate', lines: [] });
    }
  }, []);

  useEffect(() => {
    if (state.hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
  }, [state]);

  const add = useCallback((product: Product, quantity = 1, option: string | null = null) => {
    const line: CartLine = {
      key: `${product.id}:${option ?? ''}`,
      id: product.id,
      title: product.title,
      brand: product.brand,
      price: product.price,
      image: product.images[0],
      option,
      optionLabel: product.option?.label ?? null,
      quantity,
    };
    dispatch({ type: 'add', line });
    setNotice({ line, quantity, stamp: Date.now() });
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = state.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const count = state.lines.reduce((sum, l) => sum + l.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= SHOP.freeShippingFrom ? 0 : SHOP.shippingCost;
    return {
      lines: state.lines,
      count,
      subtotal,
      shipping,
      total: subtotal + shipping,
      isOpen,
      notice,
      open: () => {
        setNotice(null);
        setOpen(true);
      },
      close: () => setOpen(false),
      add,
      setQuantity: (key, quantity) => dispatch({ type: 'setQty', key, quantity }),
      remove: (key) => {
        const index = state.lines.findIndex((l) => l.key === key);
        if (index === -1) return null;
        dispatch({ type: 'remove', key });
        return { line: state.lines[index], index };
      },
      restore: ({ line, index }) => dispatch({ type: 'restore', line, index }),
      clear: () => dispatch({ type: 'clear' }),
      dismissNotice: () => setNotice(null),
    };
  }, [state.lines, isOpen, notice, add]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
