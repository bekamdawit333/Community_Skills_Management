import { AuditAction, ProjectRole } from '../../generated/prisma/index.js';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

export async function recordAudit(database, {
  actor,
  action,
  targetType,
  targetId = null,
  targetLabel = null,
  projectId = null,
  note = null,
}) {
  if (!actor?.id || !actor.fullName || !actor.email) {
    throw new Error('An audit entry requires an actor with an ID, name, and email');
  }

  return database.auditEntry.create({
    data: {
      actorId: actor.id,
      actorName: actor.fullName,
      actorEmail: actor.email,
      action,
      targetType,
      targetId,
      targetLabel,
      projectId,
      note,
    },
  });
}

export async function listAuditEntries(member, filters) {
  const where = {
    ...(filters.actorId ? { actorId: filters.actorId } : {}),
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.targetType ? { targetType: filters.targetType } : {}),
    ...(filters.targetId ? { targetId: filters.targetId } : {}),
    ...(filters.from || filters.to
      ? {
          createdAt: {
            ...(filters.from ? { gte: filters.from } : {}),
            ...(filters.to ? { lte: filters.to } : {}),
          },
        }
      : {}),
  };

  if (member.systemRole !== 'ADMIN') {
    const memberships = await prisma.teamMembership.findMany({
      where: {
        memberId: member.id,
        projectRole: ProjectRole.LEAD,
        leftAt: null,
      },
      select: { projectId: true },
    });
    const projectIds = memberships.map(({ projectId }) => projectId);

    if (projectIds.length === 0) {
      throw new AppError(403, 'FORBIDDEN', 'Only administrators and project leads may view the audit trail');
    }
    if (filters.projectId && !projectIds.includes(filters.projectId)) {
      throw new AppError(403, 'FORBIDDEN', 'You may only view audit entries for projects you lead');
    }
    where.projectId = filters.projectId
      ? filters.projectId
      : { in: projectIds };
  } else if (filters.projectId) {
    where.projectId = filters.projectId;
  }

  const skip = (filters.page - 1) * filters.pageSize;
  const [total, entries] = await prisma.$transaction([
    prisma.auditEntry.count({ where }),
    prisma.auditEntry.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take: filters.pageSize,
    }),
  ]);

  return {
    entries,
    page: filters.page,
    pageSize: filters.pageSize,
    total,
    totalPages: Math.ceil(total / filters.pageSize),
  };
}