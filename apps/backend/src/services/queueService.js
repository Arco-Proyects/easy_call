const prisma = require('../lib/prisma');

/**
 * Generates the next ticket number for a queue on today's date.
 * Uses an atomic upsert+increment via a transaction.
 */
async function nextTicketNumber(queueId) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const counter = await prisma.$transaction(async (tx) => {
    // Upsert daily counter
    await tx.queueDailyCounter.upsert({
      where: { queueId_date: { queueId, date: today } },
      update: { counter: { increment: 1 } },
      create: { queueId, date: today, counter: 1 },
    });
    return tx.queueDailyCounter.findUnique({
      where: { queueId_date: { queueId, date: today } },
    });
  });

  return counter.counter;
}

/**
 * Returns the next WAITING ticket in a queue.
 * Order: priority weight DESC → createdAt ASC (FIFO within same priority)
 */
async function getNextTicket(queueId) {
  return prisma.ticket.findFirst({
    where: { queueId, status: 'WAITING' },
    orderBy: [{ priorityLevel: { weight: 'desc' } }, { createdAt: 'asc' }],
    include: {
      priorityLevel: true,
      client: true,
      specialConditions: { include: { specialCondition: true } },
      queue: { include: { service: true } },
    },
  });
}

/**
 * Estimates wait time for a newly created ticket in minutes.
 */
async function estimateWaitTime(queueId, avgAttentionMinutes) {
  const waitingCount = await prisma.ticket.count({
    where: { queueId, status: { in: ['WAITING', 'CALLED'] } },
  });
  return waitingCount * avgAttentionMinutes;
}

/**
 * Returns position in queue (1-based).
 */
async function getQueuePosition(ticketId, queueId) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) return null;

  const aheadCount = await prisma.ticket.count({
    where: {
      queueId,
      status: 'WAITING',
      OR: [
        { priorityLevel: { weight: { gt: ticket.priorityLevelId ? undefined : 0 } } },
        { AND: [{ createdAt: { lt: ticket.createdAt } }] },
      ],
    },
  });

  return aheadCount + 1;
}

/**
 * Returns queue stats for a given queue (or list of queues in a branch).
 */
async function getQueueStats(queueIds) {
  const stats = await Promise.all(
    queueIds.map(async (queueId) => {
      const [waiting, called, attending] = await Promise.all([
        prisma.ticket.count({ where: { queueId, status: 'WAITING' } }),
        prisma.ticket.count({ where: { queueId, status: 'CALLED' } }),
        prisma.ticket.count({ where: { queueId, status: 'ATTENDING' } }),
      ]);
      return { queueId, waiting, called, attending };
    })
  );
  return stats;
}

module.exports = { nextTicketNumber, getNextTicket, estimateWaitTime, getQueuePosition, getQueueStats };
