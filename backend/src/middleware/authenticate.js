import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import * as authService from '../modules/auth/auth.service.js';

export async function authenticate(req, _res, next) {
  try {
    const authenticated = await authService.authenticateSession(req.get('authorization'));
    req.member = authenticated.member;
    req.session = authenticated.session;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireSelfOrAdmin(memberIdParam = 'memberId') {
  return (req, _res, next) => {
    if (!req.member) {
      return next(new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required'));
    }
    if (
      req.member.systemRole !== 'ADMIN' &&
      Number(req.params[memberIdParam]) !== req.member.id
    ) {
      return next(new AppError(403, 'FORBIDDEN', 'You may only access your own account'));
    }
    return next();
  };
}

export function authorizeProjectLead(projectIdParam = 'projectId') {
  return async (req, _res, next) => {
    try {
      if (!req.member) {
        throw new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required');
      }
      if (req.member.systemRole === 'ADMIN') {
        return next();
      }

      const projectId = Number(req.params[projectIdParam]);
      if (!Number.isSafeInteger(projectId) || projectId <= 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Project ID must be a positive integer', projectIdParam);
      }

      const membership = await prisma.teamMembership.findFirst({
        where: {
          projectId,
          memberId: req.member.id,
          projectRole: 'LEAD',
          leftAt: null,
        },
        select: { id: true },
      });
      if (!membership) {
        throw new AppError(403, 'FORBIDDEN', 'Only the project lead or an administrator may perform this operation');
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}