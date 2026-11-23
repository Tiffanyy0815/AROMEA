import express, { Router } from 'express';
import Producto from '../models/Producto.js';
import { requireAdmin } from '../middleware/auth.js';
import { HttpError } from '../httpError.js';
import { MAX_BYTES, PUBLIC_PREFIX, removeImages, saveImage } from '../uploads.js';

const router = Router();

// POST /api/uploads   (admin)
// Cuerpo: la imagen en binario, con Content-Type image/jpeg, image/png o image/webp.
// Respuesta: { url: '/uploads/<archivo>' }, lista para guardarla en "imagenes" del producto.
router.post(
  '/',
  requireAdmin,
  express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_BYTES }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new HttpError(415, 'Envía una imagen JPG, PNG o WebP.');
    }
    const url = await saveImage(req.body);
    if (!url) throw new HttpError(415, 'El archivo no es una imagen JPG, PNG o WebP válida.');
    res.status(201).json({ url });
  }
);

// DELETE /api/uploads/:archivo   (admin)
// Descarta una imagen subida que al final no se usó (p. ej. se canceló el formulario).
// Si algún producto la usa, no se borra.
router.delete('/:archivo', requireAdmin, async (req, res) => {
  const { archivo } = req.params;
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(archivo)) throw new HttpError(404, 'Imagen no encontrada');
  const url = PUBLIC_PREFIX + archivo;
  if (await Producto.exists({ imagenes: url })) throw new HttpError(409, 'La imagen la usa un producto');
  await removeImages([url]);
  res.status(204).end();
});

export default router;
