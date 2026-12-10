import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireSelfOrAdmin } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as membersController from './members.controller.js';

const router = Router();
const positiveId = z.string().regex(/^[1-9]\d*$/);
const memberParams = z.object({ memberId: positiveId }).strict();
const skillParams = z.object({ memberId: positiveId, skillId: positiveId }).strict();
const levelSchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);

router.use(authenticate);
const memberListQuerySchema = z.object({
  skillId: z.coerce.number().int().positive().optional(),
  minimumLevel: levelSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
  sort: z.enum(['name', 'joined']).default('name'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
}).strict().superRefine((query, ctx) => {
  if (query.minimumLevel && !query.skillId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['skillId'],
      message: 'A skillId is required when filtering by minimum proficiency level',
    });
  }
});

router.get(
  '/',
  validate(memberListQuerySchema, 'query'),
  membersController.listMembers,
);
router.get('/:memberId', validate(memberParams, 'params'), membersController.getMember);
router.patch('/:memberId',
  validate(memberParams, 'params'),
  requireSelfOrAdmin(),
  validate(z.object({
    fullName: z.string().trim().min(1).max(100).optional(),
    biography: z.string().trim().max(500).nullable().optional(),
    department: z.string().trim().max(100).nullable().optional(),
    yearOfStudy: z.coerce.number().int().min(1).max(10).nullable().optional(),
  }).strict()),
  membersController.updateProfile,
);
router.post('/:memberId/skills',
  validate(memberParams, 'params'),
  requireSelfOrAdmin(),
  validate(z.object({ skillId: z.number().int().positive(), level: levelSchema }).strict()),
  membersController.addSkill,
);
router.patch('/:memberId/skills/:skillId',
  validate(skillParams, 'params'),
  requireSelfOrAdmin(),
  validate(z.object({ level: levelSchema }).strict()),
  membersController.changeSkill,
);
router.delete('/:memberId/skills/:skillId',
  validate(skillParams, 'params'),
  requireSelfOrAdmin(),
  membersController.removeSkill,
);

export default router;