// Script de creación de la BDD de AROMÉA en MongoDB
// Ejecutar con: mongosh "TU_CADENA_DE_CONEXION" --file aromea-db.js

db = db.getSiblingDB('aromea');

// Borra lo anterior para poder correr el script varias veces
['categorias', 'productos', 'usuarios', 'pedidos', 'resenas', 'faq'].forEach((c) => {
  if (db.getCollectionNames().includes(c)) db.getCollection(c).drop();
});

// ---------- categorias ----------
db.createCollection('categorias', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['_id', 'label'],
      properties: {
        _id: { bsonType: 'string', description: 'slug de la categoría' },
        label: { bsonType: 'string' },
        orden: { bsonType: 'int' },
      },
    },
  },
});

db.categorias.insertMany([
  { _id: 'maquillaje', label: 'Maquillaje', orden: 1 },
  { _id: 'carteras', label: 'Bolsos & Carteras', orden: 2 },
  { _id: 'fragancias', label: 'Fragancias', orden: 3 },
  { _id: 'cuidado-personal', label: 'Cuidado Personal', orden: 4 },
  { _id: 'combos', label: 'Combos', orden: 5 },
  { _id: 'sets', label: 'Sets', orden: 6 },
]);

// ---------- productos ----------
db.createCollection('productos', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['nombre', 'categoria', 'precio', 'stock', 'activo'],
      properties: {
        ref: { bsonType: 'string' },
        nombre: { bsonType: 'string' },
        marca: { bsonType: 'string' },
        categoria: { bsonType: 'string' },
        precio: { bsonType: ['int', 'double'], minimum: 1 },
        stock: { bsonType: 'int', minimum: 0 },
        descripcion: { bsonType: 'string' },
        imagenes: { bsonType: 'array', items: { bsonType: 'string' } },
        componentes: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            required: ['nombre'],
            properties: {
              nombre: { bsonType: 'string' },
              cantidad: { bsonType: ['int', 'double'], minimum: 1 },
              producto: { bsonType: 'objectId' },
            },
          },
        },
        activo: { bsonType: 'bool' },
        creadoEn: { bsonType: 'date' },
      },
    },
  },
});

const ahora = new Date();
const prod = db.productos.insertMany([
  { ref: 'L1·1', nombre: 'Set de Brochas Essentials Collection 28 pzs', marca: 'Aroméa', categoria: 'combos', precio: 3800, stock: NumberInt(10), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L1·3', nombre: 'Cartera Baguette con Dije de Cereza Negra', marca: 'Coach', categoria: 'carteras', precio: 8500, stock: NumberInt(3), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L1·9', nombre: 'Perfume Game of Spades Full-House', marca: 'Jo Milano', categoria: 'fragancias', precio: 6200, stock: NumberInt(6), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L2·1', nombre: 'Peptide Lip Tint (Brillo Hidratante)', marca: 'Rhode', categoria: 'maquillaje', precio: 1950, stock: NumberInt(15), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L2·3', nombre: 'Set Cherry Desire (Loción + Mist)', marca: "Victoria's Secret", categoria: 'combos', precio: 2400, stock: NumberInt(8), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L2·8', nombre: 'Set Forever Cherry Blossom', marca: 'Bath & Body Works', categoria: 'combos', precio: 2300, stock: NumberInt(9), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?w=500'], activo: true, creadoEn: ahora },
  { ref: 'L1·10', nombre: 'Game of Spades Royale', marca: 'Jo Milano', categoria: 'fragancias', precio: 6500, stock: NumberInt(4), descripcion: '', imagenes: ['https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500'], activo: true, creadoEn: ahora },
]);
const pid = Object.values(prod.insertedIds);

// ---------- usuarios ----------
db.createCollection('usuarios', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['nombre', 'email', 'passwordHash', 'rol'],
      properties: {
        nombre: { bsonType: 'string' },
        email: { bsonType: 'string', pattern: '^.+@.+\\..+$' },
        passwordHash: { bsonType: 'string' },
        rol: { enum: ['cliente', 'admin'] },
        telefono: { bsonType: 'string' },
        direcciones: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            properties: {
              sector: { bsonType: 'string' },
              ciudad: { bsonType: 'string' },
              referencia: { bsonType: 'string' },
            },
          },
        },
      },
    },
  },
});

// Los hashes son de ejemplo. En el backend se generan con bcrypt.
const usr = db.usuarios.insertMany([
  { nombre: 'Administrador', email: 'admin@aromea.com', passwordHash: 'HASH_BCRYPT_DE_EJEMPLO', rol: 'admin' },
  { nombre: 'María Pérez', email: 'maria@correo.com', passwordHash: 'HASH_BCRYPT_DE_EJEMPLO', rol: 'cliente', telefono: '8290000000', direcciones: [{ sector: 'Los Mina', ciudad: 'Santo Domingo Este', referencia: 'Frente al parque' }] },
]);
const maria = usr.insertedIds[1];

