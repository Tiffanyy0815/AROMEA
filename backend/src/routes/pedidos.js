import { Router } from 'express';
import mongoose from 'mongoose';
import Pedido, { ESTADOS } from '../models/Pedido.js';
import Producto from '../models/Producto.js';
import Usuario from '../models/Usuario.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { HttpError } from '../httpError.js';

const router = Router();

// Agrupa líneas repetidas y valida ids/cantidades
function normalizarItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'El carrito está vacío');
  const mapa = new Map();
  for (const item of items) {
    const id = String(item?.productoId);
    const qty = Number(item?.qty);
    if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Producto inválido');
    if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, 'Cantidad inválida');
    mapa.set(id, (mapa.get(id) ?? 0) + qty);
  }
  return [...mapa].map(([productoId, qty]) => ({ productoId, qty }));
}

async function devolverStock(items) {
  await Promise.all(items.map((i) => Producto.updateOne({ _id: i.productoId }, { $inc: { stock: i.qty } })));
}

// Descuenta stock de forma atómica producto a producto; si alguno falla, deshace lo ya descontado.
// Completa nombre y precio desde la BDD: el precio nunca se toma del cliente.
async function reservarStock(items) {
  const reservados = [];
  try {
    for (const item of items) {
      const p = await Producto.findOneAndUpdate(
        { _id: item.productoId, activo: true, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } },
        { returnDocument: 'after' }
      );
      if (!p) {
        const existe = await Producto.findOne({ _id: item.productoId, activo: true }).select('nombre stock');
        throw new HttpError(
          409,
          existe ? `Stock insuficiente de "${existe.nombre}" (quedan ${existe.stock})` : 'Un producto ya no está disponible'
        );
      }
      reservados.push(item);
      item.nombre = p.nombre;
      item.precio = p.precio;
    }
  } catch (err) {
    await devolverStock(reservados);
    throw err;
  }
}

async function siguienteNumero() {
  const ultimo = await Pedido.findOne().sort({ numero: -1 }).select('numero');
  return (ultimo?.numero ?? 1000) + 1;
}

// POST /api/pedidos   (invitado o usuario logueado)
// body: { items: [{ productoId, qty }], metodoPago, envio?, cliente?: { nombre, email } }
router.post('/', optionalAuth, async (req, res) => {
  const { metodoPago, envio } = req.body ?? {};
  const items = normalizarItems(req.body?.items);

  let cliente;
  if (req.user) {
    const u = await Usuario.findById(req.user.id);
    if (!u) throw new HttpError(401, 'Sesión inválida, vuelve a iniciar sesión');
    cliente = { usuarioId: u._id, nombre: u.nombre, email: u.email };
  } else {
    const { nombre, email } = req.body?.cliente ?? {};
    if (typeof nombre !== 'string' || !nombre.trim() || typeof email !== 'string' || !email.trim()) {
      throw new HttpError(400, 'Indica tu nombre y correo');
    }
    cliente = { nombre: nombre.trim(), email: email.trim().toLowerCase() };
  }

  // Validar antes de tocar el stock
  const borrador = new Pedido({ numero: 0, cliente, items: items.map((i) => ({ ...i, nombre: '-', precio: 1 })), total: 0, metodoPago, envio });
  await borrador.validate();

  await reservarStock(items);
  const total = items.reduce((s, i) => s + i.precio * i.qty, 0);
  const ahora = new Date();

  try {
    // Reintenta si dos pedidos simultáneos toman el mismo número (índice único)
    for (let intento = 0; intento < 5; intento++) {
      try {
        const pedido = await Pedido.create({
          numero: await siguienteNumero(),
          cliente,
          items,
          total,
          metodoPago,
          envio,
          estado: 'Pendiente',
          historialEstados: [{ estado: 'Pendiente', fecha: ahora }],
          fecha: ahora,
        });
        return res.status(201).json(pedido);
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
    throw new HttpError(503, 'No se pudo asignar número de pedido, intenta de nuevo');
  } catch (err) {
    await devolverStock(items);
    throw err;
  }
});

// GET /api/pedidos/mios   (usuario logueado)
router.get('/mios', requireAuth, async (req, res) => {
  res.json(await Pedido.find({ 'cliente.usuarioId': req.user.id }).sort({ fecha: -1 }));
});

// GET /api/pedidos?estado=Pendiente   (admin)
router.get('/', requireAdmin, async (req, res) => {
  const filtro = ESTADOS.includes(req.query.estado) ? { estado: req.query.estado } : {};
  res.json(await Pedido.find(filtro).sort({ fecha: -1, numero: -1 }));
});

// GET /api/pedidos/:id   (admin o dueño del pedido)
router.get('/:id', requireAuth, async (req, res) => {
  const pedido = mongoose.isValidObjectId(req.params.id) ? await Pedido.findById(req.params.id) : null;
  const esDueno = pedido?.cliente.usuarioId?.toString() === req.user.id;
  if (!pedido || (req.user.rol !== 'admin' && !esDueno)) {
    return res.status(404).json({ error: 'Pedido no encontrado' });
  }
  res.json(pedido);
});

// PATCH /api/pedidos/:id/estado  { estado }   (admin)
// Cancelar devuelve el stock. Un pedido cancelado ya no cambia de estado.
router.patch('/:id/estado', requireAdmin, async (req, res) => {
  const { estado } = req.body ?? {};
  if (!ESTADOS.includes(estado)) throw new HttpError(400, `Estado inválido. Usa: ${ESTADOS.join(', ')}`);
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Pedido no encontrado');

  // El filtro estado != Cancelado evita devolver stock dos veces si llegan dos cancelaciones a la vez
  const pedido = await Pedido.findOneAndUpdate(
    { _id: req.params.id, estado: { $ne: 'Cancelado' } },
    { $set: { estado }, $push: { historialEstados: { estado, fecha: new Date() } } },
    { returnDocument: 'after' }
  );
  if (!pedido) {
    const existe = await Pedido.exists({ _id: req.params.id });
    throw existe ? new HttpError(409, 'Un pedido cancelado no se puede modificar') : new HttpError(404, 'Pedido no encontrado');
  }
  if (estado === 'Cancelado') await devolverStock(pedido.items);
  res.json(pedido);
});

export default router;
