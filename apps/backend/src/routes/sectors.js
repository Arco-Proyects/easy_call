const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const sectors = await prisma.sector.findMany({
      where: branchId ? { branchId } : {},
      include: { resources: true, _count: { select: { queues: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(sectors);
  } catch (err) { next(err); }
});

router.post('/', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { branchId, name } = req.body;
    const sector = await prisma.sector.create({ data: { branchId, name } });
    res.status(201).json(sector);
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const sector = await prisma.sector.update({ where: { id: req.params.id }, data: { name: req.body.name, isActive: req.body.isActive } });
    res.json(sector);
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.sector.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
