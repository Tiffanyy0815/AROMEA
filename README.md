# AROMÉA

Tienda online de AROMÉA. El proyecto está dividido en dos partes que se desarrollan y arrancan juntas:

- **frontend/**: la tienda y el panel de administración, en React + Vite + Tailwind.
- **backend/**: la API REST en Express, conectada a MongoDB (Atlas) con Mongoose.

## Estructura

```
AROMEA/
├── package.json          # scripts para manejar las dos carpetas (concurrently)
├── frontend/
│   ├── index.html
│   ├── AROMEA.html       # maqueta estática del nuevo diseño de la tienda (referencia)
│   ├── vite.config.js    # proxy de /api hacia http://localhost:4000
│   ├── tailwind.config.js, postcss.config.js, eslint.config.js
│   ├── .env.example      # VITE_API_URL (solo hace falta en producción)
│   ├── public/
│   └── src/
│       ├── api/client.js # cliente HTTP de la API
│       ├── components/, context/, hooks/, data/, utils/
│       ├── admin/        # panel de administración (AdminApp, Productos, Pedidos, Resumen)
│       └── pages/        # store/ (tienda) y Login.jsx (login del panel)
└── backend/
    ├── .env.example      # plantilla de variables de entorno
    ├── aromea-db.js      # script de mongosh que crea la base y los datos iniciales
    └── src/
        ├── index.js      # servidor Express (puerto 4000)
        ├── config/db.js  # conexión a MongoDB
        ├── middleware/   # autenticación JWT
        ├── models/       # esquemas de Mongoose
        ├── routes/       # /api/auth, /api/productos, /api/categorias, /api/pedidos
        └── scripts/setPassword.js
```

## Requisitos

- Node.js 20 o superior
- Una base de MongoDB (por ejemplo, un clúster gratuito de MongoDB Atlas)
- `mongosh`, solo para cargar la base la primera vez

## Puesta en marcha

1. **Instala las dependencias** de la raíz, el frontend y el backend:

   ```bash
   npm run install:all
   ```

2. **Configura el backend.** Copia la plantilla y completa los valores:

   ```bash
   cp backend/.env.example backend/.env
   ```

   | Variable         | Para qué sirve                                         |
   | ---------------- | ------------------------------------------------------ |
   | `MONGO_URI`      | Cadena de conexión de MongoDB                          |
   | `MONGO_DB`       | Nombre de la base (por defecto `aromea`)               |
   | `JWT_SECRET`     | Secreto para firmar los tokens de sesión               |
   | `JWT_EXPIRES_IN` | Duración de la sesión (por defecto `7d`)               |
   | `PORT`           | Puerto de la API (por defecto `4000`)                  |
   | `CLIENT_ORIGIN`  | Origen del frontend permitido por CORS                 |
   | `DNS_SERVERS`    | Opcional. DNS de respaldo para `mongodb+srv://` (por defecto `8.8.8.8,1.1.1.1`) |

3. **Crea la base de datos** (solo la primera vez; borra y vuelve a crear las colecciones):

   ```bash
   mongosh "TU_CADENA_DE_CONEXION" --file backend/aromea-db.js
   ```

   Los usuarios de ejemplo no tienen una contraseña válida. Para poder entrar al panel, asigna una:

   ```bash
   npm run set-password --prefix backend -- admin@aromea.com "MiClaveSegura123"
   ```

4. **Arranca todo:**

   ```bash
   npm run dev
   ```

   - Tienda: http://localhost:5173
   - Panel de administración: http://localhost:5173/admin (si no has iniciado sesión te lleva a `/login`; entra con un usuario de rol `admin`)
   - API: http://localhost:4000/api (estado en `/api/health`)

   En desarrollo, Vite redirige todas las llamadas a `/api` hacia el backend, así que el frontend no necesita configuración.

## Scripts de la raíz

| Script                | Qué hace                                                 |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Levanta backend y frontend a la vez                      |
| `npm run install:all` | Instala dependencias en la raíz, `backend/` y `frontend/` |
| `npm run build`       | Genera el build de producción del frontend en `frontend/dist` |
| `npm start`           | Arranca el backend en modo producción                    |

También puedes trabajar en cada parte por separado con `npm run dev` dentro de `frontend/` o de `backend/`.

## Problemas frecuentes

**`querySrv ECONNREFUSED _mongodb._tcp...`**: en algunos equipos Windows (con VPN, antivirus o un proxy DNS local), Node usa `127.0.0.1` como DNS y no consigue resolver el registro SRV de Atlas, aunque `nslookup` sí lo resuelva. El backend lo detecta y reintenta solo con DNS públicos. Si tu red los bloquea, indica otros en `DNS_SERVERS` o usa la cadena `mongodb://` estándar (sin `+srv`) que ofrece Atlas.

## Imágenes de productos

Desde el panel puedes subir la foto del producto desde tu dispositivo (o pegar un enlace). Antes de subirla, el navegador la reduce a 1600 px como máximo y la convierte a WebP. El backend la guarda en `backend/uploads/` y la sirve en `/uploads/<archivo>`. Esa carpeta no se sube a git.

Al cambiar la foto de un producto o eliminarlo, el backend borra el archivo anterior.

## Producción

Las imágenes subidas viven en el disco del servidor (`backend/uploads/`): usa un hosting con disco persistente o haz copia de esa carpeta. En servicios con disco efímero se pierden en cada despliegue; en ese caso conviene moverlas a un almacenamiento externo (S3, Cloudinary…).

El frontend llama a `/api` por defecto. Si la API se publica en otro dominio, define `VITE_API_URL` en `frontend/.env` (mira `frontend/.env.example`) antes de ejecutar `npm run build`, y añade la URL del frontend a `CLIENT_ORIGIN` en el backend.
