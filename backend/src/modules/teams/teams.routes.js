import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorizeProjectLead } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as teamsController from './teams.controller.js';

const ROLE_TITLE_MAX = 40; // FR-PR-05

// ======================= VALIDATION SCHEMAS =======================
const positiveId = z.string().regex(/^[1-9]\d*$/, 'ID must be a positive integer');

const teamParams = z.object({ projectId: positiveId }).strict();
const teamMemberParams = z.object({ projectId: positiveId, memberId: positiveId }).strict();

// FR-PR-05: up to 40 characters. An empty title clears it.
const roleTitleBody = z.object({
  roleTitle: z.string().trim()
    .max(ROLE_TITLE_MAX, `Role title must not exceed ${ROLE_TITLE_MAX} characters`)
    .nullable(),
}).strict();

// FR-PR-06: a reason is required when removing a member.
const removeMemberBody = z.object({
  reason: z.string().trim().min(1, 'A reason is required').max(500, 'Reason must not exceed 500 characters'),
}).strict();

// FR-PR-07: leaving needs no reason, but one may be given.
const leaveBody = z.object({
  reason: z.string().trim().max(500, 'Reason must not exceed 500 characters').optional(),
}).strict().optional(); // Express 5 leaves req.body undefined when no body is sent

// FR-PR-08
const handoverBody = z.object({
  newLeadId: z.number({ invalid_type_error: 'New lead ID must be a number' }).int().positive(),
}).strict();

// ======================= ROUTES =======================
const router = Router();

router.use(authenticate);

router.get('/:projectId', validate(teamParams, 'params'), teamsController.getTeam);

// Any team member (not the lead) may leave
router.post('/:projectId/leave',
  validate(teamParams, 'params'),
  validate(leaveBody),
  teamsController.leave,
);

// Lead or administrator (BR-10)
router.patch('/:projectId/members/:memberId',
  validate(teamMemberParams, 'params'),
  authorizeProjectLead(),
  validate(roleTitleBody),
  teamsController.setRoleTitle,
);
router.post('/:projectId/members/:memberId/remove',
  validate(teamMemberParams, 'params'),
  authorizeProjectLead(),
  validate(removeMemberBody),
  teamsController.removeMember,
);
router.post('/:projectId/handover',
  validate(teamParams, 'params'),
  authorizeProjectLead(),
  validate(handoverBody),
  teamsController.handOver,
);

export default router;