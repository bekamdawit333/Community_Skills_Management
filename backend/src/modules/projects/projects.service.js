import {
  AuditAction,
  JoinRequestStatus,
  ProjectRole,
  ProjectStatus,
} from '../../generated/prisma/index.js';
import { AppError } from '../../lib/errors.js';
import { collapseSpaces } from '../../lib/text.js';
import { prisma } from '../../lib/prisma.js';
import { recordAudit } from '../audit/audit.service.js';

// ======================= RULES (BR-03, BR-05) =======================

export const PROJECT_STATUSES = ['PLANNED', 'ACTIVE', 'PAUSED', 'COMPLETED'];
export const MIN_TEAM_SIZE = 2; // BR-03
export const ROLE_TITLE_MAX = 40; // FR-PR-05

// BR-05: the only legal status changes. Completed is final.
export const ALLOWED_STATUS_CHANGES = Object.freeze({
  PLANNED: ['ACTIVE'],
  ACTIVE: ['PAUSED', 'COMPLETED'],
  PAUSED: ['ACTIVE'],
  COMPLETED: [],
});

export function canChangeStatus(from, to) {
  return (ALLOWED_STATUS_CHANGES[from] ?? []).includes(to);
}

// BR-05: only Planned and Active projects take join requests.
export function acceptsJoinRequests(status) {
  return status === 'PLANNED' || status === 'ACTIVE';
}

// FR-PR-10
export function openPlaces(maxTeamSize, teamSize) {
  return Math.max(0, maxTeamSize - teamSize);
}

// Accepts a real calendar date written YYYY-MM-DD and returns a UTC Date, otherwise null.
export function parseDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? date : null;
}

export function formatDateOnly(date) {
  return date ? date.toISOString().slice(0, 10) : null;
}

// The target end date may not be before the start date. Missing dates are always fine.
export function isDateRangeValid(start, end) {
  if (!start || !end) return true;
  return end.getTime() >= start.getTime();
}

// ======================= LOCK =======================
/**
 * Locks the project row until the surrounding transaction ends and returns it.
 * Every operation that checks or changes the team size, status or lead must call
 * this first, so two requests cannot both pass a check at the same moment (NFR-04).
 * Member 4 should use it too when approving a join request.
 */
export async function lockProject(tx, projectId) {
  const rows = await tx.$queryRaw`
    SELECT "id" FROM "projects" WHERE "id" = ${projectId} FOR UPDATE
  `;
  if (rows.length === 0) {
    throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
  }
  return tx.project.findUnique({ where: { id: projectId } });
}

// ======================= SERVICE =======================
const detailInclude = {
  requiredSkills: { include: { skill: true }, orderBy: { skill: { name: 'asc' } } },
  team: {
    where: { leftAt: null },
    include: { member: { select: { id: true, fullName: true, isActive: true } } },
    orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }],
  },
};

const listInclude = {
  requiredSkills: { include: { skill: true }, orderBy: { skill: { name: 'asc' } } },
  team: {
    where: { leftAt: null, projectRole: ProjectRole.LEAD },
    include: { member: { select: { id: true, fullName: true } } },
  },
  _count: { select: { team: { where: { leftAt: null } } } },
};

function creatorView(project) {
  return {
    id: project.createdById,
    fullName: project.createdByName,
    email: project.createdByEmail,
    deleted: project.createdById === null, // BR-16: shown as deleted once the member is gone
  };
}

function requiredSkillsView(requiredSkills) {
  return requiredSkills.map(({ skill, minLevel }) => ({
    skillId: skill.id,
    name: skill.name,
    category: skill.category,
    minLevel,
    isActive: skill.isActive,
  }));
}

function formatDetail(project) {
  const lead = project.team.find((entry) => entry.projectRole === ProjectRole.LEAD);
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    status: project.status,
    maxTeamSize: project.maxTeamSize,
    startDate: formatDateOnly(project.startDate),
    targetEndDate: formatDateOnly(project.targetEndDate),
    createdBy: creatorView(project),
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    lead: lead ? { memberId: lead.member.id, fullName: lead.member.fullName } : null,
    teamSize: project.team.length,
    openPlaces: openPlaces(project.maxTeamSize, project.team.length),
    team: project.team.map((entry) => ({
      memberId: entry.member.id,
      fullName: entry.member.fullName,
      isActive: entry.member.isActive,
      projectRole: entry.projectRole,
      roleTitle: entry.roleTitle,
      joinedAt: entry.joinedAt,
    })),
    requiredSkills: requiredSkillsView(project.requiredSkills),
  };
}

function formatListItem(project) {
  const lead = project.team[0];
  const teamSize = project._count.team;
  return {
    id: project.id,
    title: project.title,
    status: project.status,
    maxTeamSize: project.maxTeamSize,
    teamSize,
    openPlaces: openPlaces(project.maxTeamSize, teamSize),
    lead: lead ? { memberId: lead.member.id, fullName: lead.member.fullName } : null,
    createdAt: project.createdAt,
    requiredSkills: requiredSkillsView(project.requiredSkills),
  };
}

