const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) return res.status(401).json({ error: 'Token inválido' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Sin permisos suficientes' });
    }
    next();
  };
}

// Middleware: ensure user belongs to the tenant being accessed (or is SUPERADMIN)
function requireTenantAccess(req, res, next) {
  const tenantId = req.params.tenantId || req.query.tenantId || req.body?.tenantId;
  if (req.user.role === 'SUPERADMIN') return next();
  if (tenantId && req.user.tenantId !== tenantId) {
    return res.status(403).json({ error: 'Acceso denegado a este tenant' });
  }
  next();
}

module.exports = { authenticate, requireRole, requireTenantAccess };
