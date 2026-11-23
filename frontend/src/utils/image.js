import { BASE_URL } from '../api/client.js';

// Las imágenes subidas desde el panel se guardan como '/uploads/<archivo>'. En desarrollo Vite las
// redirige al backend; si en producción la API está en otro dominio (VITE_API_URL absoluta), se
// completan con ese dominio.
export function mediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/') && /^https?:\/\//.test(BASE_URL)) {
    return new URL(url, BASE_URL).toString();
  }
  return url;
}

// Devuelve la URL de la imagen pidiendo el ancho indicado cuando el servidor lo permite.
// Las fotos de Unsplash aceptan ?w=; el resto de URLs se devuelven tal cual.
export function sizedImage(url, width) {
  if (!url) return '';
  try {
    const u = new URL(url);
    if (u.hostname === 'images.unsplash.com') {
      u.searchParams.set('w', String(width));
      u.searchParams.set('q', '80');
      u.searchParams.set('auto', 'format');
      return u.toString();
    }
  } catch {
    /* URL relativa (p. ej. /uploads/...): no admite tamaños */
  }
  return mediaUrl(url);
}

const MAX_SIDE = 1600;

// Prepara una foto del dispositivo para subirla: corrige la orientación, la reduce a 1600 px
// por lado como máximo y la convierte a WebP (o JPG si el navegador no sabe generar WebP).
export async function prepareImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No se pudo leer la imagen. Usa una foto JPG, PNG o WebP.');
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  // Fondo blanco: los PNG con transparencia no quedan negros al pasarlos a JPG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const toBlob = (type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await toBlob('image/webp', 0.85);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.85);
  if (!blob) throw new Error('No se pudo procesar la imagen.');
  return blob;
}
