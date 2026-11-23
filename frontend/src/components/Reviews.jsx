import { Star } from 'lucide-react';
import { REVIEWS } from '../data/reviews.js';

export default function Reviews() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="eyebrow">Opiniones verificadas</p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Lo que dicen nuestras clientas</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {REVIEWS.map((r, i) => (
          <figure
            key={r.id}
            className={`flex flex-col justify-between rounded-[1.75rem] p-6 ${i === 1 ? 'bg-brand-sky-soft' : 'bg-white'}`}
          >
            <div>
              <div className="mb-4 flex gap-0.5 text-brand-peach" aria-label={`${r.rating} de 5 estrellas`}>
                {Array.from({ length: r.rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="leading-relaxed text-brand-ink/90">“{r.texto}”</blockquote>
            </div>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-peach text-sm font-bold">{r.autora[0]}</span>
              <span>
                <span className="block text-sm font-bold">{r.autora}</span>
                <span className="block text-xs text-brand-muted">Compra verificada</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
