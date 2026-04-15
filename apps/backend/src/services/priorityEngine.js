const prisma = require('../lib/prisma');

/**
 * Evaluates priority rules for a tenant and returns the appropriate PriorityLevel.
 * Rules are evaluated in sortOrder. First match wins.
 * Falls back to the default PriorityLevel if no rule matches.
 */
async function evaluatePriority(tenantId, ticketData) {
  const { specialConditionIds = [], clientAge } = ticketData;

  const rules = await prisma.priorityRule.findMany({
    where: { tenantId, isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: { priorityLevel: true },
  });

  for (const rule of rules) {
    if (matchesRule(rule, { specialConditionIds, clientAge })) {
      return rule.priorityLevel;
    }
  }

  // Default priority level
  const defaultLevel = await prisma.priorityLevel.findFirst({
    where: { tenantId, isDefault: true },
  });

  if (!defaultLevel) {
    // Fallback: lowest weight
    return prisma.priorityLevel.findFirst({
      where: { tenantId },
      orderBy: { weight: 'asc' },
    });
  }

  return defaultLevel;
}

function matchesRule(rule, { specialConditionIds, clientAge }) {
  const { attribute, operator, value } = rule;

  switch (attribute) {
    case 'special_condition': {
      if (operator === 'is_any') return specialConditionIds.length > 0;
      if (operator === 'equals') return specialConditionIds.includes(value);
      break;
    }
    case 'special_condition_type': {
      if (operator === 'equals') return specialConditionIds.includes(value);
      if (operator === 'contains') return specialConditionIds.some((id) => id.includes(value));
      break;
    }
    case 'client_age': {
      if (clientAge === undefined || clientAge === null) return false;
      const numVal = parseInt(value, 10);
      if (operator === 'greater_than') return clientAge > numVal;
      if (operator === 'less_than') return clientAge < numVal;
      if (operator === 'equals') return clientAge === numVal;
      break;
    }
  }
  return false;
}

module.exports = { evaluatePriority };
