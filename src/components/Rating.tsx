import { Star } from 'lucide-react';

export function Rating({ value, count }: { value: number; count?: number }) {
  const rounded = Math.round(value * 10) / 10;
  return (
    <p className="flex items-center gap-2 text-[0.875rem] text-muted">
      <span className="flex" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            size={14}
            strokeWidth={1.4}
            className={i < Math.round(value) ? 'fill-brass text-brass' : 'text-line'}
          />
        ))}
      </span>
      <span>
        <span className="sr-only">Valoración: </span>
        {rounded.toLocaleString('es')} de 5{count ? `, ${count} ${count === 1 ? 'opinión' : 'opiniones'}` : ''}
      </span>
    </p>
  );
}
