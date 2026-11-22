import mongoose from 'mongoose';

// Los índices ya los crea aromea-db.js; no dejar que Mongoose los toque
mongoose.set('autoIndex', false);

export async function connectDB(uri) {
  if (!uri) throw new Error('Falta MONGO_URI en server/.env');
  // dbName fija la base aunque la cadena de conexión no la incluya
  await mongoose.connect(uri, { dbName: process.env.MONGO_DB || 'aromea' });
  console.log(`MongoDB conectado: ${mongoose.connection.name}`);
}
