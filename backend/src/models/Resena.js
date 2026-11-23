import mongoose from 'mongoose';

const resenaSchema = new mongoose.Schema(
  {
    autora: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
    texto: { type: String, required: true },
    productoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto' },
    aprobada: { type: Boolean, default: false },
  },
  { versionKey: false }
);

export default mongoose.model('Resena', resenaSchema, 'resenas');
