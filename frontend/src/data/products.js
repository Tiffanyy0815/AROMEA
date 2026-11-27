import { api } from '../api/client.js';

// Pestaña fija que no existe en la BDD: muestra todo el catálogo
export const ALL_CATEGORY = { id: 'todos', label: 'Todos' };

// Adapta un documento de la colección "productos" a la forma que usan los componentes
export const toProduct = (p) => ({
  id: p._id,
  ref: p.ref,
  nombre: p.nombre,
  marca: p.marca,
  categoria: p.categoria,
  precio: p.precio,
  stock: p.stock,
  descripcion: p.descripcion,
  img: p.imagenes?.[0] ?? '',
  imagenes: p.imagenes ?? [],
  componentes: (p.componentes ?? []).map((c) => ({ nombre: c.nombre, cantidad: c.cantidad ?? 1, producto: c.producto ? String(c.producto) : null })),
});

// GET /api/categorias  ->  [{ id, label }], con "Todos" al principio
export async function fetchCategories() {
  const cats = await api('/categorias');
  return [ALL_CATEGORY, ...cats.map((c) => ({ id: c._id, label: c.label }))];
}

// GET /api/productos  ->  solo productos activos
export async function fetchProducts() {
  const productos = await api('/productos');
  return productos.map(toProduct);
}
