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

/* Las tres promesas de la tienda, justo debajo de la portada: se leen antes de
   empezar a mirar productos. En móvil solo el título, para no empujar el catálogo. */
export function Assurance() {
  return (
    <section aria-label="Compra sin riesgo" className="border-b border-line">
      <ul
        role="list"
        className="mx-auto grid max-w-[1440px] gap-x-8 gap-y-3 px-5 py-6 md:grid-cols-3 md:px-8 md:py-9"
      >
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3 md:gap-4">
            <Icon size={20} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-brass" />
            <div>
              <h3 className="text-[0.9375rem] font-medium md:text-[1rem]">{title}</h3>
              <p className="mt-1 hidden max-w-[40ch] text-[0.875rem] text-muted md:block">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
