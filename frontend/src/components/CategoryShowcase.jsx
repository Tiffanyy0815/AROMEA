import { ArrowRight, Brush, Droplets, Gift, PackageOpen, ShoppingBag, Sparkles, SprayCan } from 'lucide-react';

// Icono y tono de cada categoría (por su id en la BDD). Las nuevas usan el aspecto por defecto.
const LOOK = {
  maquillaje: { icon: Brush, tone: 'from-brand-peach-soft to-brand-cream' },
  carteras: { icon: ShoppingBag, tone: 'from-brand-sky-soft to-white' },
  fragancias: { icon: SprayCan, tone: 'from-brand-peach-soft to-brand-sky-soft' },
  'cuidado-personal': { icon: Droplets, tone: 'from-brand-sky-soft to-brand-cream' },
  combos: { icon: Gift, tone: 'from-brand-peach-soft to-brand-cream' },
  sets: { icon: PackageOpen, tone: 'from-brand-sky-soft to-white' },
};
const DEFAULT_LOOK = { icon: Sparkles, tone: 'from-brand-peach-soft to-brand-sky-soft' };

function Tile({ category, count, active, onSelect }) {
  const { icon: Icon, tone } = LOOK[category.id] ?? DEFAULT_LOOK;

  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      aria-pressed={active}
      className={`group relative flex flex-col items-center overflow-hidden rounded-[1.75rem] px-3 pb-5 pt-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(46,42,59,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink ${
        active ? 'bg-brand-peach' : `bg-gradient-to-br ${tone}`
      }`}
    >
      {/* Brillo decorativo */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/50 blur-xl" />

      <span
        className={`relative grid h-16 w-16 place-items-center rounded-full bg-white shadow-[0_10px_24px_-12px_rgba(46,42,59,0.4)] transition duration-300 group-hover:scale-110 sm:h-20 sm:w-20 ${
          active ? 'text-brand-peach-deep' : 'text-brand-ink group-hover:text-brand-peach-deep'
        }`}
      >
        <Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.6} />
      </span>

      <span className="relative mt-4 font-bold leading-tight">{category.label}</span>
      <span className={`relative mt-1 text-xs ${active ? 'text-brand-ink/70' : 'text-brand-muted'}`}>
        {count ? `${count} ${count === 1 ? 'producto' : 'productos'}` : 'Muy pronto'}
      </span>
    </button>
  );
}

export default function CategoryShowcase({ categories, products, active, onSelect }) {
  const real = categories.filter((c) => c.id !== 'todos');
  if (real.length === 0) return null;

  return (
    <section id="categorias" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Categorías</h2>
        <button type="button" onClick={() => onSelect('todos')} className="flex items-center gap-1 text-sm font-bold underline-offset-4 hover:underline">
          Ver todo <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {real.map((c) => (
          <Tile
            key={c.id}
            category={c}
            count={products.filter((p) => p.categoria === c.id).length}
            active={active === c.id}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}
