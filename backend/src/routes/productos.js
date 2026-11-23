import { Router } from 'express';
import mongoose from 'mongoose';
import Producto from '../models/Producto.js';
import { requireAdmin } from '../middleware/auth.js';
import { removeImages } from '../uploads.js';

const router = Router();
const EDITABLES = ['ref', 'nombre', 'marca', 'categoria', 'precio', 'stock', 'descripcion', 'imagenes', 'activo'];

const pick = (body = {}) =>
  Object.fromEntries(EDITABLES.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const idValido = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(404).json({ error: 'Producto no encontrado' });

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
  const producto = await Producto.create(pick(req.body));
  res.status(201).json(producto);
});

// PUT /api/productos/:id   (admin)
router.put('/:id', requireAdmin, idValido, async (req, res) => {
  const producto = await Producto.findByIdAndUpdate(req.params.id, pick(req.body), {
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
  res.status(204).end();
});

export default router;
