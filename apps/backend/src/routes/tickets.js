/**
 * Ticket management routes — used by operators in the backoffice.
 */
const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { getNextTicket } = require('../services/queueService');
const { emitTicketCalled, emitQueueUpdate } = require('../lib/websocket');

router.use(authenticate);

const TICKET_INCLUDE = {
  priorityLevel: true,
  client: true,
  specialConditions: { include: { specialCondition: true } },
  queue: { include: { service: true, sector: true } },
  calls: { include: { resource: true }, orderBy: { calledAt: 'desc' }, take: 1 },
};

// GET /api/tickets?queueId=&status=&branchId=
router.get('/', async (req, res, next) => {
  try {
    const { queueId, status, branchId, date } = req.query;
    const where = {};

    if (queueId) where.queueId = queueId;
    if (status) where.status = status;
    if (branchId) {
      where.queue = { service: { branchId } };
    }
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      where.createdAt = { gte: start, lte: end };
    }

    const tickets = await prisma.ticket.findMany({
      where,
      include: TICKET_INCLUDE,
      orderBy: [{ priorityLevel: { weight: 'desc' } }, { createdAt: 'asc' }],
    });
    res.json(tickets);
  } catch (err) { next(err); }
});

// POST /api/tickets/call-next — operator calls the next ticket for a resource
router.post('/call-next', async (req, res, next) => {
  try {
    const { queueId, resourceId } = req.body;

    const next = await getNextTicket(queueId);
    if (!next) return res.status(404).json({ error: 'No hay turnos en espera' });

    const updated = await prisma.ticket.update({
      where: { id: next.id },
      data: { status: 'CALLED', calledAt: new Date() },
      include: TICKET_INCLUDE,
    });

    // Register the call
    await prisma.ticketCall.create({ data: { ticketId: next.id, resourceId } });

    // Get branch for WS broadcast
    const queue = await prisma.queue.findUnique({
      where: { id: queueId },
      include: { sector: { include: { branch: true } } },
    });
    const branchId = queue?.sector?.branch?.id;

    if (branchId) {
      emitTicketCalled(branchId, {
        ticket: updated,
        resource: await prisma.resource.findUnique({ where: { id: resourceId } }),
      });
      emitQueueUpdate(branchId, { queueId });
    }

    res.json(updated);
  } catch (err) { next(err); }
});

// PUT /api/tickets/:id/status — change ticket status (attend, done, cancel, no-show)
router.put('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['ATTENDING', 'DONE', 'CANCELLED', 'NO_SHOW', 'WAITING'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Estado inválido' });

    const data = { status };
    if (status === 'ATTENDING') data.attendedAt = new Date();
    if (status === 'DONE' || status === 'CANCELLED' || status === 'NO_SHOW') data.finishedAt = new Date();

    const ticket = await prisma.ticket.update({ where: { id: req.params.id }, data, include: TICKET_INCLUDE });

    // Broadcast queue update
    const queue = await prisma.queue.findUnique({
      where: { id: ticket.queueId },
      include: { sector: { include: { branch: true } } },
    });
    const branchId = queue?.sector?.branch?.id;
    if (branchId) emitQueueUpdate(branchId, { queueId: ticket.queueId });

    res.json(ticket);
  } catch (err) { next(err); }
});

// POST /api/tickets/:id/recall — re-emite el evento de llamado sin cambiar estado
router.post('/:id/recall', async (req, res, next) => {
  try {
    const { resourceId } = req.body;
    const ticket = await prisma.ticket.findUniqueOrThrow({
      where: { id: req.params.id },
      include: TICKET_INCLUDE,
    });
    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    const queue = await prisma.queue.findUnique({
      where: { id: ticket.queueId },
      include: { sector: { include: { branch: true } } },
    });
    const branchId = queue?.sector?.branch?.id;
    if (branchId) {
      emitTicketCalled(branchId, { ticket, resource });
    }
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// GET /api/tickets/display?branchId=&sectorId= — for the display screen (recent calls)
router.get('/display', async (req, res, next) => {
  try {
    const { branchId, sectorId } = req.query;
    const where = {
      status: { in: ['CALLED', 'ATTENDING'] },
      queue: sectorId ? { sectorId } : { sector: { branchId } },
    };
    const calls = await prisma.ticketCall.findMany({
      where: { ticket: where },
      include: { ticket: { include: { queue: { include: { service: true } } } }, resource: true },
      orderBy: { calledAt: 'desc' },
      take: 6,
    });
    res.json(calls);
  } catch (err) { next(err); }
});

module.exports = router;
