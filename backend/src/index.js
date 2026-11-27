import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import productosRoutes from './routes/productos.js';
import categoriasRoutes from './routes/categorias.js';
import pedidosRoutes from './routes/pedidos.js';
import uploadsRoutes from './routes/uploads.js';
import { FILENAME_RE, MAX_BYTES, contentTypeOf, findImage, openImage } from './uploads.js';

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en backend/.env');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '100kb' }));

// Imágenes subidas desde el panel, leídas de MongoDB (GridFS). El nombre es un UUID que no se
// reutiliza, así que se pueden cachear sin límite. nosniff: el navegador no las interpreta como otra cosa
app.get('/uploads/:archivo', async (req, res) => {
  const { archivo } = req.params;
  const file = FILENAME_RE.test(archivo) ? await findImage(archivo) : null;
  if (!file) return res.status(404).end();

  res.set({
    'Content-Type': contentTypeOf(file),
    'Content-Length': String(file.length),
    'Cache-Control': 'public, max-age=2592000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  const stream = openImage(file);
  stream.once('error', (err) => {
    console.warn(`No se pudo leer ${archivo}:`, err.message);
    res.destroy(err);
  });
  stream.pipe(res);
});

app.get('/api/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/uploads', uploadsRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejador de errores (Express 5 envía aquí también los errores de funciones async)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: `El archivo es demasiado grande (máximo ${MAX_BYTES / 1024 / 1024} MB).` });
  }
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido' });
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join('. ') });
  }
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ error: `Valor inválido para ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ error: `Ya existe un registro con ese ${Object.keys(err.keyValue ?? {})[0] ?? 'valor'}` });
  // Error 121: el validador $jsonSchema de MongoDB rechazó el documento
  if (err.code === 121) return res.status(400).json({ error: 'El documento no cumple el esquema de la base de datos' });

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 4000;

connectDB(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API de AROMÉA en http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    process.exit(1);
  });
