import { Router } from 'express';
import { z } from 'zod';
import { AuditAction } from '../../generated/prisma/index.js';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as auditController from './audit.controller.js';

const router = Router();

const auditQuery = z.object({
  actorId: z.coerce.number().int().positive().optional(),
  action: z.nativeEnum(AuditAction).optional(),
  targetType: z.string().trim().min(1).max(50).transform((value) => value.toUpperCase()).optional(),
  targetId: z.coerce.number().int().positive().optional(),
  projectId: z.coerce.number().int().positive().optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
}).strict().superRefine((query, context) => {
  if (query.from && query.to && new Date(query.from) > new Date(query.to)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['from'],
      message: 'Start date must be earlier than or equal to end date',
    });
  }
});

router.get('/', authenticate, validate(auditQuery, 'query'), auditController.listAuditEntries);

export default router;