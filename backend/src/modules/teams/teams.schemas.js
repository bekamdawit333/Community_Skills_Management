import { z } from 'zod';
import { ROLE_TITLE_MAX } from '../projects/projects.rules.js';

const positiveId = z.string().regex(/^[1-9]\d*$/, 'ID must be a positive integer');

export const teamParams = z.object({ projectId: positiveId }).strict();
export const teamMemberParams = z.object({ projectId: positiveId, memberId: positiveId }).strict();

// FR-PR-05: up to 40 characters. An empty title clears it.
export const roleTitleBody = z.object({
  roleTitle: z.string().trim()
    .max(ROLE_TITLE_MAX, `Role title must not exceed ${ROLE_TITLE_MAX} characters`)
    .nullable(),
}).strict();

// FR-PR-06: a reason is required when removing a member.
export const removeMemberBody = z.object({
  reason: z.string().trim().min(1, 'A reason is required').max(500, 'Reason must not exceed 500 characters'),
}).strict();

// FR-PR-07: leaving needs no reason, but one may be given.
export const leaveBody = z.object({
  reason: z.string().trim().max(500, 'Reason must not exceed 500 characters').optional(),
}).strict().optional(); // Express 5 leaves req.body undefined when no body is sent

// FR-PR-08
export const handoverBody = z.object({
  newLeadId: z.number({ invalid_type_error: 'New lead ID must be a number' }).int().positive(),
}).strict();