import dns from 'node:dns';
import mongoose from 'mongoose';

// Los índices ya los crea aromea-db.js; no dejar que Mongoose los toque
mongoose.set('autoIndex', false);

// DNS públicos para resolver el registro SRV de las cadenas mongodb+srv://.
// En algunos equipos Windows (VPN, antivirus, proxy DNS local) Node recibe 127.0.0.1
// como servidor DNS y la consulta SRV falla con "querySrv ECONNREFUSED", aunque
// nslookup sí funcione. Se puede cambiar con DNS_SERVERS=8.8.8.8,1.1.1.1 en el .env.
const FALLBACK_DNS = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function isSrvDnsError(err) {
  return /querySrv|queryTxt/.test(err?.message ?? '') && /ECONNREFUSED|ETIMEOUT|ESERVFAIL/.test(err.message);
}

export async function connectDB(uri) {
  if (!uri) throw new Error('Falta MONGO_URI en backend/.env');
  // dbName fija la base aunque la cadena de conexión no la incluya
  const options = { dbName: process.env.MONGO_DB || 'aromea' };

  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    if (!isSrvDnsError(err)) throw err;
    console.warn(`El DNS del sistema no resolvió el registro SRV de MongoDB; reintentando con ${FALLBACK_DNS.join(', ')}`);
    dns.setServers(FALLBACK_DNS);
    await mongoose.connect(uri, options);
  }

  console.log(`MongoDB conectado: ${mongoose.connection.name}`);
}
