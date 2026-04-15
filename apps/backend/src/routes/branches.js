const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

function tenantFilter(user) {
  return user.role === 'SUPERADMIN' ? {} : { tenantId: user.tenantId };
}

router.get('/', async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    const where = { ...tenantFilter(req.user) };
    if (tenantId && req.user.role === 'SUPERADMIN') where.tenantId = tenantId;
    const branches = await prisma.branch.findMany({
      where,
      include: { tenant: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(branches);
  } catch (err) { next(err); }
});

router.post('/', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { name, address, phone } = req.body;
    const tenantId = req.user.role === 'SUPERADMIN' ? req.body.tenantId : req.user.tenantId;
    const branch = await prisma.branch.create({ data: { name, address, phone, tenantId } });

    // Create default KioskConfig
    await prisma.kioskConfig.create({
      data: {
        branchId: branch.id,
        texts: {
          es: {
            welcomeTitle: `¡Bienvenidos a ${name}!`,
            welcomeSubtitle: 'Tocá la pantalla para comenzar',
            welcomeButton: 'Comenzar',
            serviceTitle: '¿Qué necesitás hoy?',
            conditionTitle: '¿Tenés alguna condición especial?',
            conditionNone: 'No, ninguna',
            confirmTitle: 'Revisá tu turno',
            confirmButton: 'Confirmar turno',
            successTitle: '¡Listo!',
            successSubtitle: 'Te llamaremos cuando sea tu turno',
          },
        },
      },
    });

    res.status(201).json(branch);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const branch = await prisma.branch.findUniqueOrThrow({
      where: { id: req.params.id },
      include: {
        tenant: { select: { id: true, name: true, primaryColor: true, secondaryColor: true, logoUrl: true } },
        kioskConfig: true,
      },
    });
    if (req.user.role !== 'SUPERADMIN' && branch.tenantId !== req.user.tenantId) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }
    res.json(branch);
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { name, address, phone, isActive } = req.body;
    const branch = await prisma.branch.update({
      where: { id: req.params.id },
      data: { name, address, phone, isActive },
    });
    res.json(branch);
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.branch.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

// GET /api/branches/:id/kiosk-config
router.get('/:id/kiosk-config', async (req, res, next) => {
  try {
    const config = await prisma.kioskConfig.findUnique({ where: { branchId: req.params.id } });
    res.json(config);
  } catch (err) { next(err); }
});

// PUT /api/branches/:id/kiosk-config
router.put('/:id/kiosk-config', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { texts, languages, defaultLanguage, accessibilityMode, largeFontEnabled, allowAnonymous, showSpecialConditions, autoResetSeconds } = req.body;
    const config = await prisma.kioskConfig.update({
      where: { branchId: req.params.id },
      data: { texts, languages, defaultLanguage, accessibilityMode, largeFontEnabled, allowAnonymous, showSpecialConditions, autoResetSeconds },
    });
    res.json(config);
  } catch (err) { next(err); }
});

// GET /api/branches/:id/special-conditions
router.get('/:id/special-conditions', async (req, res, next) => {
  try {
    const items = await prisma.branchSpecialCondition.findMany({
      where: { branchId: req.params.id },
      include: { specialCondition: true },
    });
    res.json(items);
  } catch (err) { next(err); }
});

// PUT /api/branches/:id/special-conditions  — set which conditions are enabled
router.put('/:id/special-conditions', requireRole('SUPERADMIN', 'ADMIN'), async (req, res, next) => {
  try {
    const { conditions } = req.body; // [{ specialConditionId, isEnabled }]
    const results = await Promise.all(
      conditions.map((c) =>
        prisma.branchSpecialCondition.upsert({
          where: { branchId_specialConditionId: { branchId: req.params.id, specialConditionId: c.specialConditionId } },
          update: { isEnabled: c.isEnabled },
          create: { branchId: req.params.id, specialConditionId: c.specialConditionId, isEnabled: c.isEnabled },
        })
      )
    );
    res.json(results);
  } catch (err) { next(err); }
});

module.exports = router;
