import { api } from '../api/client.js';
import { toProduct } from '../data/products.js';

// Datos del panel de administración, servidos por la API (requieren token de admin)

export const ORDER_STATUSES = ['Pendiente', 'Enviado', 'Entregado', 'Cancelado'];

// ---------- productos ----------

// Incluye productos inactivos
export async function fetchAdminProducts(token) {
  const productos = await api('/productos/admin', { token });
  return productos.map((p) => ({ ...toProduct(p), activo: p.activo, imagenes: p.imagenes ?? [] }));
}

// Convierte el formulario del panel al formato de la colección "productos"
const toPayload = (f) => ({
  ref: f.ref?.trim() || undefined,
  nombre: f.nombre?.trim(),
  marca: f.marca?.trim() ?? '',
  categoria: f.categoria,
  precio: Number(f.precio),
  stock: Number(f.stock),
  descripcion: f.descripcion ?? '',
  imagenes: f.img?.trim() ? [f.img.trim()] : [],
  activo: Boolean(f.activo),
});

export const createProduct = (token, form) => api('/productos', { method: 'POST', token, body: toPayload(form) });

export const updateProduct = (token, id, form) =>
  api(`/productos/${id}`, { method: 'PUT', token, body: toPayload(form) });

export const deleteProduct = (token, id) => api(`/productos/${id}`, { method: 'DELETE', token });

// ---------- categorías ----------

export async function fetchCategories() {
  const cats = await api('/categorias');
  return cats.map((c) => ({ id: c._id, label: c.label }));
}

// ---------- pedidos ----------

export const fetchOrders = (token, estado) =>
  api(`/pedidos${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`, { token });

export const updateOrderStatus = (token, id, estado) =>
  api(`/pedidos/${id}/estado`, { method: 'PATCH', token, body: { estado } });

// Resumen para las tarjetas del panel
export function summarizeOrders(orders) {
  const activos = orders.filter((o) => o.estado !== 'Cancelado');
  return {
    total: orders.length,
    pendientes: orders.filter((o) => o.estado === 'Pendiente').length,
    ventas: activos.reduce((s, o) => s + o.total, 0),
  };
}
