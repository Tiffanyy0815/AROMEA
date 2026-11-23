import { Router } from 'express';
import Usuario from '../models/Usuario.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();
const MIN_PASSWORD = 8;

// POST /api/auth/register  { nombre, email, password }  -> siempre rol "cliente"
router.post('/register', async (req, res) => {
  const { nombre, email, password } = req.body ?? {};
  if (typeof nombre !== 'string' || !nombre.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string') {
    return res.status(400).json({ error: 'Nombre, correo y contraseña son obligatorios' });
  }
  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres` });
  }
  if (await Usuario.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ error: 'Ya existe una cuenta con ese correo' });
  }

  const usuario = new Usuario({ nombre, email, rol: 'cliente' });
  await usuario.setPassword(password);
  await usuario.save();

  res.status(201).json({ token: signToken(usuario), usuario });
});

// POST /api/auth/login  { email, password }
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
  }

  const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!usuario || !(await usuario.checkPassword(password))) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }

  res.json({ token: signToken(usuario), usuario });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  const usuario = await Usuario.findById(req.user.id);
  if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json({ usuario });
});

export default router;
