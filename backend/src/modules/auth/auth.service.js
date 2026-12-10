import bcrypt from 'bcryptjs';
import { AuditAction } from '../../generated/prisma/index.js';
import { AppError } from '../../lib/errors.js';
import { normalizeEmail, collapseSpaces } from '../../lib/text.js';
import { generateToken, hashToken } from '../../lib/tokens.js';
import { prisma } from '../../lib/prisma.js';
import { recordAudit } from '../audit/audit.service.js';

function positiveIntegerEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

const SESSION_TTL_MINUTES = positiveIntegerEnv('SESSION_TTL_MINUTES', 60);
const SESSION_RENEW_MAX_DAYS = positiveIntegerEnv('SESSION_RENEW_MAX_DAYS', 7);
const LOCKOUT_THRESHOLD = positiveIntegerEnv('LOCKOUT_THRESHOLD', 5);
const LOCKOUT_MINUTES = positiveIntegerEnv('LOCKOUT_MINUTES', 15);
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('invalid-account-password', 12);

function publicMember(member) {
  const {
    id,
    fullName,
    email,
    systemRole,
    biography,
    department,
    yearOfStudy,
    isActive,
    createdAt,
  } = member;

  return {
    id,
    fullName,
    email,
    systemRole,
    biography,
    department,
    yearOfStudy,
    isActive,
    createdAt,
  };
}

function unauthorized() {
  return new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
}

function lockoutError() {
  return new AppError(423, 'ACCOUNT_LOCKED', 'Sign-in is temporarily unavailable');
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60_000);
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60_000);
}

function bearerToken(header) {
  const match = /^Bearer\s+(\S+)$/i.exec(header ?? '');
  if (!match) {
    throw new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required');
  }
  return match[1];
}

export async function register({ fullName, email, password }) {
  const normalizedName = collapseSpaces(fullName);
  const normalizedEmail = normalizeEmail(email);
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const member = await prisma.member.create({
      data: {
        fullName: normalizedName,
        email: normalizedEmail,
        passwordHash,
      },
    });
    return publicMember(member);
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'EMAIL_ALREADY_REGISTERED', 'An account with this email already exists', 'email');
    }
    throw error;
  }
}

