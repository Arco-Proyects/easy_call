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
    const rules = await prisma.priorityRule.findMany({
      where: { tenantId },
      include: { priorityLevel: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(rules);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);
    const { attribute, operator, value, priorityLevelId, sortOrder, isActive } = req.body;
    const rule = await prisma.priorityRule.create({
      data: { tenantId, attribute, operator, value, priorityLevelId, sortOrder: sortOrder ?? 0, isActive: isActive ?? true },
      include: { priorityLevel: true },
    });
    res.status(201).json(rule);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { attribute, operator, value, priorityLevelId, sortOrder, isActive } = req.body;
    const rule = await prisma.priorityRule.update({
      where: { id: req.params.id },
      data: { attribute, operator, value, priorityLevelId, sortOrder, isActive },
      include: { priorityLevel: true },
    });
    res.json(rule);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.priorityRule.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
