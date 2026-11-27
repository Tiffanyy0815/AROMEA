import { SITE } from '../data/site.js';

// Logo de texto: la primera "A" va subrayada con el durazno/rosado de la marca
export default function Logo({ className = '' }) {
  const [first, ...rest] = SITE.name;
  return (
    <span className={`font-logo font-extrabold ${className}`} aria-label={SITE.name}>
      <span aria-hidden="true" className="underline decoration-brand-peach decoration-[0.12em] underline-offset-[0.14em]">
        {first}
      </span>
      <span aria-hidden="true">{rest.join('')}</span>
    </span>
  );
}
