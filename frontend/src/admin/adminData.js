import { api, uploadImage } from '../api/client.js'

// Datos del panel de administración, servidos por la API (requieren token de admin),
// y los estilos compartidos de sus pantallas.

// ---------- productos ----------

// Categorías cuyos productos se arman con otros productos (igual que CATEGORIAS_COMBO en el backend)
export const CATEGORIAS_COMBO = ['combos']
export const esCombo = (categoria) => CATEGORIAS_COMBO.includes(categoria)

// Clave estable para las filas de componentes del formulario (no se envía a la API)
let claves = 0
export const nuevaClave = () => `c${++claves}`

// Documento de la colección "productos" -> forma que usan las pantallas del panel
const toAdminProduct = (p) => ({
  id: p._id,
  ref: p.ref ?? '',
  nombre: p.nombre,
  marca: p.marca ?? '',
  categoria: p.categoria,
  precio: p.precio,
  stock: p.stock,
  descripcion: p.descripcion ?? '',
  imagen: p.imagenes?.[0] ?? '',
  componentes: (p.componentes ?? []).map((c) => ({ key: nuevaClave(), nombre: c.nombre ?? '', cantidad: c.cantidad ?? 1, producto: c.producto ? String(c.producto) : '' })),
  activo: p.activo,
})

// Formulario del panel -> cuerpo que espera la API
const toPayload = (f) => ({
  ref: f.ref?.trim() || undefined,
  nombre: f.nombre?.trim(),
  marca: f.marca?.trim() ?? '',
  categoria: f.categoria,
  precio: Number(f.precio),
  stock: Number(f.stock),
  descripcion: f.descripcion ?? '',
  imagenes: f.imagen?.trim() ? [f.imagen.trim()] : [],
  componentes: esCombo(f.categoria)
    ? (f.componentes ?? [])
        .filter((c) => c.nombre.trim() || c.producto)
        .map((c) => ({ nombre: c.nombre.trim(), cantidad: Number(c.cantidad) || 1, producto: c.producto || undefined }))
    : [],
  activo: Boolean(f.activo),
})

// Incluye productos inactivos
export async function fetchAdminProducts(token) {
  const productos = await api('/productos/admin', { token })
  return productos.map(toAdminProduct)
}

export const createProduct = async (token, form) =>
  toAdminProduct(await api('/productos', { method: 'POST', token, body: toPayload(form) }))

export const updateProduct = async (token, id, form) =>
  toAdminProduct(await api(`/productos/${id}`, { method: 'PUT', token, body: toPayload(form) }))

export const deleteProduct = (token, id) => api(`/productos/${id}`, { method: 'DELETE', token })

// ---------- imágenes ----------

export { uploadImage }

// Descarta una imagen subida que no se llegó a usar ('/uploads/<archivo>')
export const discardUpload = (token, url) =>
  api(`/uploads/${encodeURIComponent(url.replace('/uploads/', ''))}`, { method: 'DELETE', token })

// ---------- categorías ----------

// [{ id, label }] en el orden definido en la BDD
export async function fetchCategories() {
  const cats = await api('/categorias')
  return cats.map((c) => ({ id: c._id, label: c.label }))
}

// ---------- pedidos ----------

export const ESTADOS = ['Pendiente', 'Enviado', 'Entregado', 'Cancelado']

const toAdminOrder = (o) => ({
  id: o._id,
  numero: o.numero,
  cliente: o.cliente?.nombre ?? '',
  email: o.cliente?.email ?? '',
  fecha: new Date(o.fecha).toLocaleDateString('es-DO'),
  total: o.total,
  estado: o.estado,
  metodoPago: o.metodoPago,
})

export async function fetchOrders(token) {
  const pedidos = await api('/pedidos', { token })
  return pedidos.map(toAdminOrder)
}

export const updateOrderStatus = async (token, id, estado) =>
  toAdminOrder(await api(`/pedidos/${id}/estado`, { method: 'PATCH', token, body: { estado } }))

// ---------- estilos ----------

export const ESTADO_STYLE = {
  Pendiente: 'bg-[#FFE7DF] text-[#8A3B22]',
  Enviado: 'bg-[#DDF5FD] text-[#14566E]',
  Entregado: 'bg-[#E3F6E8] text-[#1F5A33]',
  Cancelado: 'bg-[#EEEBEF] text-[#6D6877]',
}

const money = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' })
export const formatMoney = (n) => money.format(n)

export const ESTADO_DOT = {
  Pendiente: 'bg-[#FDAB8F]',
  Enviado: 'bg-[#8FE2FD]',
  Entregado: 'bg-[#6DBE8A]',
  Cancelado: 'bg-[#B9B3BD]',
}

// Clases compartidas: planas, con líneas finas en vez de tarjetas
export const CARD = 'border-y border-[#EADFD9]'
export const BTN =
  'inline-block rounded-lg bg-[#FDAB8F] px-5 py-2.5 text-sm font-semibold text-[#2E2A3B] transition hover:bg-[#fb9a76] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E2A3B] disabled:cursor-not-allowed disabled:opacity-60'
export const INPUT =
  'w-full rounded-lg border border-[#E6DAD3] bg-white px-3.5 py-2.5 text-sm text-[#2E2A3B] outline-none transition placeholder:text-[#8A8590] focus:border-[#8FE2FD] focus:ring-2 focus:ring-[#8FE2FD]/50'
