import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Imágenes subidas desde el panel: se guardan en backend/uploads/ y se sirven en /uploads/<archivo>
export const UPLOAD_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
export const PUBLIC_PREFIX = '/uploads/';
export const MAX_BYTES = 5 * 1024 * 1024;

// Se identifica el formato por sus primeros bytes, no por lo que diga el cliente
function detectFormat(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

// Guarda la imagen y devuelve su ruta pública, o null si no es JPG, PNG ni WebP
export async function saveImage(buf) {
  const ext = detectFormat(buf);
  if (!ext) return null;
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(join(UPLOAD_DIR, name), buf, { flag: 'wx' });
  return PUBLIC_PREFIX + name;
}

const isLocal = (url) => typeof url === 'string' && url.startsWith(PUBLIC_PREFIX);

// Borra del disco las imágenes subidas que ya no se usan. Ignora enlaces externos y archivos que ya no existen.
export async function removeImages(urls = []) {
  await Promise.all(
    urls.filter(isLocal).map((url) =>
      // basename evita rutas como /uploads/../algo
      unlink(join(UPLOAD_DIR, basename(url))).catch((err) => {
        if (err.code !== 'ENOENT') console.warn(`No se pudo borrar ${url}:`, err.message);
      })
    )
  );
}
