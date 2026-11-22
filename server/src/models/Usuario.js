import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

const direccionSchema = new mongoose.Schema(
  { sector: String, ciudad: String, referencia: String },
  { _id: false }
);

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^.+@.+\..+$/,
    },
    passwordHash: { type: String, required: true, select: false },
    rol: { type: String, enum: ['cliente', 'admin'], default: 'cliente', required: true },
    telefono: String,
    direcciones: { type: [direccionSchema], default: undefined },
  },
  { versionKey: false }
);

usuarioSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, SALT_ROUNDS);
};

usuarioSchema.methods.checkPassword = async function (plain) {
  try {
    return await bcrypt.compare(plain, this.passwordHash);
  } catch {
    return false; // hash inválido (p. ej. los de ejemplo del script)
  }
};

// Nunca devolver el hash en las respuestas JSON
usuarioSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

export default mongoose.model('Usuario', usuarioSchema, 'usuarios');
