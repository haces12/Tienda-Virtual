import { Plus } from 'lucide-react';
import { SHOP } from '@/data/products';
import { money } from '@/lib/format';

const QUESTIONS = [
  {
    q: '¿Cuánto cuesta el envío?',
    a: `Es gratis en pedidos desde ${money(SHOP.freeShippingFrom)}. Por debajo de ese importe cuesta ${money(SHOP.shippingCost)}.`,
  },
  {
    q: '¿Cuándo llega mi pedido?',
    a: 'Entre 2 y 4 días laborables desde que haces el pedido.',
  },
  {
    q: '¿Cómo devuelvo algo?',
    a: 'Tienes 30 días. Si algo no te convence, lo recogemos sin coste mientras conserve la etiqueta.',
  },
  {
    q: '¿Cómo sé cuál es mi talla?',
    a: 'La ropa va de la XS a la XL y el calzado del 37 al 44. Si dudas entre dos, elige la mayor: si no te queda bien, tienes 30 días para devolverla.',
  },
  {
    q: '¿Puedo elegir la correa del reloj?',
    a: 'Sí. Al comprar un reloj eliges entre la correa original, cuero negro o malla de acero, al mismo precio.',
  },
  {
    q: '¿Es seguro pagar?',
    a: 'Tus datos viajan cifrados y la tienda nunca guarda el número de tu tarjeta. Esta tienda es una demostración: el pago no realiza ningún cobro.',
  },
];

// Las mismas preguntas, en el formato que leen los buscadores y los asistentes
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUESTIONS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export function Faq() {
  return (
    <section aria-labelledby="preguntas-titulo" className="mx-auto max-w-[1440px] px-5 py-20 md:px-8 lg:py-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="preguntas-titulo" className="serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.02em]">
            Preguntas frecuentes
          </h2>
          <p className="mt-3 max-w-[36ch] text-muted">Envíos, devoluciones, tallas y pago, en pocas líneas.</p>
        </div>
        <div className="border-t border-line lg:col-span-8">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[1.0625rem] [&::-webkit-details-marker]:hidden">
                <h3 className="font-medium">{q}</h3>
                <Plus
                  size={18}
                  strokeWidth={1.6}
                  aria-hidden
                  className="shrink-0 transition-transform duration-200 ease-[var(--ease-out-strong)] group-open:rotate-45"
                />
              </summary>
              <p className="max-w-[60ch] pb-6 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
