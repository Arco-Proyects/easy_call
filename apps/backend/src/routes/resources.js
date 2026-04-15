const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { sectorId } = req.query;
    const resources = await prisma.resource.findMany({
      where: sectorId ? { sectorId } : {},
      orderBy: { name: 'asc' },
    });
    res.json(resources);
  } catch (err) { next(err); }
});

router.post('/', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { sectorId, name } = req.body;
    const resource = await prisma.resource.create({ data: { sectorId, name } });
    res.status(201).json(resource);
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const resource = await prisma.resource.update({
      where: { id: req.params.id },
      data: { name: req.body.name, isActive: req.body.isActive },
    });
    res.json(resource);
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.resource.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
