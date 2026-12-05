import { AppError } from '../lib/errors.js';

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.member) {
      return next(new AppError(401, 'UNAUTHENTICATED', 'A valid session token is required'));
    }
    if (!roles.includes(req.member.systemRole)) {
      return next(new AppError(403, 'FORBIDDEN', 'Your role does not permit this operation'));
    }
    return next();
  };
}