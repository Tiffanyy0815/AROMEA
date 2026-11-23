import mongoose from 'mongoose';

export const METODOS_PAGO = ['Transferencia Banreservas / BHD / Popular', 'PayPal', 'Pago Contra Entrega'];
export const ESTADOS = ['Pendiente', 'Enviado', 'Entregado', 'Cancelado'];

const { ObjectId } = mongoose.Schema.Types;

const itemSchema = new mongoose.Schema(
  {
    productoId: { type: ObjectId, ref: 'Producto', required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1, validate: Number.isInteger },
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    numero: { type: Number, required: true, unique: true },
    cliente: {
      usuarioId: { type: ObjectId, ref: 'Usuario' },
      nombre: { type: String, required: true },
      email: { type: String, required: true },
    },
    items: {
      type: [itemSchema],
      validate: { validator: (v) => v.length > 0, message: 'El pedido debe tener al menos un producto' },
    },
    total: { type: Number, required: true, min: 0 },
    metodoPago: { type: String, enum: METODOS_PAGO, required: true },
    envio: { type: mongoose.Schema.Types.Mixed },
    estado: { type: String, enum: ESTADOS, default: 'Pendiente', required: true },
    historialEstados: [{ _id: false, estado: String, fecha: Date }],
    fecha: { type: Date, default: Date.now, required: true },
  },
  { versionKey: false }
);

export default mongoose.model('Pedido', pedidoSchema, 'pedidos');
