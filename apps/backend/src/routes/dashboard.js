const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// GET /api/dashboard?branchId=xxx
router.get('/', async (req, res, next) => {
  try {
    const branchId = req.user.role === 'SUPERADMIN' ? req.query.branchId : req.query.branchId;
    if (!branchId) return res.status(400).json({ error: 'branchId requerido' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const queues = await prisma.queue.findMany({
      where: { service: { branchId }, isActive: true },
      include: { service: true },
    });
    const queueIds = queues.map((q) => q.id);

    const [todayTotal, waiting, called, attending, done, cancelled] = await Promise.all([
      prisma.ticket.count({ where: { queueId: { in: queueIds }, createdAt: { gte: today } } }),
      prisma.ticket.count({ where: { queueId: { in: queueIds }, status: 'WAITING' } }),
      prisma.ticket.count({ where: { queueId: { in: queueIds }, status: 'CALLED' } }),
      prisma.ticket.count({ where: { queueId: { in: queueIds }, status: 'ATTENDING' } }),
      prisma.ticket.count({ where: { queueId: { in: queueIds }, status: 'DONE', finishedAt: { gte: today } } }),
      prisma.ticket.count({ where: { queueId: { in: queueIds }, status: { in: ['CANCELLED', 'NO_SHOW'] }, finishedAt: { gte: today } } }),
    ]);

    // Average wait time (created → calledAt for DONE tickets today)
    const doneTickets = await prisma.ticket.findMany({
      where: { queueId: { in: queueIds }, status: 'DONE', finishedAt: { gte: today }, calledAt: { not: null } },
      select: { createdAt: true, calledAt: true },
    });
    const avgWaitMinutes = doneTickets.length
      ? Math.round(
          doneTickets.reduce((sum, t) => sum + (t.calledAt - t.createdAt) / 60000, 0) / doneTickets.length
        )
      : 0;

    // Per-queue stats
    const queueStats = await Promise.all(
      queues.map(async (q) => ({
        queueId: q.id,
        serviceName: q.service.name,
        serviceIcon: q.service.icon,
        prefix: q.prefix,
        waiting: await prisma.ticket.count({ where: { queueId: q.id, status: 'WAITING' } }),
        attending: await prisma.ticket.count({ where: { queueId: q.id, status: { in: ['CALLED', 'ATTENDING'] } } }),
        doneToday: await prisma.ticket.count({ where: { queueId: q.id, status: 'DONE', finishedAt: { gte: today } } }),
      }))
    );

    // Last 10 called tickets today
    const recentCalls = await prisma.ticketCall.findMany({
      where: { ticket: { queueId: { in: queueIds } }, calledAt: { gte: today } },
      include: {
        ticket: { include: { priorityLevel: true, queue: { include: { service: true } } } },
        resource: true,
      },
      orderBy: { calledAt: 'desc' },
      take: 10,
    });

    res.json({
      today: { total: todayTotal, waiting, called, attending, done, cancelled, avgWaitMinutes },
      queueStats,
      recentCalls,
    });
  } catch (err) { next(err); }
});

module.exports = router;
