import mongoose from 'mongoose';

const categoriaSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // slug, p. ej. "fragancias"
    label: { type: String, required: true, trim: true },
    orden: { type: Number, validate: Number.isInteger },
  },
  { versionKey: false }
);

export default mongoose.model('Categoria', categoriaSchema, 'categorias');
