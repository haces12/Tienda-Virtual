import { RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { SHOP } from '@/data/products';
import { money } from '@/lib/format';

const items = [
  {
    icon: Truck,
    title: `Envío gratis desde ${money(SHOP.freeShippingFrom)}`,
    text: `Entrega en 2 a 4 días laborables. Por debajo de ese importe, ${money(SHOP.shippingCost)}.`,
  },
  {
    icon: RotateCcw,
    title: '30 días para devolver',
    text: 'Si algo no te convence, lo recogemos sin coste mientras conserve la etiqueta.',
  },
  {
    icon: ShieldCheck,
    title: 'Pago protegido',
    text: 'Tus datos viajan cifrados y la tienda nunca guarda el número de tu tarjeta.',
  },
];

export function Assurance() {
  return (
    <section aria-label="Compra con confianza" className="border-t border-line">
      <ul role="list" className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-3 md:gap-8 md:px-8">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <Icon size={22} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-brass" />
            <div>
              <h3 className="text-[1rem] font-medium">{title}</h3>
              <p className="mt-1 max-w-[36ch] text-[0.9375rem] text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
