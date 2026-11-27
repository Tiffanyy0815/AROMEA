import { useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { sizedImage } from '../utils/image.js';

export default function ProductCard({ product, onOpen }) {
  const { addItem } = useCart();
  const [imgOk, setImgOk] = useState(Boolean(product.img));
  const agotado = product.stock === 0;
  const pocas = !agotado && product.stock <= 5;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-peach-soft to-brand-sky-soft">
        {/* La foto abre el detalle del producto */}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Ver detalles de ${product.nombre}`}
          className="block h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-ink"
        >
        {imgOk ? (
          <img
            src={sizedImage(product.img, 600)}
            alt={product.nombre}
            loading="lazy"
            decoding="async"
            onError={() => setImgOk(false)}
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${agotado ? 'opacity-60 grayscale' : ''}`}
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-brand-ink/50">
            <ShoppingBag className="h-10 w-10" strokeWidth={1.5} />
          </span>
        )}
        </button>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.marca && (
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold backdrop-blur">{product.marca}</span>
          )}
          {pocas && <span className="rounded-full bg-brand-peach px-3 py-1 text-[11px] font-bold">Últimas unidades</span>}
          {agotado && <span className="rounded-full bg-brand-ink px-3 py-1 text-[11px] font-bold text-white">Agotado</span>}
        </div>

        {/* Añadir rápido: visible al pasar el ratón en escritorio y siempre en móvil */}
        {!agotado && (
          <button
            type="button"
            onClick={() => addItem(product.id)}
            aria-label={`Agregar ${product.nombre} al carrito`}
            className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white text-brand-ink shadow-lg transition hover:bg-brand-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <h3 className="font-sans text-sm font-semibold leading-snug sm:text-[15px]">
          <button type="button" onClick={onOpen} className="text-left hover:underline hover:underline-offset-4">
            {product.nombre}
          </button>
        </h3>
        {product.ref && <p className="mt-0.5 text-[11px] text-brand-muted">Ref. {product.ref}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <p className="whitespace-nowrap font-display text-base font-bold sm:text-lg">{formatPrice(product.precio)}</p>
          {/* En móvil se usa el botón "+" sobre la foto; aquí no cabe junto al precio */}
          <button
            type="button"
            onClick={() => addItem(product.id)}
            disabled={agotado}
            className="hidden rounded-full bg-brand-mist px-4 py-2 text-xs font-bold transition hover:bg-brand-peach disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand-mist sm:inline-flex"
          >
            {agotado ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
}
