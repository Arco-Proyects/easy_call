const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const conditions = await prisma.specialCondition.findMany({ orderBy: { name: 'asc' } });
    res.json(conditions);
  } catch (err) { next(err); }
});

router.post('/', requireRole('SUPERADMIN'), async (req, res, next) => {
  try {
    const { name, icon, description } = req.body;
    const condition = await prisma.specialCondition.create({ data: { name, icon, description } });
    res.status(201).json(condition);
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('SUPERADMIN'), async (req, res, next) => {
  try {
    const condition = await prisma.specialCondition.update({
      where: { id: req.params.id },
      data: { name: req.body.name, icon: req.body.icon, description: req.body.description },
    });
    res.json(condition);
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('SUPERADMIN'), async (req, res, next) => {
  try {
    await prisma.specialCondition.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
