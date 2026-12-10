import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as skillsController from './skills.controller.js';

const router = Router();
const positiveId = z.string().regex(/^[1-9]\d*$/);
const skillParams = z.object({ skillId: positiveId }).strict();

router.use(authenticate);
router.get('/', validate(z.object({
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  includeInactive: z.enum(['true', 'false']).optional().transform((value) => value === 'true'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
}).strict(), 'query'), skillsController.listSkills);
router.get('/:skillId', validate(skillParams, 'params'), skillsController.getSkill);
router.post('/',
  authorize('ADMIN'),
  validate(z.object({
    name: z.string().trim().min(1).max(100),
    category: z.string().trim().min(1).max(100),
  }).strict()),
  skillsController.createSkill,
);
router.patch('/:skillId',
  authorize('ADMIN'),
  validate(skillParams, 'params'),
  validate(z.object({ name: z.string().trim().min(1).max(100) }).strict()),
  skillsController.renameSkill,
);
router.post('/:skillId/deactivate',
  authorize('ADMIN'),
  validate(skillParams, 'params'),
  skillsController.deactivateSkill,
);
router.post('/:skillId/reactivate',
  authorize('ADMIN'),
  validate(skillParams, 'params'),
  skillsController.reactivateSkill,
);
router.delete('/:skillId',
  authorize('ADMIN'),
  validate(skillParams, 'params'),
  skillsController.deleteSkill,
);

export default router;