async function assertSkillsUsable(db, skillIds) {
  if (skillIds.length === 0) return;
  const skills = await db.skill.findMany({ where: { id: { in: skillIds } } });
  if (skills.length !== new Set(skillIds).size) {
    throw new AppError(404, 'SKILL_NOT_FOUND', 'One or more skills were not found', 'requiredSkills');
  }
  const inactive = skills.find((skill) => !skill.isActive);
  if (inactive) {
    throw new AppError(
      409,
      'SKILL_INACTIVE',
      `Skill "${inactive.name}" is deactivated and cannot be added to a project`,
      'requiredSkills',
    );
  }
}

function assertNotCompleted(project) {
  if (project.status === ProjectStatus.COMPLETED) {
    throw new AppError(409, 'PROJECT_COMPLETED', 'A completed project can no longer be changed');
  }
}

// ---------------------------------------------------------------- read

export async function getProject(projectId, db = prisma) {
  const project = await db.project.findUnique({ where: { id: projectId }, include: detailInclude });
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
  return formatDetail(project);
}

export async function listProjects({ status, search, skillId, sort, order, page, pageSize }) {
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    ...(skillId ? { requiredSkills: { some: { skillId } } } : {}),
  };
  const direction = order ?? (sort === 'created' ? 'desc' : 'asc');
  const skip = (page - 1) * pageSize;
  let total;
  let projects;

  if (sort === 'teamSize') {
    // Prisma cannot order by a filtered relation count, so rank the ids in memory.
    const rows = await prisma.project.findMany({
      where,
      select: { id: true, title: true, _count: { select: { team: { where: { leftAt: null } } } } },
    });
    const factor = direction === 'asc' ? 1 : -1;
    rows.sort((a, b) =>
      (a._count.team - b._count.team) * factor || a.title.localeCompare(b.title) || a.id - b.id);
    total = rows.length;
    const ids = rows.slice(skip, skip + pageSize).map((row) => row.id);
    const found = await prisma.project.findMany({ where: { id: { in: ids } }, include: listInclude });
    const byId = new Map(found.map((project) => [project.id, project]));
    projects = ids.map((id) => byId.get(id)).filter(Boolean);
  } else {
    const orderBy = {
      title: [{ title: direction }, { id: 'asc' }],
      status: [{ status: direction }, { id: 'asc' }], // enum order: Planned, Active, Paused, Completed
      created: [{ createdAt: direction }, { id: 'asc' }],
    }[sort];
    [total, projects] = await prisma.$transaction([
      prisma.project.count({ where }),
      prisma.project.findMany({ where, orderBy, skip, take: pageSize, include: listInclude }),
    ]);
  }

  return {
    projects: projects.map(formatListItem),
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}

// ---------------------------------------------------------------- create / edit

// FR-PR-01, FR-PR-02: the project and its lead are created in one step.
export async function createProject(actor, input) {
  const title = collapseSpaces(input.title);
  const description = input.description.trim();
  const startDate = input.startDate ? parseDateOnly(input.startDate) : null;
  const targetEndDate = input.targetEndDate ? parseDateOnly(input.targetEndDate) : null;
  const requiredSkills = input.requiredSkills ?? [];

  const projectId = await prisma.$transaction(async (tx) => {
    await assertSkillsUsable(tx, requiredSkills.map((skill) => skill.skillId));
    const project = await tx.project.create({
      data: {
        title,
        description,
        maxTeamSize: input.maxTeamSize,
        startDate,
        targetEndDate,
        createdById: actor.id,
        createdByName: actor.fullName,
        createdByEmail: actor.email,
        requiredSkills: {
          create: requiredSkills.map(({ skillId, minLevel }) => ({ skillId, minLevel })),
        },
        team: { create: [{ memberId: actor.id, projectRole: ProjectRole.LEAD }] },
      },
    });
    await recordAudit(tx, {
      actor,
      action: AuditAction.PROJECT_CREATED,
      targetType: 'PROJECT',
      targetId: project.id,
      targetLabel: project.title,
      projectId: project.id,
      note: `Created by ${actor.fullName}, who became the project lead.`,
    });
    return project.id;
  });
  return getProject(projectId);
}

// FR-PR-03, BR-03. Caller must already be the lead or an administrator (authorizeProjectLead).
export async function updateProject(projectId, updates) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    const data = {};

    if (updates.title !== undefined) data.title = collapseSpaces(updates.title);
    if (updates.description !== undefined) data.description = updates.description.trim();

    if (updates.maxTeamSize !== undefined) {
      assertNotCompleted(project);
      const currentSize = await tx.teamMembership.count({ where: { projectId, leftAt: null } });
      if (updates.maxTeamSize < currentSize) {
        throw new AppError(
          409,
          'TEAM_SIZE_BELOW_CURRENT',
          `Maximum team size cannot be lower than the current team size (${currentSize})`,
          'maxTeamSize',
        );
      }
      data.maxTeamSize = updates.maxTeamSize;
    }

    const startDate = updates.startDate === undefined
      ? project.startDate
      : (updates.startDate && parseDateOnly(updates.startDate));
    const targetEndDate = updates.targetEndDate === undefined
      ? project.targetEndDate
      : (updates.targetEndDate && parseDateOnly(updates.targetEndDate));
    if (!isDateRangeValid(startDate, targetEndDate)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Target end date must not be before the start date', 'targetEndDate');
    }
    if (updates.startDate !== undefined) data.startDate = startDate || null;
    if (updates.targetEndDate !== undefined) data.targetEndDate = targetEndDate || null;

    await tx.project.update({ where: { id: projectId }, data });
  });
  return getProject(projectId);
}

