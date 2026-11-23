import { useMemo, useState } from 'react';
import AnnouncementBar from '../../components/AnnouncementBar.jsx';
import Navbar from '../../components/Navbar.jsx';
import HeroCarousel from '../../components/HeroCarousel.jsx';
import CategoryShowcase from '../../components/CategoryShowcase.jsx';
import ProductGrid from '../../components/ProductGrid.jsx';
import Reviews from '../../components/Reviews.jsx';
import Faq from '../../components/Faq.jsx';
import Footer from '../../components/Footer.jsx';
import CartDrawer from '../../components/CartDrawer.jsx';
import { useCatalog } from '../../context/CatalogContext.jsx';

export default function StorePage() {
  const { products, categories, status, error, reload } = useCatalog();
  const [category, setCategory] = useState('todos');

  const visibleProducts = useMemo(
    () => (category === 'todos' ? products : products.filter((p) => p.categoria === category)),
    [products, category]
  );

  const activeLabel = categories.find((c) => c.id === category)?.label;

  // Desde las tarjetas de categoría: filtra y baja hasta la tienda
  const selectFromShowcase = (id) => {
    setCategory(id);
    document.getElementById('productos')?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main>
        {status === 'ready' ? (
          <HeroCarousel products={products} />
        ) : (
          <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
            <div className="h-[26rem] animate-pulse rounded-[2.5rem] bg-gradient-to-br from-brand-peach-soft to-brand-sky-soft" />
          </div>
        )}

        {status === 'loading' && (
          <p className="py-16 text-center text-sm text-brand-muted">Cargando productos…</p>
        )}

        {status === 'error' && (
          <div className="mx-auto my-14 max-w-md rounded-[2rem] bg-white px-6 py-10 text-center">
            <p className="font-display text-xl font-bold">No pudimos cargar el catálogo</p>
            <p className="mt-2 text-sm text-brand-muted">{error}</p>
            <button type="button" onClick={reload} className="btn-peach mt-6">
              Reintentar
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            <CategoryShowcase
              categories={categories}
              products={products}
              active={category}
              onSelect={selectFromShowcase}
            />
            <ProductGrid
              title={category === 'todos' ? 'Nuestros favoritos' : activeLabel}
              products={visibleProducts}
              categories={categories}
              active={category}
              onChange={setCategory}
            />
          </>
        )}

        <Reviews />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
