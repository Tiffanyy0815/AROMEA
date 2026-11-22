import { useMemo, useState } from 'react';
import AnnouncementBar from "../../components/AnnouncementBar.jsx";
import Navbar from "../../components/Navbar.jsx";
import CategoryTabs from "../../components/CategoryTabs.jsx";
import About from "../../components/About.jsx";
import ProductGrid from "../../components/ProductGrid.jsx";
import Reviews from "../../components/Reviews.jsx";
import Faq from "../../components/Faq.jsx";
import Footer from "../../components/Footer.jsx";
import AuthModal from "../../components/AuthModal.jsx";
import CartDrawer from "../../components/CartDrawer.jsx";
import { useCatalog } from "../../context/CatalogContext.jsx";

export default function StorePage() {
  const { products, categories, status, error, reload } = useCatalog();
  const [category, setCategory] = useState('todos');

  const visibleProducts = useMemo(
    () => (category === 'todos' ? products : products.filter((p) => p.categoria === category)),
    [products, category]
  );

  const activeLabel = categories.find((c) => c.id === category)?.label ?? 'Colección Principal';

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <CategoryTabs categories={categories} active={category} onChange={setCategory} />
      <main>
        <About />
        {status === 'loading' && (
          <p className="text-center text-stone-500 text-sm py-16">Cargando productos…</p>
        )}
        {status === 'error' && (
          <div className="text-center py-16 px-4">
            <p className="text-sm text-stone-600 mb-4">No pudimos cargar el catálogo: {error}</p>
            <button
              onClick={reload}
              className="border border-brand-black px-6 py-2 text-xs uppercase tracking-widest hover:bg-brand-black hover:text-white transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}
        {status === 'ready' && (
          <ProductGrid
            title={category === 'todos' ? 'Colección Principal' : activeLabel}
            products={visibleProducts}
          />
        )}
        <Reviews />
        <Faq />
      </main>
      <Footer />
      <AuthModal />
      <CartDrawer />
    </>
  );
}
