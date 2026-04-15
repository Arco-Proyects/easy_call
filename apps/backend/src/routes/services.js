const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const services = await prisma.service.findMany({
      where: branchId ? { branchId } : {},
      include: { queue: { include: { sector: true } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(services);
  } catch (err) { next(err); }
});

router.post('/', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { branchId, name, icon, description, avgAttentionMinutes, sortOrder, sectorId, prefix } = req.body;
    const service = await prisma.service.create({
      data: { branchId, name, icon, description, avgAttentionMinutes, sortOrder },
    });
    if (sectorId && prefix) {
      await prisma.queue.create({ data: { serviceId: service.id, sectorId, prefix } });
    }
    const full = await prisma.service.findUnique({ where: { id: service.id }, include: { queue: { include: { sector: true } } } });
    res.status(201).json(full);
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { name, icon, description, avgAttentionMinutes, sortOrder, isActive, sectorId, prefix } = req.body;
    const service = await prisma.service.update({
      where: { id: req.params.id },
      data: { name, icon, description, avgAttentionMinutes, sortOrder, isActive },
    });
    // Update queue if sectorId/prefix provided
    if (sectorId || prefix) {
      const existing = await prisma.queue.findUnique({ where: { serviceId: req.params.id } });
      if (existing) {
        await prisma.queue.update({ where: { id: existing.id }, data: { ...(sectorId && { sectorId }), ...(prefix && { prefix }) } });
      }
    }
    const full = await prisma.service.findUnique({ where: { id: service.id }, include: { queue: { include: { sector: true } } } });
    res.json(full);
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
