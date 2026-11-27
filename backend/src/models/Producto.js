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
    // Solo en combos: lo que trae el combo. "producto" enlaza con un producto de la tienda si
    // también se vende por separado; si no, basta con el nombre.
    componentes: {
      type: [
        new mongoose.Schema(
          {
            nombre: { type: String, required: true, trim: true, maxlength: 120 },
            cantidad: { type: Number, default: 1, min: 1, max: 99, validate: Number.isInteger },
            producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto' },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    activo: { type: Boolean, required: true, default: true },
    creadoEn: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// Categorías cuyos productos pueden tener componentes
export const CATEGORIAS_COMBO = ['combos'];

export default mongoose.model('Producto', productoSchema, 'productos');
