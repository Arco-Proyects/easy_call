const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('SUPERADMIN', 'ADMIN'));

function getTenantId(req) {
  return req.user.role === 'SUPERADMIN' ? (req.query.tenantId || req.body.tenantId) : req.user.tenantId;
}

router.get('/', async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);
    const levels = await prisma.priorityLevel.findMany({ where: { tenantId }, orderBy: { weight: 'asc' } });
    res.json(levels);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);
    const { name, weight, color, isDefault } = req.body;
    if (isDefault) {
      await prisma.priorityLevel.updateMany({ where: { tenantId }, data: { isDefault: false } });
    }
    const level = await prisma.priorityLevel.create({ data: { tenantId, name, weight, color, isDefault: !!isDefault } });
    res.status(201).json(level);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, weight, color, isDefault } = req.body;
    const tenantId = getTenantId(req);
    if (isDefault) {
      await prisma.priorityLevel.updateMany({ where: { tenantId }, data: { isDefault: false } });
    }
    const level = await prisma.priorityLevel.update({ where: { id: req.params.id }, data: { name, weight, color, isDefault } });
    res.json(level);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.priorityLevel.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
