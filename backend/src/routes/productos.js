import { Router } from 'express';
import mongoose from 'mongoose';
import Producto, { CATEGORIAS_COMBO } from '../models/Producto.js';
import { HttpError } from '../httpError.js';
import { requireAdmin } from '../middleware/auth.js';
import { removeImages } from '../uploads.js';

const router = Router();
const EDITABLES = ['ref', 'nombre', 'marca', 'categoria', 'precio', 'stock', 'descripcion', 'imagenes', 'componentes', 'activo'];

const pick = (body = {}) =>
  Object.fromEntries(EDITABLES.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const idValido = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(404).json({ error: 'Producto no encontrado' });

const MAX_COMPONENTES = 30;

// Revisa lo que trae un combo: [{ nombre, cantidad, producto? }]. Si se enlaza un producto de la
// tienda, debe existir y no ser el propio combo ni otro combo. Si el producto no es un combo, se vacía.
async function validarComponentes(datos, propioId) {
  if (datos.componentes === undefined) return;
  if (!CATEGORIAS_COMBO.includes(datos.categoria)) {
    datos.componentes = [];
    return;
  }
  const lista = datos.componentes;
  if (!Array.isArray(lista) || lista.length > MAX_COMPONENTES || !lista.every((c) => c && typeof c === 'object')) {
    throw new HttpError(400, 'Los productos del combo no son válidos');
  }

  const limpios = lista.map((c) => ({
    nombre: typeof c.nombre === 'string' ? c.nombre.trim() : '',
    cantidad: c.cantidad === undefined ? 1 : Number(c.cantidad),
    producto: c.producto ? String(c.producto) : undefined,
  }));
  if (limpios.some((c) => c.producto && !mongoose.isValidObjectId(c.producto))) {
    throw new HttpError(400, 'Los productos del combo no son válidos');
  }
  if (limpios.some((c) => !Number.isInteger(c.cantidad) || c.cantidad < 1 || c.cantidad > 99)) {
    throw new HttpError(400, 'La cantidad de cada producto del combo debe ser un número entero entre 1 y 99');
  }

  const ids = [...new Set(limpios.filter((c) => c.producto).map((c) => c.producto))];
  if (propioId && ids.includes(String(propioId))) throw new HttpError(400, 'Un combo no puede incluirse a sí mismo');
  const encontrados = await Producto.find({ _id: { $in: ids } }, { nombre: 1, categoria: 1 });
  if (encontrados.length !== ids.length) throw new HttpError(400, 'Algún producto enlazado al combo ya no existe');
  if (encontrados.some((p) => CATEGORIAS_COMBO.includes(p.categoria))) {
    throw new HttpError(400, 'Un combo no puede incluir otro combo');
  }

  // Sin nombre escrito, se usa el del producto enlazado
  const nombres = new Map(encontrados.map((p) => [String(p._id), p.nombre]));
  for (const c of limpios) if (!c.nombre && c.producto) c.nombre = nombres.get(c.producto);
  if (limpios.some((c) => !c.nombre)) throw new HttpError(400, 'Escribe el nombre de cada producto del combo');
  if (limpios.some((c) => c.nombre.length > 120)) throw new HttpError(400, 'El nombre de un producto del combo es demasiado largo');

  datos.componentes = limpios;
}

// GET /api/productos?categoria=fragancias   (solo activos, público)
router.get('/', async (req, res) => {
  const filtro = { activo: true };
  if (typeof req.query.categoria === 'string' && req.query.categoria !== 'todos') {
    filtro.categoria = req.query.categoria;
  }
  res.json(await Producto.find(filtro).sort({ _id: 1 }));
});

// GET /api/productos/admin   (todos, incluidos inactivos)
router.get('/admin', requireAdmin, async (_req, res) => {
  res.json(await Producto.find().sort({ _id: 1 }));
});

// GET /api/productos/:id
router.get('/:id', idValido, async (req, res) => {
  const producto = await Producto.findOne({ _id: req.params.id, activo: true });
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(producto);
});

// POST /api/productos   (admin)
router.post('/', requireAdmin, async (req, res) => {
  const datos = pick(req.body);
  await validarComponentes(datos);
  const producto = await Producto.create(datos);
  res.status(201).json(producto);
});

// PUT /api/productos/:id   (admin)
router.put('/:id', requireAdmin, idValido, async (req, res) => {
  const datos = pick(req.body);
  if (datos.componentes !== undefined && datos.categoria === undefined) {
    datos.categoria = (await Producto.findById(req.params.id, { categoria: 1 }))?.categoria;
  }
  await validarComponentes(datos, req.params.id);
  const producto = await Producto.findByIdAndUpdate(req.params.id, datos, {
    returnDocument: 'before',
    runValidators: true,
  });
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  const actualizado = await Producto.findById(req.params.id);
  // Borra del disco las imágenes subidas que el producto ya no usa
  const siguen = new Set(actualizado.imagenes);
  await removeImages(producto.imagenes.filter((url) => !siguen.has(url)));
  res.json(actualizado);
});

// DELETE /api/productos/:id   (admin)
router.delete('/:id', requireAdmin, idValido, async (req, res) => {
  const producto = await Producto.findByIdAndDelete(req.params.id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  await removeImages(producto.imagenes);
  // En los combos que lo incluían se conserva el nombre, pero deja de estar enlazado
  await Producto.updateMany(
    { 'componentes.producto': producto._id },
    { $unset: { 'componentes.$[c].producto': '' } },
    { arrayFilters: [{ 'c.producto': producto._id }] }
  );
  res.status(204).end();
});

export default router;
