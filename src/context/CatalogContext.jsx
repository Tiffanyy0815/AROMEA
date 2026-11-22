import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ALL_CATEGORY, fetchCategories, fetchProducts } from '../data/products.js';

const CatalogContext = createContext(null);

// Carga categorías y productos desde la API una vez y los comparte con la tienda y el carrito
export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([ALL_CATEGORY]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);

  // Solo actualiza el estado cuando responde la API
  const fetchAll = useCallback(
    () =>
      Promise.all([fetchCategories(), fetchProducts()])
        .then(([cats, prods]) => {
          setCategories(cats);
          setProducts(prods);
          setError(null);
          setStatus('ready');
        })
        .catch((err) => {
          setError(err.message);
          setStatus('error');
        }),
    []
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Recarga manual (botón "Reintentar", tras un pedido...). Si ya hay datos, no vuelve a "loading"
  // para no hacer parpadear la tienda.
  const load = useCallback(() => {
    setStatus((s) => (s === 'ready' ? s : 'loading'));
    return fetchAll();
  }, [fetchAll]);

  const value = useMemo(
    () => ({ products, categories, status, error, reload: load }),
    [products, categories, status, error, load]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