async function recordFailedLogin(memberId) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id"
      FROM "members"
      WHERE "id" = ${memberId}
      FOR UPDATE
    `;
    const member = await tx.member.findUnique({ where: { id: memberId } });
    if (!member || !member.isActive) {
      return false;
    }

    const now = new Date();
    if (member.lockedUntil && member.lockedUntil > now) {
      return true;
    }

    const startingCount = member.lockedUntil && member.lockedUntil <= now
      ? 0
      : member.failedLoginCount;
    const updated = await tx.member.update({
      where: { id: memberId },
      data: {
        failedLoginCount: startingCount + 1,
        lockedUntil: null,
      },
    });

    if (updated.failedLoginCount < LOCKOUT_THRESHOLD) {
      return false;
    }

    const lockedUntil = addMinutes(now, LOCKOUT_MINUTES);
    await tx.member.update({
      where: { id: memberId },
      data: { lockedUntil },
    });

    if (updated.failedLoginCount === LOCKOUT_THRESHOLD) {
      await recordAudit(tx, {
        actor: member,
        action: AuditAction.ACCOUNT_LOCKED,
        targetType: 'MEMBER',
        targetId: member.id,
        targetLabel: `${member.fullName} <${member.email}>`,
        note: `Account locked after ${LOCKOUT_THRESHOLD} consecutive failed sign-in attempts.`,
      });
    }

    return true;
  });
}

export async function signIn({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const candidate = await prisma.member.findUnique({ where: { email: normalizedEmail } });
  const passwordMatches = await bcrypt.compare(password, candidate?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!candidate || !candidate.isActive || !passwordMatches) {
    const locked = candidate?.isActive ? await recordFailedLogin(candidate.id) : false;
    if (locked) {
      throw lockoutError();
    }
    throw unauthorized();
  }

  const now = new Date();
  if (candidate.lockedUntil && candidate.lockedUntil > now) {
    throw lockoutError();
  }

  const token = generateToken();
  const result = await prisma.$transaction(async (tx) => {
    const member = await tx.member.findUnique({ where: { id: candidate.id } });
    if (!member || !member.isActive) {
      throw unauthorized();
    }
    if (member.lockedUntil && member.lockedUntil > now) {
      throw lockoutError();
    }

    const passwordStillMatches = await bcrypt.compare(password, member.passwordHash);
    if (!passwordStillMatches) {
      throw unauthorized();
    }

    const expiresAt = addMinutes(now, SESSION_TTL_MINUTES);
    const renewableUntil = addDays(now, SESSION_RENEW_MAX_DAYS);
    await tx.member.update({
      where: { id: member.id },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
    const session = await tx.session.create({
      data: {
        memberId: member.id,
        tokenHash: hashToken(token),
        lastSeenAt: now,
        expiresAt,
        renewableUntil,
      },
    });

    return { member, session };
  });

  return {
    accessToken: token,
    tokenType: 'Bearer',
    expiresAt: result.session.expiresAt,
    renewableUntil: result.session.renewableUntil,
    member: publicMember(result.member),
  };
}

export async function authenticateSession(header) {
  const token = bearerToken(header);
  const tokenHash = hashToken(token);
  const now = new Date();
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { member: true },
  });

  if (!session || session.endedAt || session.expiresAt <= now || !session.member.isActive) {
    throw new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required');
  }

  const expiresAt = addMinutes(now, SESSION_TTL_MINUTES);
  const updated = await prisma.session.updateMany({
    where: {
      id: session.id,
      tokenHash,
      endedAt: null,
      expiresAt: { gt: now },
    },
    data: { lastSeenAt: now, expiresAt },
  });
  if (updated.count !== 1) {
    throw new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required');
  }

  return {
    member: publicMember(session.member),
    session: {
      id: session.id,
      expiresAt,
      renewableUntil: session.renewableUntil,
    },
  };
}

export async function signOut(sessionId) {
  await prisma.session.updateMany({
    where: { id: sessionId, endedAt: null },
    data: { endedAt: new Date() },
  });
}

export async function renewSession(header) {
  const token = bearerToken(header);
  const tokenHash = hashToken(token);
  const now = new Date();
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { member: true },
  });

  if (
    !session ||
    session.endedAt ||
    session.renewableUntil <= now ||
    !session.member.isActive
  ) {
    throw new AppError(401, 'SESSION_NOT_RENEWABLE', 'This session can no longer be renewed');
  }

  const newToken = generateToken();
  const expiresAt = addMinutes(now, SESSION_TTL_MINUTES);
  const updated = await prisma.session.updateMany({
    where: {
      id: session.id,
      tokenHash,
      endedAt: null,
      renewableUntil: { gt: now },
    },
    data: {
      tokenHash: hashToken(newToken),
      lastSeenAt: now,
      expiresAt,
    },
  });
  if (updated.count !== 1) {
    throw new AppError(401, 'SESSION_NOT_RENEWABLE', 'This session can no longer be renewed');
  }

  return {
    accessToken: newToken,
    tokenType: 'Bearer',
    expiresAt,
    renewableUntil: session.renewableUntil,
    member: publicMember(session.member),
  };
}

export async function changePassword(memberId, sessionId, { currentPassword, newPassword }) {
  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member || !member.isActive || !(await bcrypt.compare(currentPassword, member.passwordHash))) {
    throw new AppError(400, 'CURRENT_PASSWORD_INCORRECT', 'Current password is incorrect', 'currentPassword');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.$transaction(async (tx) => {
    const current = await tx.member.findUnique({ where: { id: memberId } });
    if (!current || !current.isActive || current.passwordHash !== member.passwordHash) {
      throw new AppError(409, 'PASSWORD_CHANGED', 'The account changed; sign in and try again');
    }

    await tx.member.update({
      where: { id: memberId },
      data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
    });
    await tx.session.updateMany({
      where: { memberId, id: { not: sessionId }, endedAt: null },
      data: { endedAt: new Date() },
    });
  });
}

async function lockActiveAdministrators(tx) {
  await tx.$queryRaw`
    SELECT "id"
    FROM "members"
    WHERE "system_role" = 'ADMIN' AND "is_active" = TRUE
    ORDER BY "id"
    FOR UPDATE
  `;
}

function memberAuditTarget(member) {
  return {
    targetType: 'MEMBER',
    targetId: member.id,
    targetLabel: `${member.fullName} <${member.email}>`,
  };
}

export async function changeMemberRole(actor, memberId, systemRole) {
  return prisma.$transaction(async (tx) => {
    await lockActiveAdministrators(tx);
    const member = await tx.member.findUnique({ where: { id: memberId } });
    if (!member) {
      throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member was not found');
    }
    if (member.systemRole === systemRole) {
      throw new AppError(409, 'ROLE_UNCHANGED', 'The member already has this system role');
    }

    if (member.isActive && member.systemRole === 'ADMIN' && systemRole !== 'ADMIN') {
      const activeAdmins = await tx.member.count({
        where: { isActive: true, systemRole: 'ADMIN' },
      });
      if (activeAdmins <= 1) {
        throw new AppError(409, 'LAST_ACTIVE_ADMIN', 'The last active administrator cannot be demoted');
      }
    }

    const updated = await tx.member.update({
      where: { id: memberId },
      data: { systemRole },
    });
    await recordAudit(tx, {
      actor,
      action: AuditAction.MEMBER_ROLE_CHANGED,
      ...memberAuditTarget(member),
      note: `System role changed from ${member.systemRole} to ${systemRole}.`,
    });
    return publicMember(updated);
  });
}

export async function setMemberStatus(actor, memberId, isActive) {
  return prisma.$transaction(async (tx) => {
    await lockActiveAdministrators(tx);
    const member = await tx.member.findUnique({ where: { id: memberId } });
    if (!member) {
      throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member was not found');
    }
    if (member.isActive === isActive) {
      throw new AppError(409, 'ACCOUNT_STATUS_UNCHANGED', 'The account already has this status');
    }

    if (!isActive && member.systemRole === 'ADMIN') {
      const activeAdmins = await tx.member.count({
        where: { isActive: true, systemRole: 'ADMIN' },
      });
      if (activeAdmins <= 1) {
        throw new AppError(409, 'LAST_ACTIVE_ADMIN', 'The last active administrator cannot be deactivated');
      }
    }

    const updated = await tx.member.update({
      where: { id: memberId },
      data: { isActive },
    });
    if (!isActive) {
      await tx.session.updateMany({
        where: { memberId, endedAt: null },
        data: { endedAt: new Date() },
      });
    }

    await recordAudit(tx, {
      actor,
      action: isActive ? AuditAction.MEMBER_REACTIVATED : AuditAction.MEMBER_DEACTIVATED,
      ...memberAuditTarget(member),
      note: isActive ? 'Account reactivated.' : 'Account deactivated.',
    });
    return publicMember(updated);
  });
}