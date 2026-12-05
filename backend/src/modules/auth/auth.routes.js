import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import * as authController from './auth.controller.js';

const router = Router();

const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/[0-9]/, 'Password must include a number')
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72,
    'Password must not exceed 72 bytes when encoded as UTF-8',
  );
const memberIdParams = z.object({
  memberId: z.string().regex(/^[1-9]\d*$/, 'Member ID must be a positive integer'),
}).strict();

router.post(
  '/register',
  validate(z.object({
    fullName: z.string().trim().min(1).max(100),
    email: emailSchema,
    password: passwordSchema,
  }).strict()),
  authController.register,
);

router.post(
  '/login',
  validate(z.object({ email: emailSchema, password: z.string().min(1) }).strict()),
  authController.signIn,
);

router.post('/renew', authController.renewSession);

router.post('/logout', authenticate, authController.signOut);

router.get('/me', authenticate, authController.getCurrentMember);

router.post(
  '/change-password',
  authenticate,
  validate(z.object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
  }).strict()),
  authController.changePassword,
);

router.patch(
  '/members/:memberId/role',
  authenticate,
  authorize('ADMIN'),
  validate(memberIdParams, 'params'),
  validate(z.object({ systemRole: z.enum(['MEMBER', 'ADMIN']) }).strict()),
  authController.changeMemberRole,
);

router.patch(
  '/members/:memberId/status',
  authenticate,
  authorize('ADMIN'),
  validate(memberIdParams, 'params'),
  validate(z.object({ isActive: z.boolean() }).strict()),
  authController.setMemberStatus,
);

export default router;