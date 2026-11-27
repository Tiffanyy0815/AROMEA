// Pasa a MongoDB (GridFS) las imágenes que se subieron cuando se guardaban en backend/uploads/.
// Cada persona que tenga imágenes en su carpeta uploads/ debe ejecutarlo una vez:
//
//   cd backend
//   npm run migrate-uploads
//
// Mantiene el mismo nombre de archivo, así que los productos que ya las usan siguen funcionando.
// Se puede ejecutar varias veces: salta las que ya están en la base. No borra la carpeta.
import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { FILENAME_RE, MAX_BYTES, detectFormat, findImage, writeImage } from '../uploads.js';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'uploads');

let names;
try {
  names = (await readdir(DIR)).filter((n) => FILENAME_RE.test(n));
} catch (err) {
  if (err.code === 'ENOENT') {
    console.log('No hay carpeta backend/uploads/: nada que migrar.');
    process.exit(0);
  }
  throw err;
}

let subidas = 0;
let yaEstaban = 0;
let omitidas = 0;

try {
  await connectDB(process.env.MONGO_URI);
  for (const name of names) {
    if (await findImage(name)) {
      yaEstaban++;
      continue;
    }
    const buf = await readFile(join(DIR, name));
    // El formato real debe coincidir con la extensión del nombre
    if (buf.length > MAX_BYTES || detectFormat(buf) !== name.split('.').pop()) {
      console.warn(`Omitida (no es una imagen válida o pesa más de 5 MB): ${name}`);
      omitidas++;
      continue;
    }
    await writeImage(name, buf);
    subidas++;
  }
  console.log(`Listo: ${subidas} subidas, ${yaEstaban} ya estaban en la base, ${omitidas} omitidas.`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
