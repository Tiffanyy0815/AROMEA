import jwt from 'jsonwebtoken';

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function verify(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// Exige un token válido. Deja en req.user { id, rol, nombre, email }.
export function requireAuth(req, res, next) {
  const payload = verify(readToken(req));
  if (!payload) return res.status(401).json({ error: 'No autenticado' });
  req.user = payload;
  next();
}

// Si hay token válido lo usa; si no, sigue como invitado.
export function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) req.user = verify(token) || undefined;
  next();
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.rol !== 'admin') return res.status(403).json({ error: 'Solo administradores' });
    next();
  });
}

export function signToken(usuario) {
  return jwt.sign(
    { id: usuario._id.toString(), rol: usuario.rol, nombre: usuario.nombre, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}
