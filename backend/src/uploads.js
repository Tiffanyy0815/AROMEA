import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

// Imágenes subidas desde el panel: se guardan en MongoDB (GridFS, colecciones imagenes.files e
// imagenes.chunks) y se sirven en /uploads/<archivo>. Así las ve cualquiera que use la misma base,
// sin depender del disco del equipo donde se subieron.
export const BUCKET_NAME = 'imagenes';
export const PUBLIC_PREFIX = '/uploads/';
export const MAX_BYTES = 5 * 1024 * 1024;
export const FILENAME_RE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

const CONTENT_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

// El bucket se crea al usarlo: necesita que la conexión a MongoDB ya esté abierta
function bucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });
}

// Se identifica el formato por sus primeros bytes, no por lo que diga el cliente
export function detectFormat(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

// Escribe la imagen en GridFS con el nombre indicado
export function writeImage(name, buf) {
  const ext = name.split('.').pop();
  return new Promise((resolve, reject) => {
    const stream = bucket().openUploadStream(name, { metadata: { contentType: CONTENT_TYPES[ext] } });
    stream.once('error', reject);
    stream.once('finish', resolve);
    stream.end(buf);
  });
}

// Guarda la imagen y devuelve su ruta pública, o null si no es JPG, PNG ni WebP
export async function saveImage(buf) {
  const ext = detectFormat(buf);
  if (!ext) return null;
  const name = `${randomUUID()}.${ext}`;
  await writeImage(name, buf);
  return PUBLIC_PREFIX + name;
}

// Busca una imagen por su nombre de archivo. Devuelve el documento de imagenes.files o null.
export function findImage(name) {
  return bucket().find({ filename: name }).limit(1).next();
}

// Flujo de lectura de una imagen ya encontrada con findImage
export function openImage(file) {
  return bucket().openDownloadStream(file._id);
}

export function contentTypeOf(file) {
  return file.metadata?.contentType ?? CONTENT_TYPES[file.filename.split('.').pop()] ?? 'application/octet-stream';
}

const isLocal = (url) => typeof url === 'string' && url.startsWith(PUBLIC_PREFIX);

// Borra de MongoDB las imágenes subidas que ya no se usan. Ignora enlaces externos y archivos que ya no existen.
export async function removeImages(urls = []) {
  const names = urls.filter(isLocal).map((url) => url.slice(PUBLIC_PREFIX.length)).filter((n) => FILENAME_RE.test(n));
  if (names.length === 0) return;
  const b = bucket();
  const files = await b.find({ filename: { $in: names } }).toArray();
  await Promise.all(
    files.map((f) =>
      b.delete(f._id).catch((err) => console.warn(`No se pudo borrar ${PUBLIC_PREFIX + f.filename}:`, err.message))
    )
  );
}
