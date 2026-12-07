'use client';

import { MotionConfig } from 'motion/react';
import { CartProvider } from '@/context/CartContext';
import { ShopProvider } from '@/context/ShopContext';
import type { Product } from '@/data/products';

export function Providers({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return (
    // Quien pide menos movimiento en su sistema ve fundidos en lugar de desplazamientos
    <MotionConfig reducedMotion="user">
      <ShopProvider products={products}>
        <CartProvider>{children}</CartProvider>
      </ShopProvider>
    </MotionConfig>
  );
}
