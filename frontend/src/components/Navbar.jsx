import { Instagram, ShoppingBag } from 'lucide-react';
import { SITE } from '../data/site.js';
import { useCart } from '../context/CartContext.jsx';

const LINKS = [
  { href: '#categorias', label: 'Categorías' },
  { href: '#productos', label: 'Tienda' },
  { href: '#faq', label: 'Ayuda' },
];

const iconBtn =
  'relative grid h-10 w-10 place-items-center rounded-full text-brand-ink transition hover:bg-brand-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-sky';

export default function Navbar() {
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-brand-beige/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:h-20 sm:px-6 lg:px-8">
        <a href="#" className="flex flex-col leading-none">
          <span className="font-display text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">{SITE.name}</span>
          <span className="mt-0.5 text-[10px] font-semibold text-brand-muted">{SITE.tagline}</span>
        </a>

        <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-semibold text-brand-muted transition hover:bg-white hover:text-brand-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <a
            href={`https://instagram.com/${SITE.instagram}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className={`${iconBtn} hidden sm:grid`}
          >
            <Instagram className="h-5 w-5" />
          </a>

          <button type="button" onClick={openCart} aria-label={`Abrir carrito (${count} productos)`} className="relative flex h-10 items-center gap-2 rounded-full bg-brand-ink pl-3 pr-4 text-sm font-semibold text-white transition hover:bg-brand-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky">
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-peach px-1 text-[11px] font-bold text-brand-ink">
              {count}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
