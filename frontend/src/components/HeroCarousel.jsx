import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { sizedImage } from '../utils/image.js';

const MAX_SLIDES = 5;
const INTERVAL_MS = 6000;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Fondo con manchas difuminadas y la esfera del login
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute -left-16 bottom-[-5rem] h-72 w-72 rounded-full bg-white/40 blur-3xl" />
      <div className="absolute right-[-4rem] top-[-4rem] h-80 w-80 rounded-full bg-brand-sky/80 blur-3xl" />
      <div className="absolute bottom-8 left-[38%] hidden h-28 w-28 rounded-full bg-[radial-gradient(circle_at_30%_25%,#ffffff_0%,#FFDCCD_30%,#FDAB8F_75%)] opacity-90 shadow-[0_20px_40px_-10px_rgba(253,171,143,0.7)] lg:block" />
    </div>
  );
}

function StaticHero() {
  return (
    <div className="relative grid min-h-[22rem] place-items-center px-6 py-16 text-center sm:px-12">
      <div className="relative max-w-xl">
        <p className="text-sm font-semibold">Beauty & Scent</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-6xl">Tu ritual de belleza empieza aquí</h1>
        <p className="mx-auto mt-4 max-w-md text-brand-ink/80">
          Fragancias, maquillaje y accesorios originales, con envío a todo el país.
        </p>
        <a href="#productos" className="btn-white mt-8">
          Ver la tienda <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

export default function HeroCarousel({ products }) {
  const { addItem } = useCart();
  const [broken, setBroken] = useState(() => new Set());
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Hasta 5 productos con stock y foto; los que no cargan la imagen se descartan
  const slides = useMemo(
    () => products.filter((p) => p.stock > 0 && p.img && !broken.has(p.id)).slice(0, MAX_SLIDES),
    [products, broken]
  );
  const count = slides.length;
  const current = count ? index % count : 0;

  const go = useCallback((i) => count && setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  const markBroken = (id) => setBroken((prev) => new Set(prev).add(id));

  return (
    <section aria-label="Destacados" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-peach via-[#F9C9BD] to-brand-sky shadow-soft sm:rounded-[2.5rem]">
        <Backdrop />

        {count < 2 ? (
          <StaticHero />
        ) : (
          <div
            aria-roledescription="carrusel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="relative grid items-center gap-6 px-6 pb-8 pt-8 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-14 lg:py-12"
          >
            {/* Texto de la diapositiva actual */}
            <div className="relative order-2 lg:order-1" aria-live={paused ? 'polite' : 'off'}>
              {slides.map((p, i) => (
                <div
                  key={p.id}
                  aria-hidden={i !== current}
                  className={`transition-all duration-500 ${
                    i === current ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 translate-y-3 opacity-0'
                  }`}
                >
                  <p className="text-sm font-semibold">
                    Destacado {String(i + 1).padStart(2, '0')}
                    <span className="text-brand-ink/50"> / {String(count).padStart(2, '0')}</span>
                  </p>
                  <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">{p.nombre}</h1>
                  {p.marca && <p className="mt-3 text-base font-semibold text-brand-ink/70">{p.marca}</p>}
                  <p className="mt-5 font-display text-2xl font-bold sm:text-3xl">{formatPrice(p.precio)}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" tabIndex={i === current ? 0 : -1} onClick={() => addItem(p.id)} className="btn-white">
                      Agregar al carrito
                    </button>
                    <a href="#productos" tabIndex={i === current ? 0 : -1} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold underline-offset-4 hover:underline">
                      Ver toda la tienda <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))}

              <div className="mt-8 flex items-center gap-3">
                <button type="button" onClick={() => go(current - 1)} aria-label="Anterior" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => go(current + 1)} aria-label="Siguiente" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="ml-2 flex gap-2">
                  {slides.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Ir al destacado ${i + 1}: ${p.nombre}`}
                      aria-current={i === current}
                      className={`h-2.5 rounded-full transition-all ${i === current ? 'w-8 bg-brand-ink' : 'w-2.5 bg-white/70 hover:bg-white'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Imagen: marco de proporción fija y object-cover (recorta, nunca deforma) */}
            <div className="relative order-1 mx-auto w-full max-w-sm sm:max-w-md lg:order-2">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem] bg-white/50 shadow-[0_30px_60px_-25px_rgba(46,42,59,0.55)] ring-4 ring-white/70 sm:aspect-[4/5] sm:rounded-[2rem]">
                {slides.map((p, i) => (
                  <img
                    key={p.id}
                    src={sizedImage(p.img, 1000)}
                    alt={i === current ? p.nombre : ''}
                    aria-hidden={i !== current}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    onError={() => markBroken(p.id)}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                      i === current ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                    }`}
                  />
                ))}
              </div>
              {slides[current]?.stock <= 5 && (
                <span className="absolute -left-2 top-6 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-alert shadow-lg sm:-left-5">
                  ¡Últimas {slides[current].stock} unidades!
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
