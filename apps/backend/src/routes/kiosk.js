/**
 * Public kiosk endpoints — no authentication required.
 * These are called by the kiosk app running on the tablet/tótem.
 */
const router = require('express').Router();
const prisma = require('../lib/prisma');
const { evaluatePriority } = require('../services/priorityEngine');
const { nextTicketNumber, estimateWaitTime } = require('../services/queueService');
const { emitTicketNew, emitQueueUpdate } = require('../lib/websocket');

// GET /api/kiosk/config?branchId=xxx
router.get('/config', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const branch = await prisma.branch.findUniqueOrThrow({
      where: { id: branchId },
      include: {
        kioskConfig: true,
        tenant: { select: { name: true, primaryColor: true, secondaryColor: true, logoUrl: true } },
      },
    });
    res.json({
      branchId: branch.id,
      branchName: branch.name,
      tenant: branch.tenant,
      kiosk: branch.kioskConfig,
    });
  } catch (err) { next(err); }
});

// GET /api/kiosk/services?branchId=xxx
router.get('/services', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const services = await prisma.service.findMany({
      where: { branchId, isActive: true },
      select: { id: true, name: true, icon: true, description: true, avgAttentionMinutes: true, sortOrder: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(services);
  } catch (err) { next(err); }
});

// GET /api/kiosk/special-conditions?branchId=xxx
router.get('/special-conditions', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const items = await prisma.branchSpecialCondition.findMany({
      where: { branchId, isEnabled: true },
      include: { specialCondition: true },
      orderBy: { specialCondition: { name: 'asc' } },
    });
    res.json(items.map((i) => i.specialCondition));
  } catch (err) { next(err); }
});

// POST /api/kiosk/tickets  — creates a new ticket
router.post('/tickets', async (req, res, next) => {
  try {
    const { branchId, serviceId, documentId, specialConditionIds = [], clientAge } = req.body;

    // Validate service belongs to branch
    const service = await prisma.service.findFirst({
      where: { id: serviceId, branchId, isActive: true },
      include: { queue: true, branch: { include: { tenant: true } } },
    });
    if (!service || !service.queue) {
      return res.status(400).json({ error: 'Servicio no disponible' });
    }

    const { queue } = service;
    const tenantId = service.branch.tenantId;

    // Evaluate priority
    const priorityLevel = await evaluatePriority(tenantId, { specialConditionIds, clientAge });
    if (!priorityLevel) return res.status(500).json({ error: 'No hay niveles de prioridad configurados' });

    // Get or create client by documentId
    let clientId = null;
    if (documentId) {
      let client = await prisma.client.findFirst({ where: { documentId } });
      if (!client) client = await prisma.client.create({ data: { documentId } });
      clientId = client.id;
    }

    // Generate ticket number
    const number = await nextTicketNumber(queue.id);
    const code = `${queue.prefix}-${number}`;

    // Create ticket
    const ticket = await prisma.ticket.create({
      data: {
        queueId: queue.id,
        clientId,
        priorityLevelId: priorityLevel.id,
        number,
        code,
        ...(specialConditionIds.length > 0 && {
          specialConditions: {
            create: specialConditionIds.map((scId) => ({ specialConditionId: scId })),
          },
        }),
      },
      include: {
        priorityLevel: true,
        specialConditions: { include: { specialCondition: true } },
        queue: { include: { service: true } },
      },
    });

    // Calculate estimated wait
    const waitMinutes = await estimateWaitTime(queue.id, service.avgAttentionMinutes);
    const waitingAhead = await prisma.ticket.count({
      where: { queueId: queue.id, status: { in: ['WAITING', 'CALLED'] }, createdAt: { lt: ticket.createdAt } },
    });

    // Emit real-time event
    emitTicketNew(branchId, { ticket, queueId: queue.id });
    emitQueueUpdate(branchId, { queueId: queue.id });

    res.status(201).json({
      ticket,
      estimatedWaitMinutes: waitMinutes,
      position: waitingAhead + 1,
    });
  } catch (err) { next(err); }
});

// GET /api/kiosk/display?branchId=xxx  — public, for the display screen
router.get('/display', async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const calls = await prisma.ticketCall.findMany({
      where: {
        ticket: { queue: { sector: { branchId } } },
      },
      include: {
        ticket: {
          include: {
            priorityLevel: true,
            queue: { include: { service: true } },
          },
        },
        resource: true,
      },
      orderBy: { calledAt: 'desc' },
      take: 6,
    });
    res.json(calls);
  } catch (err) { next(err); }
});

module.exports = router;
