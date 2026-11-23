// Asigna (o cambia) la contraseña de un usuario existente.
// Los usuarios creados por aromea-db.js tienen un hash de ejemplo y no pueden iniciar sesión
// hasta que les pongas una contraseña real:
//
//   cd backend
//   npm run set-password -- admin@aromea.com "MiClaveSegura123"
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Usuario from '../models/Usuario.js';

const [email, password] = process.argv.slice(2);

if (!email || !password) {
  console.error('Uso: npm run set-password -- <email> <contraseña>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('La contraseña debe tener al menos 8 caracteres');
  process.exit(1);
}

try {
  await connectDB(process.env.MONGO_URI);
  const usuario = await Usuario.findOne({ email: email.toLowerCase() });
  if (!usuario) {
    console.error(`No existe ningún usuario con el correo ${email}`);
    process.exitCode = 1;
  } else {
    await usuario.setPassword(password);
    await usuario.save();
    console.log(`Contraseña actualizada para ${usuario.email} (rol: ${usuario.rol})`);
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
