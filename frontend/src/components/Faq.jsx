import { Plus } from 'lucide-react';
import { FAQ } from '../data/faq.js';

// <details> da un acordeón accesible sin JavaScript extra.
export default function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-24 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:px-8">
      <div>
        <p className="eyebrow">Ayuda</p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Preguntas frecuentes</h2>
        <p className="mt-3 max-w-xs text-sm text-brand-muted">Información útil sobre entregas, pagos y autenticidad.</p>
      </div>

      <div className="space-y-3">
        {FAQ.map((f) => (
          <details key={f.id} className="group rounded-[1.5rem] bg-white px-6 py-5 transition open:shadow-[0_10px_30px_-18px_rgba(46,42,59,0.35)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
              {f.pregunta}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-mist transition group-open:rotate-45 group-open:bg-brand-peach">
                <Plus className="h-4 w-4" />
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">{f.respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
