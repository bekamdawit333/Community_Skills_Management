import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

export async function endorseSkill(endorserId, { receiverId, skillId }) {
  if (endorserId === receiverId) {
    throw new AppError(400, 'SELF_ENDORSEMENT', 'A member cannot endorse their own skill');
  }
  const memberSkill = await prisma.memberSkill.findUnique({
    where: { memberId_skillId: { memberId: receiverId, skillId } },
  });
  if (!memberSkill) {
    throw new AppError(404, 'MEMBER_SKILL_NOT_FOUND', 'The receiver does not have this skill');
  }
  try {
    return await prisma.endorsement.create({
      data: { endorserId, receiverId, skillId },
      include: {
        endorser: { select: { id: true, fullName: true } },
        memberSkill: { include: { skill: { select: { id: true, name: true } } } },
      },
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'ENDORSEMENT_EXISTS', 'This skill has already been endorsed');
    }
    throw error;
  }
}

export async function withdrawEndorsement(endorserId, receiverId, skillId) {
  const endorsement = await prisma.endorsement.findUnique({
    where: {
      endorserId_receiverId_skillId: { endorserId, receiverId, skillId },
    },
  });
  if (!endorsement) {
    throw new AppError(404, 'ENDORSEMENT_NOT_FOUND', 'Endorsement was not found');
  }
  await prisma.endorsement.delete({
    where: {
      endorserId_receiverId_skillId: { endorserId, receiverId, skillId },
    },
  });
}

export async function listEndorsements(receiverId, skillId) {
  const memberSkill = await prisma.memberSkill.findUnique({
    where: { memberId_skillId: { memberId: receiverId, skillId } },
  });
  if (!memberSkill) {
    throw new AppError(404, 'MEMBER_SKILL_NOT_FOUND', 'Skill is not on this member profile');
  }
  const endorsements = await prisma.endorsement.findMany({
    where: { receiverId, skillId },
    include: { endorser: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return {
    skillId,
    receiverId,
    total: endorsements.length,
    endorsements: endorsements.map(({ id, createdAt, endorser }) => ({
      id,
      createdAt,
      endorser,
    })),
  };
}