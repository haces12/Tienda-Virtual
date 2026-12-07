'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useShop } from '@/context/ShopContext';
import { CAMPAIGN, GROUPS, GROUP_ORDER, LOOKBOOK } from '@/data/products';

export function Footer() {
  const { setFilter } = useShop();
  const onHome = usePathname() === '/';
  const credits = [...new Set([...Object.values(CAMPAIGN), ...LOOKBOOK].map((c) => c.credit))];

  return (
    <footer className="bg-[#16201b] text-[#eef1ea] dark:bg-[#16201b] [&_:focus-visible]:outline-[#eef1ea]">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Link href="/" className="serif text-[2.25rem] leading-none">
            Vitrina
          </Link>
          <p className="mt-4 max-w-[38ch] text-[0.9375rem] text-[#eef1ea]/75">
            Ropa, relojes, accesorios y tecnología elegidos uno a uno, con envío gratis desde $50.
          </p>
        </div>

        <nav aria-label="Secciones de la tienda" className="md:col-span-3">
          <h2 className="text-[0.875rem] text-[#eef1ea]/75">Comprar</h2>
          <ul role="list" className="mt-3 space-y-1">
            {GROUP_ORDER.map((g) => (
              <li key={g}>
                <Link
                  href="/#coleccion"
                  onClick={(e) => {
                    if (onHome) e.preventDefault();
                    setFilter(g, onHome);
                  }}
                  className="inline-flex min-h-9 items-center text-[0.9375rem] hover:underline hover:underline-offset-4"
                >
                  {GROUPS[g].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-[0.875rem] text-[#eef1ea]/75 md:col-span-4">
          <h2>Sobre esta tienda</h2>
          <p className="mt-3 max-w-[42ch]">
            Es un proyecto de demostración: el catálogo viene de{' '}
            <a href="https://dummyjson.com" className="text-[#eef1ea] underline underline-offset-4 hover:decoration-2" target="_blank" rel="noreferrer">
              DummyJSON
            </a>{' '}
            y el pago no realiza ningún cobro.
          </p>
          <p className="mt-3 max-w-[42ch]">
            Fotografía de campaña de {credits.slice(0, -1).join(', ')} y {credits.at(-1)} en{' '}
            <a href="https://unsplash.com" className="text-[#eef1ea] underline underline-offset-4 hover:decoration-2" target="_blank" rel="noreferrer">
              Unsplash
            </a>
            . Vídeos de cottonbro studio en{' '}
            <a href="https://www.pexels.com" className="text-[#eef1ea] underline underline-offset-4 hover:decoration-2" target="_blank" rel="noreferrer">
              Pexels
            </a>
            .
          </p>
        </div>
      </div>
      <p className="mx-auto max-w-[1440px] px-5 pb-10 text-[0.8125rem] text-[#eef1ea]/75 md:px-8">© 2026 Vitrina</p>
    </footer>
  );
}
