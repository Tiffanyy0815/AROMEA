import { useState } from 'react';
import ProductCard from './ProductCard.jsx';
import ProductDetail from './ProductDetail.jsx';
import { useCatalog } from '../context/CatalogContext.jsx';

export default function ProductGrid({ title, products, categories, active, onChange }) {
  const { products: catalogo } = useCatalog();
  const [selectedId, setSelectedId] = useState(null);
  // Se busca en todo el catálogo (no solo en el filtro actual): así se puede abrir un producto
  // de otra categoría desde un combo, y el stock y el precio siempre están al día
  const selected = catalogo.find((p) => p.id === selectedId);

  return (
    <section id="productos" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">La tienda</p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h2>
          <p className="mt-1 text-sm text-brand-muted">
            {products.length} {products.length === 1 ? 'producto' : 'productos'} · precios en RD$
          </p>
        </div>

        {/* Filtros en píldora, como los del panel de pedidos */}
        <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="group" aria-label="Filtrar por categoría">
          <div className="flex w-max gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={active === c.id}
                onClick={() => onChange(c.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active === c.id ? 'bg-brand-ink text-white' : 'bg-white text-brand-muted hover:text-brand-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-[2rem] bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-bold">Muy pronto</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-brand-muted">
            Estamos preparando productos para esta categoría. Escríbenos por WhatsApp si buscas algo en especial.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={() => setSelectedId(p.id)} />
          ))}
        </div>
      )}

      {selected && (
        <ProductDetail
          key={selected.id}
          product={selected}
          categoryLabel={categories.find((c) => c.id === selected.categoria)?.label}
          onClose={() => setSelectedId(null)}
          onOpenProduct={setSelectedId}
        />
      )}
    </section>
  );
}
