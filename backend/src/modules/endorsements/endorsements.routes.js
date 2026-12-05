import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as endorsementsController from './endorsements.controller.js';

const router = Router();
const memberSkillParams = z.object({
  memberId: z.string().regex(/^[1-9]\d*$/),
  skillId: z.string().regex(/^[1-9]\d*$/),
}).strict();

router.use(authenticate);
router.post('/', validate(z.object({
  receiverId: z.number().int().positive(),
  skillId: z.number().int().positive(),
}).strict()), endorsementsController.endorse);
router.delete('/:memberId/skills/:skillId',
  validate(memberSkillParams, 'params'),
  endorsementsController.withdraw,
);
router.get('/:memberId/skills/:skillId',
  validate(memberSkillParams, 'params'),
  endorsementsController.list,
);

export default router;