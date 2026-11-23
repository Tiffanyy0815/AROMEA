import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema(
  {
    ref: { type: String, trim: true, unique: true },
    nombre: { type: String, required: true, trim: true },
    marca: { type: String, trim: true },
    categoria: { type: String, required: true, ref: 'Categoria' },
    precio: { type: Number, required: true, min: 1 },
    stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isInteger },
    descripcion: { type: String, default: '' },
    imagenes: { type: [String], default: [] },
    activo: { type: Boolean, required: true, default: true },
    creadoEn: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export default mongoose.model('Producto', productoSchema, 'productos');
