import { AuditAction } from '../../generated/prisma/index.js';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { recordAudit } from '../audit/audit.service.js';

export function normalizeSkillName(name) {
  return name.trim().replace(/\s+/g, ' ');
}

export function skillNameKey(name) {
  return normalizeSkillName(name).toLowerCase();
}

export async function listSkills({ search, category, includeInactive, page, pageSize }) {
  const where = {
    ...(includeInactive ? {} : { isActive: true }),
    ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    ...(category ? { category: { equals: category, mode: 'insensitive' } } : {}),
  };
  const skip = (page - 1) * pageSize;
  const [total, skills] = await prisma.$transaction([
    prisma.skill.count({ where }),
    prisma.skill.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      skip,
      take: pageSize,
    }),
  ]);
  return { skills, page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}

export async function getSkill(skillId) {
  const skill = await prisma.skill.findUnique({ where: { id: skillId } });
  if (!skill) throw new AppError(404, 'SKILL_NOT_FOUND', 'Skill was not found');
  return skill;
}

export async function createSkill(actor, { name, category }) {
  const normalizedName = normalizeSkillName(name);
  const nameKey = skillNameKey(normalizedName);
  try {
    return await prisma.$transaction(async (tx) => {
      const skill = await tx.skill.create({
        data: { name: normalizedName, nameKey, category: category.trim() },
      });
      await recordAudit(tx, {
        actor,
        action: AuditAction.SKILL_CREATED,
        targetType: 'SKILL',
        targetId: skill.id,
        targetLabel: skill.name,
      });
      return skill;
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'SKILL_NAME_EXISTS', 'A skill with this name already exists');
    }
    throw error;
  }
}

export async function renameSkill(actor, skillId, name) {
  const skill = await getSkill(skillId);
  const normalizedName = normalizeSkillName(name);
  const nameKey = skillNameKey(normalizedName);
  try {
    return await prisma.$transaction(async (tx) => {
      const updated = await tx.skill.update({
        where: { id: skillId },
        data: { name: normalizedName, nameKey },
      });
      await recordAudit(tx, {
        actor,
        action: AuditAction.SKILL_RENAMED,
        targetType: 'SKILL',
        targetId: skillId,
        targetLabel: updated.name,
        note: `Renamed from ${skill.name}`,
      });
      return updated;
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'SKILL_NAME_EXISTS', 'A skill with this name already exists');
    }
    throw error;
  }
}

export async function setSkillActive(actor, skillId, isActive) {
  const skill = await getSkill(skillId);
  if (skill.isActive === isActive) return skill;
  return prisma.$transaction(async (tx) => {
    const updated = await tx.skill.update({ where: { id: skillId }, data: { isActive } });
    await recordAudit(tx, {
      actor,
      action: isActive ? AuditAction.SKILL_REACTIVATED : AuditAction.SKILL_DEACTIVATED,
      targetType: 'SKILL',
      targetId: skillId,
      targetLabel: skill.name,
    });
    return updated;
  });
}

export async function deleteSkill(actor, skillId) {
  const skill = await getSkill(skillId);
  const [memberUseCount, projectUseCount] = await prisma.$transaction([
    prisma.memberSkill.count({ where: { skillId } }),
    prisma.requiredSkill.count({ where: { skillId } }),
  ]);
  if (memberUseCount > 0 || projectUseCount > 0) {
    throw new AppError(409, 'SKILL_IN_USE', 'A skill in use cannot be deleted; deactivate it instead');
  }
  await prisma.$transaction(async (tx) => {
    await tx.skill.delete({ where: { id: skillId } });
    await recordAudit(tx, {
      actor,
      action: AuditAction.SKILL_DELETED,
      targetType: 'SKILL',
      targetId: skillId,
      targetLabel: skill.name,
    });
  });
}