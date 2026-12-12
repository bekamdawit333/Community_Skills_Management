import { AuditAction, ProjectRole, ProjectStatus } from '../../generated/prisma/index.js';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { recordAudit } from '../audit/audit.service.js';
import { lockProject, openPlaces } from '../projects/projects.service.js';

function assertTeamEditable(project) {
  if (project.status === ProjectStatus.COMPLETED) {
    throw new AppError(409, 'PROJECT_COMPLETED', 'The team of a completed project can no longer be changed');
  }
}

async function findActiveMembership(db, projectId, memberId) {
  return db.teamMembership.findFirst({
    where: { projectId, memberId, leftAt: null },
    include: { member: { select: { id: true, fullName: true, email: true } } },
  });
}

// ---------------------------------------------------------------- read

export async function getTeam(projectId, db = prisma) {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      title: true,
      status: true,
      maxTeamSize: true,
      team: {
        where: { leftAt: null },
        include: { member: { select: { id: true, fullName: true, isActive: true } } },
        orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }],
      },
    },
  });
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project was not found');
  return {
    projectId: project.id,
    status: project.status,
    maxTeamSize: project.maxTeamSize,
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
  };
}

// ---------------------------------------------------------------- add (used by join-request approval)

/**
 * Adds a member to a team. Member 4 calls this inside the same transaction that marks a
 * join request Approved (FR-JR-05), so team placement and approval succeed or fail together.
 * Enforces BR-03 (size), BR-04 (one place per member), BR-09 (active members only) and
 * records TEAM_MEMBER_ADDED. It must be called with a transaction client.
 */
export async function addTeamMember(tx, actor, projectId, memberId) {
  const project = await lockProject(tx, projectId);
  assertTeamEditable(project);

  const member = await tx.member.findUnique({
    where: { id: memberId },
    select: { id: true, fullName: true, email: true, isActive: true },
  });
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member was not found');
  if (!member.isActive) {
    throw new AppError(409, 'MEMBER_INACTIVE', 'A deactivated member cannot be added to a team');
  }
  if (await findActiveMembership(tx, projectId, memberId)) {
    throw new AppError(409, 'ALREADY_ON_TEAM', 'This member is already on the team');
  }
  const teamSize = await tx.teamMembership.count({ where: { projectId, leftAt: null } });
  if (teamSize >= project.maxTeamSize) {
    throw new AppError(409, 'TEAM_FULL', 'The team has reached its maximum size');
  }

  const membership = await tx.teamMembership.create({
    data: { projectId, memberId, projectRole: ProjectRole.MEMBER },
  });
  await recordAudit(tx, {
    actor,
    action: AuditAction.TEAM_MEMBER_ADDED,
    targetType: 'PROJECT',
    targetId: projectId,
    targetLabel: project.title,
    projectId,
    note: `${member.fullName} <${member.email}> joined the team.`,
  });
  return membership;
}

// ---------------------------------------------------------------- role title

// FR-PR-05
export async function setRoleTitle(projectId, memberId, roleTitle) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertTeamEditable(project);
    const membership = await findActiveMembership(tx, projectId, memberId);
    if (!membership) {
      throw new AppError(404, 'TEAM_MEMBERSHIP_NOT_FOUND', 'This member is not on the team');
    }
    await tx.teamMembership.update({
      where: { id: membership.id },
      data: { roleTitle: roleTitle ? roleTitle : null },
    });
  });
  return getTeam(projectId);
}

// ---------------------------------------------------------------- remove / leave

// FR-PR-06, BR-12
export async function removeMember(actor, projectId, memberId, reason) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertTeamEditable(project);
    const membership = await findActiveMembership(tx, projectId, memberId);
    if (!membership) {
      throw new AppError(404, 'TEAM_MEMBERSHIP_NOT_FOUND', 'This member is not on the team');
    }
    if (membership.projectRole === ProjectRole.LEAD) {
      throw new AppError(
        409,
        'LEAD_CANNOT_BE_REMOVED',
        'The project lead cannot be removed; hand over leadership first',
      );
    }
    await tx.teamMembership.update({
      where: { id: membership.id },
      data: { leftAt: new Date(), leaveReason: reason },
    });
    await recordAudit(tx, {
      actor,
      action: AuditAction.TEAM_MEMBER_REMOVED,
      targetType: 'PROJECT',
      targetId: projectId,
      targetLabel: project.title,
      projectId,
      note: `${membership.member.fullName} <${membership.member.email}> was removed. Reason: ${reason}`,
    });
  });
  return getTeam(projectId);
}

// FR-PR-07, BR-12
export async function leaveProject(actor, projectId, reason) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    assertTeamEditable(project);
    const membership = await findActiveMembership(tx, projectId, actor.id);
    if (!membership) {
      throw new AppError(404, 'TEAM_MEMBERSHIP_NOT_FOUND', 'You are not on this project team');
    }
    if (membership.projectRole === ProjectRole.LEAD) {
      throw new AppError(
        409,
        'LEAD_CANNOT_LEAVE',
        'The project lead cannot leave; hand over leadership first',
      );
    }
    await tx.teamMembership.update({
      where: { id: membership.id },
      data: { leftAt: new Date(), leaveReason: reason || null },
    });
    await recordAudit(tx, {
      actor,
      action: AuditAction.TEAM_MEMBER_LEFT,
      targetType: 'PROJECT',
      targetId: projectId,
      targetLabel: project.title,
      projectId,
      note: reason || null,
    });
  });
}

// ---------------------------------------------------------------- hand over leadership

// FR-PR-08, BR-04. Allowed on a Completed project too, because an administrator may have to
// hand leadership over before deleting a member (BR-16).
export async function handOverLeadership(actor, projectId, newLeadId) {
  await prisma.$transaction(async (tx) => {
    const project = await lockProject(tx, projectId);
    const currentLead = await tx.teamMembership.findFirst({
      where: { projectId, projectRole: ProjectRole.LEAD, leftAt: null },
      include: { member: { select: { fullName: true, email: true } } },
    });
    const newLead = await findActiveMembership(tx, projectId, newLeadId);
    if (!newLead) {
      throw new AppError(404, 'TEAM_MEMBERSHIP_NOT_FOUND', 'The new lead must be a current team member', 'newLeadId');
    }
    if (currentLead && currentLead.id === newLead.id) {
      throw new AppError(409, 'ALREADY_LEAD', 'This member already leads the project', 'newLeadId');
    }
    const newLeadMember = await tx.member.findUnique({
      where: { id: newLeadId },
      select: { isActive: true },
    });
    if (!newLeadMember?.isActive) {
      throw new AppError(409, 'MEMBER_INACTIVE', 'A deactivated member cannot become the lead', 'newLeadId');
    }

    // Demote first: the database allows only one active lead per project at any moment.
    if (currentLead) {
      await tx.teamMembership.update({
        where: { id: currentLead.id },
        data: { projectRole: ProjectRole.MEMBER },
      });
    }
    await tx.teamMembership.update({
      where: { id: newLead.id },
      data: { projectRole: ProjectRole.LEAD },
    });
    await recordAudit(tx, {
      actor,
      action: AuditAction.LEADERSHIP_HANDED_OVER,
      targetType: 'PROJECT',
      targetId: projectId,
      targetLabel: project.title,
      projectId,
      note: `Leadership passed from ${currentLead?.member.fullName ?? 'nobody'} to ${newLead.member.fullName}.`,
    });
  });
  return getTeam(projectId);
}