// FR-PR-03, BR-05, FR-JR-09, FR-AU-01
export async function changeStatus(actor, projectId, newStatus) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    if (!canChangeStatus(project.status, newStatus)) {
      throw new AppError(
        409,
        'INVALID_STATUS_CHANGE',
        `Project status cannot change from ${project.status} to ${newStatus}`,
        'status',
      );
    }

    await tx.project.update({ where: { id: projectId }, data: { status: newStatus } });
    await recordAudit(tx, {
      actor,
      action: AuditAction.PROJECT_STATUS_CHANGED,
      targetType: 'PROJECT',
      targetId: projectId,
      targetLabel: project.title,
      projectId,
      note: `Status changed from ${project.status} to ${newStatus}.`,
    });

    if (newStatus === ProjectStatus.COMPLETED) {
      // FR-JR-09: pending requests are closed as Rejected, in the same transaction.
      const pending = await tx.joinRequest.findMany({
        where: { projectId, status: JoinRequestStatus.PENDING },
        include: { member: { select: { fullName: true } } },
      });
      if (pending.length > 0) {
        await tx.joinRequest.updateMany({
          where: { id: { in: pending.map((request) => request.id) } },
          data: {
            status: JoinRequestStatus.REJECTED,
            decidedAt: new Date(),
            decidedById: actor.id,
            decidedByName: actor.fullName,
            decidedByEmail: actor.email,
            decisionNote: 'Project is complete',
          },
        });
        for (const request of pending) {
          await recordAudit(tx, {
            actor,
            action: AuditAction.JOIN_REQUEST_REJECTED,
            targetType: 'JOIN_REQUEST',
            targetId: request.id,
            targetLabel: `${request.member.fullName} -> ${project.title}`,
            projectId,
            note: 'Project is complete',
          });
        }
      }
    }
  });
  return getProject(projectId);
}

// ---------------------------------------------------------------- required skills

// FR-PR-04
export async function addRequiredSkill(projectId, { skillId, minLevel }) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertNotCompleted(project);
    await assertSkillsUsable(tx, [skillId]);
    const existing = await tx.requiredSkill.findUnique({
      where: { projectId_skillId: { projectId, skillId } },
    });
    if (existing) {
      throw new AppError(409, 'REQUIRED_SKILL_EXISTS', 'This skill is already required by the project', 'skillId');
    }
    await tx.requiredSkill.create({ data: { projectId, skillId, minLevel } });
  });
  return getProject(projectId);
}

export async function changeRequiredSkillLevel(projectId, skillId, minLevel) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertNotCompleted(project);
    const existing = await tx.requiredSkill.findUnique({
      where: { projectId_skillId: { projectId, skillId } },
    });
    if (!existing) {
      throw new AppError(404, 'REQUIRED_SKILL_NOT_FOUND', 'The project does not require this skill');
    }
    await tx.requiredSkill.update({
      where: { projectId_skillId: { projectId, skillId } },
      data: { minLevel },
    });
  });
  return getProject(projectId);
}

export async function removeRequiredSkill(projectId, skillId) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertNotCompleted(project);
    const existing = await tx.requiredSkill.findUnique({
      where: { projectId_skillId: { projectId, skillId } },
    });
    if (!existing) {
      throw new AppError(404, 'REQUIRED_SKILL_NOT_FOUND', 'The project does not require this skill');
    }
    await tx.requiredSkill.delete({ where: { projectId_skillId: { projectId, skillId } } });
  });
  return getProject(projectId);
}

// ---------------------------------------------------------------- delete

// FR-PR-12, BR-13: only while the team is just its lead and there are no join requests.
export async function deleteProject(actor, projectId) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    const [teamSize, requestCount] = await Promise.all([
      tx.teamMembership.count({ where: { projectId, leftAt: null } }),
      tx.joinRequest.count({ where: { projectId } }),
    ]);
    if (teamSize > 1 || requestCount > 0) {
      throw new AppError(
        409,
        'PROJECT_IN_USE',
        'A project with other team members or join requests cannot be deleted; set it to Paused or Completed instead',
      );
    }
    await recordAudit(tx, {
      actor,
      action: AuditAction.PROJECT_DELETED,
      targetType: 'PROJECT',
      targetId: projectId,
      targetLabel: project.title,
      projectId,
      note: 'Project deleted by an administrator.',
    });
    await tx.project.delete({ where: { id: projectId } });
  });
}