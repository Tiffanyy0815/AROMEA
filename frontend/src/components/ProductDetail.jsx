import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag, Truck, MessageCircle, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useCatalog } from '../context/CatalogContext.jsx';
import { useModal } from '../hooks/useModal.js';
import { SITE } from '../data/site.js';
import { formatPrice } from '../utils/format.js';
import { sizedImage } from '../utils/image.js';

// Ventana emergente con el detalle de un producto: fotos, descripción completa, disponibilidad
// y selector de cantidad. Se abre al pulsar una tarjeta de la tienda.
export default function ProductDetail({ product, categoryLabel, onClose, onOpenProduct }) {
  const { addItem, lines } = useCart();
  const { products } = useCatalog();
  // Combos: lo que trae. "enTienda" es el producto enlazado si también se vende suelto y está visible.
  const incluye = (product.componentes ?? []).map((c) => ({
    ...c,
    enTienda: c.producto ? products.find((p) => p.id === c.producto) : null,
  }));
  // El ahorro solo se calcula si todo lo que trae se vende por separado
  const todosEnTienda = incluye.length > 0 && incluye.every((c) => c.enTienda);
  const precioSeparado = todosEnTienda ? incluye.reduce((s, c) => s + c.enTienda.precio * c.cantidad, 0) : 0;
  const ahorro = precioSeparado - product.precio;
  const closeRef = useRef(null);
  const fotos = product.imagenes?.length ? product.imagenes : product.img ? [product.img] : [];
  const [foto, setFoto] = useState(0);
  const [imgOk, setImgOk] = useState(fotos.length > 0);
  const [qty, setQty] = useState(1);

  useModal(true, onClose);
  useEffect(() => closeRef.current?.focus(), []);

  const enCarrito = lines.find((l) => l.product.id === product.id)?.qty ?? 0;
  const disponibles = Math.max(0, product.stock - enCarrito);
  const agotado = product.stock === 0;
  const pocas = !agotado && product.stock <= 5;
  const max = Math.max(1, disponibles);

  const agregar = () => {
    addItem(product.id, Math.min(qty, disponibles));
    onClose(); // el carrito se abre solo al agregar
  };

  const elegirFoto = (i) => {
    setFoto(i);
    setImgOk(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="detalle-titulo">
      <div onClick={onClose} className="fixed inset-0 bg-brand-ink/40 backdrop-blur-sm" />

      <div className="relative flex min-h-full items-end justify-center p-2 sm:items-center sm:p-6">
        <div className="relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] bg-white shadow-soft md:grid-cols-2">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del producto"
            className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 shadow transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Fotos */}
          <div className="bg-gradient-to-br from-brand-peach-soft to-brand-sky-soft">
            <div className="aspect-[4/5]">
              {imgOk ? (
                <img
                  src={sizedImage(fotos[foto], 900)}
                  alt={product.nombre}
                  onError={() => setImgOk(false)}
                  className={`h-full w-full object-cover ${agotado ? 'opacity-60 grayscale' : ''}`}
                />
              ) : (
                <span className="grid h-full w-full place-items-center text-brand-ink/50">
                  <ShoppingBag className="h-14 w-14" strokeWidth={1.5} />
                </span>
              )}
            </div>
            {fotos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {fotos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => elegirFoto(i)}
                    aria-label={`Ver foto ${i + 1}`}
                    aria-pressed={foto === i}
                    className={`aspect-square w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                      foto === i ? 'ring-brand-ink' : 'ring-transparent hover:ring-brand-ink/30'
                    }`}
                  >
                    <img src={sizedImage(src, 160)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 pr-12 text-xs font-bold uppercase tracking-[0.14em] text-brand-peach-deep">
              {product.marca && <span>{product.marca}</span>}
              {product.marca && categoryLabel && <span aria-hidden="true">·</span>}
              {categoryLabel && <span className="text-brand-muted">{categoryLabel}</span>}
            </div>

            <h2 id="detalle-titulo" className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
              {product.nombre}
            </h2>
            {product.ref && <p className="mt-1 text-xs text-brand-muted">Ref. {product.ref}</p>}

            <p className="mt-4 font-display text-3xl font-bold">{formatPrice(product.precio)}</p>

            <p className={`mt-2 text-sm font-semibold ${agotado ? 'text-brand-alert' : pocas ? 'text-brand-peach-deep' : 'text-emerald-700'}`}>
              {agotado ? 'Agotado' : pocas ? `¡Solo quedan ${product.stock}!` : 'Disponible'}
            </p>

            {incluye.length > 0 && (
              <div className="mt-6 border-t border-brand-line pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold">Este combo incluye</h3>
                  {ahorro > 0 && (
                    <p className="rounded-full bg-brand-peach-soft px-3 py-1 text-xs font-bold">
                      Ahorras {formatPrice(ahorro)}
                    </p>
                  )}
                </div>
                <ul className="mt-3 space-y-2">
                  {incluye.map((c, i) => {
                    const p = c.enTienda;
                    const cantidad = c.cantidad > 1 && <span className="mr-1.5 font-bold text-brand-peach-deep">{c.cantidad}×</span>;
                    return (
                      <li key={`${i}-${c.nombre}`}>
                        {p ? (
                          <button
                            type="button"
                            onClick={() => onOpenProduct?.(p.id)}
                            className="flex w-full items-center gap-3 rounded-2xl bg-brand-mist p-2 pr-4 text-left transition hover:bg-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink"
                          >
                            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-peach-soft to-brand-sky-soft">
                              {p.img && <img src={sizedImage(p.img, 120)} alt="" className="h-full w-full object-cover" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold">{cantidad}{c.nombre}</span>
                              <span className="block text-xs text-brand-muted">Ver producto · {formatPrice(p.precio)}</span>
                            </span>
                          </button>
                        ) : (
                          <p className="flex items-center gap-3 rounded-2xl bg-brand-mist px-4 py-3 text-sm font-semibold">
                            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-peach-deep" />
                            <span>{cantidad}{c.nombre}</span>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {ahorro > 0 && (
                  <p className="mt-2 text-xs text-brand-muted">Por separado: <span className="line-through">{formatPrice(precioSeparado)}</span></p>
                )}
              </div>
            )}

            <div className="mt-6 border-t border-brand-line pt-5">
              <h3 className="text-sm font-bold">Descripción</h3>
              {product.descripcion ? (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-brand-muted">{product.descripcion}</p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  Escríbenos por WhatsApp y te damos todos los detalles de este producto.
                </p>
              )}
            </div>

            <div className="mt-auto pt-6">
              {!agotado && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full bg-brand-mist p-1" role="group" aria-label="Cantidad">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label="Quitar una unidad"
                      className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-white disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold" aria-live="polite">{Math.min(qty, max)}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(max, q + 1))}
                      disabled={qty >= max}
                      aria-label="Agregar una unidad"
                      className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-white disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button type="button" onClick={agregar} disabled={disponibles === 0} className="btn-peach flex-1">
                    {disponibles === 0 ? 'Ya tienes todas en el carrito' : 'Agregar al carrito'}
                  </button>
                </div>
              )}

              <ul className="mt-5 space-y-2 text-xs text-brand-muted">
                <li className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-brand-peach-deep" /> Envíos a todo el país vía Metro & Caribe Pack
                </li>
                <li>
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hola, quisiera más información sobre: ${product.nombre}${product.ref ? ` (Ref. ${product.ref})` : ''}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 font-semibold text-brand-ink hover:underline"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-brand-peach-deep" /> ¿Dudas? Pregúntanos por WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
