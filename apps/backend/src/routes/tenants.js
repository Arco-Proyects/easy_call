const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

// All tenant routes require SUPERADMIN
router.use(authenticate, requireRole('SUPERADMIN'));

router.get('/', async (req, res, next) => {
  try {
    const tenants = await prisma.tenant.findMany({ orderBy: { name: 'asc' } });
    res.json(tenants);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, slug, logoUrl, primaryColor, secondaryColor } = req.body;
    const tenant = await prisma.tenant.create({ data: { name, slug, logoUrl, primaryColor, secondaryColor } });
    res.status(201).json(tenant);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findUniqueOrThrow({ where: { id: req.params.id } });
    res.json(tenant);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, slug, logoUrl, primaryColor, secondaryColor, isActive } = req.body;
    const tenant = await prisma.tenant.update({
      where: { id: req.params.id },
      data: { name, slug, logoUrl, primaryColor, secondaryColor, isActive },
    });
    res.json(tenant);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.tenant.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;