// ---------- pedidos ----------
db.createCollection('pedidos', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['numero', 'cliente', 'items', 'total', 'metodoPago', 'estado', 'fecha'],
      properties: {
        numero: { bsonType: 'int' },
        cliente: {
          bsonType: 'object',
          required: ['nombre', 'email'],
          properties: {
            usuarioId: { bsonType: 'objectId' },
            nombre: { bsonType: 'string' },
            email: { bsonType: 'string' },
          },
        },
        items: {
          bsonType: 'array',
          minItems: 1,
          items: {
            bsonType: 'object',
            required: ['productoId', 'nombre', 'precio', 'qty'],
            properties: {
              productoId: { bsonType: 'objectId' },
              nombre: { bsonType: 'string' },
              precio: { bsonType: ['int', 'double'] },
              qty: { bsonType: 'int', minimum: 1 },
            },
          },
        },
        total: { bsonType: ['int', 'double'], minimum: 0 },
        metodoPago: { enum: ['Transferencia Banreservas / BHD / Popular', 'PayPal', 'Pago Contra Entrega'] },
        envio: { bsonType: 'object' },
        estado: { enum: ['Pendiente', 'Enviado', 'Entregado', 'Cancelado'] },
        historialEstados: { bsonType: 'array' },
        fecha: { bsonType: 'date' },
      },
    },
  },
});

db.pedidos.insertMany([
  {
    numero: NumberInt(1042),
    cliente: { usuarioId: maria, nombre: 'María Pérez', email: 'maria@correo.com' },
    items: [
      { productoId: pid[3], nombre: 'Peptide Lip Tint (Brillo Hidratante)', precio: 1950, qty: NumberInt(1) },
      { productoId: pid[4], nombre: 'Set Cherry Desire (Loción + Mist)', precio: 2400, qty: NumberInt(1) },
    ],
    total: 4350,
    metodoPago: 'Pago Contra Entrega',
    envio: { tipo: 'Mensajería', sector: 'Los Mina', ciudad: 'Santo Domingo Este' },
    estado: 'Pendiente',
    historialEstados: [{ estado: 'Pendiente', fecha: new Date('2026-11-13') }],
    fecha: new Date('2026-11-13'),
  },
  {
    numero: NumberInt(1041),
    cliente: { nombre: 'Luis Gómez', email: 'luis@correo.com' },
    items: [{ productoId: pid[2], nombre: 'Perfume Game of Spades Full-House', precio: 6200, qty: NumberInt(1) }],
    total: 6200,
    metodoPago: 'Transferencia Banreservas / BHD / Popular',
    envio: { tipo: 'Metro Pac', ciudad: 'Santiago' },
    estado: 'Enviado',
    historialEstados: [
      { estado: 'Pendiente', fecha: new Date('2026-11-12') },
      { estado: 'Enviado', fecha: new Date('2026-11-13') },
    ],
    fecha: new Date('2026-11-12'),
  },
]);

// ---------- resenas ----------
db.createCollection('resenas', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['autora', 'rating', 'texto'],
      properties: {
        autora: { bsonType: 'string' },
        rating: { bsonType: 'int', minimum: 1, maximum: 5 },
        texto: { bsonType: 'string' },
        productoId: { bsonType: 'objectId' },
        aprobada: { bsonType: 'bool' },
      },
    },
  },
});

db.resenas.insertMany([
  { autora: 'Camila M.', rating: NumberInt(5), texto: 'El envío a Santo Domingo Este llegó rapidísimo. El packaging es bellísimo y el labial Rhode original 100%. Recomendados total.', productoId: pid[3], aprobada: true },
  { autora: 'Valeria S.', rating: NumberInt(5), texto: 'Compré el combo de la cartera Coach con dije de cereza. Los acabados son hermosos y la atención por WhatsApp fue muy amable.', productoId: pid[1], aprobada: true },
  { autora: 'Isabella R.', rating: NumberInt(5), texto: "El body mist de Victoria's Secret huele espectacular. Hice la transferencia por Banreservas y me enviaron por Metro Pac a Santiago.", productoId: pid[4], aprobada: true },
]);

// ---------- faq ----------
db.faq.insertMany([
  { pregunta: '¿Cómo realizan los envíos a provincias?', respuesta: 'Realizamos envíos a todo el país mediante Metro Pac, Caribe Pack y Vimenpaq. Tu paquete llega de 24 a 48 horas tras confirmar el pago.', orden: 1 },
  { pregunta: '¿Cuáles son las entregas en Santo Domingo Este?', respuesta: 'Contamos con servicio de mensajería directa en Santo Domingo Este y Gran Santo Domingo con tarifa fija y entrega el mismo día.', orden: 2 },
  { pregunta: '¿Los productos son 100% auténticos?', respuesta: 'Garantizamos autenticidad total en todos nuestros cosméticos, carteras y perfumes importados directamente de tiendas oficiales.', orden: 3 },
]);

// ---------- índices ----------
db.productos.createIndex({ categoria: 1, activo: 1 });
db.productos.createIndex({ ref: 1 }, { unique: true });
db.usuarios.createIndex({ email: 1 }, { unique: true });
db.pedidos.createIndex({ numero: 1 }, { unique: true });
db.pedidos.createIndex({ estado: 1, fecha: -1 });
db.pedidos.createIndex({ 'cliente.usuarioId': 1 });
db.resenas.createIndex({ productoId: 1 });

print('BDD aromea creada:');
db.getCollectionNames().forEach((c) => print(`  ${c}: ${db.getCollection(c).countDocuments()} documentos`));