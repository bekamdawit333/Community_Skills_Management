import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ');
}
export function levelsAtOrAbove(minimumLevel = 'BEGINNER') {
  const levels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
  const index = levels.indexOf(minimumLevel);

  if (index === -1) {
    return [];
  }

  return levels.slice(index);
}
export async function getMemberProfile(memberId) {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: {
      skills: {
        include: { skill: true, endorsements: { select: { id: true } } },
        orderBy: { skill: { name: 'asc' } },
      },
    },
  });
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member was not found');
  return {
    id: member.id,
    fullName: member.fullName,
    email: member.email,
    systemRole: member.systemRole,
    biography: member.biography,
    department: member.department,
    yearOfStudy: member.yearOfStudy,
    isActive: member.isActive,
    createdAt: member.createdAt,
    skills: member.skills.map(({ skill, level, endorsements }) => ({
      skillId: skill.id,
      name: skill.name,
      category: skill.category,
      level,
      isActive: skill.isActive,
      endorsementCount: endorsements.length,
    })),
  };
}

export async function updateOwnProfile(actor, memberId, updates) {
  if (actor.systemRole !== 'ADMIN' && actor.id !== memberId) {
    throw new AppError(403, 'FORBIDDEN', 'You may only edit your own profile');
  }
  const member = await prisma.member.findUnique({ where: { id: memberId }, select: { id: true } });
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member was not found');
  const data = {
    ...(updates.fullName !== undefined ? { fullName: normalizeName(updates.fullName) } : {}),
    ...(updates.biography !== undefined ? { biography: updates.biography } : {}),
    ...(updates.department !== undefined ? { department: updates.department } : {}),
    ...(updates.yearOfStudy !== undefined ? { yearOfStudy: updates.yearOfStudy } : {}),
  };
  await prisma.member.update({ where: { id: memberId }, data });
  return getMemberProfile(memberId);
}

export async function listMembers({ skillId, minimumLevel, search, sort, page, pageSize }) {
  const where = {
    isActive: true,
    ...(search ? { fullName: { contains: search, mode: 'insensitive' } } : {}),
  };
 if (skillId) {
  where.skills = {
    some: {
      skillId,
      level: {
        in: levelsAtOrAbove(minimumLevel),
      },
    },
  };
}
  const orderBy = sort === 'joined'
    ? [{ createdAt: 'desc' }, { id: 'desc' }]
    : [{ fullName: 'asc' }, { id: 'asc' }];
  const skip = (page - 1) * pageSize;
  const [total, members] = await prisma.$transaction([
    prisma.member.count({ where }),
    prisma.member.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: { skills: { include: { skill: true } } },
    }),
  ]);
  return {
    members: members.map((member) => ({
      id: member.id,
      fullName: member.fullName,
      department: member.department,
      yearOfStudy: member.yearOfStudy,
      isActive: member.isActive,
      createdAt: member.createdAt,
      skills: member.skills.map(({ skill, level }) => ({
        skillId: skill.id,
        name: skill.name,
        level,
      })),
    })),
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function addMemberSkill(memberId, { skillId, level }) {
  const skill = await prisma.skill.findUnique({ where: { id: skillId } });
  if (!skill) throw new AppError(404, 'SKILL_NOT_FOUND', 'Skill was not found');
  if (!skill.isActive) throw new AppError(409, 'SKILL_INACTIVE', 'Deactivated skills cannot be added to profiles');
  try {
    await prisma.memberSkill.create({ data: { memberId, skillId, level } });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'MEMBER_SKILL_EXISTS', 'This skill is already on the member profile');
    }
    throw error;
  }
  return getMemberProfile(memberId);
}

export async function changeMemberSkill(memberId, skillId, level) {
  const memberSkill = await prisma.memberSkill.findUnique({
    where: { memberId_skillId: { memberId, skillId } },
  });
  if (!memberSkill) throw new AppError(404, 'MEMBER_SKILL_NOT_FOUND', 'Skill is not on this member profile');
  await prisma.memberSkill.update({ where: { memberId_skillId: { memberId, skillId } }, data: { level } });
  return getMemberProfile(memberId);
}

export async function removeMemberSkill(memberId, skillId) {
  const memberSkill = await prisma.memberSkill.findUnique({
    where: { memberId_skillId: { memberId, skillId } },
  });
  if (!memberSkill) throw new AppError(404, 'MEMBER_SKILL_NOT_FOUND', 'Skill is not on this member profile');
  await prisma.memberSkill.delete({ where: { memberId_skillId: { memberId, skillId } } });
  return getMemberProfile(memberId);
}