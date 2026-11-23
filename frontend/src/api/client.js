// Cliente HTTP mínimo para la API de AROMÉA.
// En desarrollo Vite redirige /api a http://localhost:4000 (ver vite.config.js).
// En producción define VITE_API_URL con la URL pública del backend, p. ej. https://api.aromea.com/api
export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Error ${res.status}`);
  return data;
}

// Sube una imagen (Blob/File JPG, PNG o WebP) al backend. Devuelve su ruta pública: '/uploads/<archivo>'.
export async function uploadImage(token, blob) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/uploads`, {
      method: 'POST',
      headers: { 'Content-Type': blob.type, Authorization: `Bearer ${token}` },
      body: blob,
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Error ${res.status}`);
  return data.url;
}
