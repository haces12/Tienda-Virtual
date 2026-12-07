import type { Product } from '@/data/products';

/* Etiquetas sobre la vitrina. Como mucho dos, por orden de importancia,
   para que la foto siga mandando. */
export function Badges({ product, className = '' }: { product: Product; className?: string }) {
  const list: { text: string; tone: 'solid' | 'line' | 'brass' }[] = [];
  if (product.soldOut) list.push({ text: 'Agotado', tone: 'solid' });
  if (product.limited) list.push({ text: 'Edición limitada', tone: 'brass' });
  if (product.isNew) list.push({ text: 'Nuevo', tone: 'line' });
  if (product.discount) list.push({ text: `−${product.discount}%`, tone: 'line' });
  if (!product.soldOut && product.lowStock) list.push({ text: 'Últimas unidades', tone: 'line' });
  if (!list.length) return null;

  return (
    <ul className={`pointer-events-none flex flex-wrap gap-1.5 ${className}`}>
      {list.slice(0, 2).map((b) => (
        <li
          key={b.text}
          className={`rounded-full px-2.5 py-1 text-[0.75rem] font-medium leading-none ${
            b.tone === 'solid'
              ? 'bg-[#1d2b24] text-[#f1f2ee]'
              : b.tone === 'brass'
                ? 'bg-[#f6efe0] text-[#6b511f] ring-1 ring-[#d9c69c]'
                : 'bg-white/90 text-[#1d2b24] ring-1 ring-[#d2d6ce]'
          }`}
        >
          {b.text}
        </li>
      ))}
    </ul>
  );
}
