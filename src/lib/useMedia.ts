'use client';

import { useSyncExternalStore } from 'react';

// En el servidor devuelve false: la versión sencilla es la que se pinta primero
export function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
