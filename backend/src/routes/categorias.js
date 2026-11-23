import { Router } from 'express';
import Categoria from '../models/Categoria.js';

const router = Router();

// GET /api/categorias
router.get('/', async (_req, res) => {
  res.json(await Categoria.find().sort({ orden: 1 }));
});

export default router;
