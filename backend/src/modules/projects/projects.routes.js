import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorizeProjectLead } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as projectsController from './projects.controller.js';
import {
  PROJECT_STATUSES,
  MIN_TEAM_SIZE,
  isDateRangeValid,
  parseDateOnly,
} from './projects.service.js';

// ======================= VALIDATION SCHEMAS =======================
const positiveId = z.string().regex(/^[1-9]\d*$/, 'ID must be a positive integer');

const projectParams = z.object({ projectId: positiveId }).strict();
const projectSkillParams = z.object({ projectId: positiveId, skillId: positiveId }).strict();

const levelSchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
const statusSchema = z.enum(PROJECT_STATUSES);

const dateField = z.string().refine(
  (value) => parseDateOnly(value) !== null,
  'Date must be a real date written as YYYY-MM-DD',
);

const requiredSkillInput = z.object({
  skillId: z.number().int().positive(),
  minLevel: levelSchema,
}).strict();

function checkDateOrder(body, context) {
  if (typeof body.startDate === 'string' && typeof body.targetEndDate === 'string') {
    if (!isDateRangeValid(parseDateOnly(body.startDate), parseDateOnly(body.targetEndDate))) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['targetEndDate'],
        message: 'Target end date must not be before the start date',
      });
    }
  }
}

const maxTeamSize = z.number({ invalid_type_error: 'Maximum team size must be a number' })
  .int('Maximum team size must be a whole number')
  .min(MIN_TEAM_SIZE, `Maximum team size must be at least ${MIN_TEAM_SIZE}`)
  .max(100, 'Maximum team size must not exceed 100');

// FR-PR-01
const createProjectBody = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150, 'Title must not exceed 150 characters'),
  description: z.string().trim().min(1, 'Description is required').max(2000, 'Description must not exceed 2000 characters'),
  maxTeamSize,
  startDate: dateField.nullable().optional(),
  targetEndDate: dateField.nullable().optional(),
  requiredSkills: z.array(requiredSkillInput)
    .max(30, 'A project may have at most 30 required skills')
    .refine(
      (skills) => new Set(skills.map((skill) => skill.skillId)).size === skills.length,
      'Each skill may be listed only once',
    )
    .default([]),
}).strict().superRefine(checkDateOrder);

// FR-PR-03
const updateProjectBody = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150, 'Title must not exceed 150 characters').optional(),
  description: z.string().trim().min(1, 'Description is required').max(2000, 'Description must not exceed 2000 characters').optional(),
  maxTeamSize: maxTeamSize.optional(),
  startDate: dateField.nullable().optional(),
  targetEndDate: dateField.nullable().optional(),
}).strict()
  .refine((body) => Object.keys(body).length > 0, 'At least one field is required')
  .superRefine(checkDateOrder);

const statusBody = z.object({ status: statusSchema }).strict();

const addRequiredSkillBody = requiredSkillInput;
const changeRequiredSkillBody = z.object({ minLevel: levelSchema }).strict();

// FR-PR-09
const listProjectsQuery = z.object({
  status: statusSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
  skillId: z.coerce.number().int().positive().optional(),
  sort: z.enum(['title', 'status', 'created', 'teamSize']).default('created'),
  order: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
}).strict();

// ======================= ROUTES =======================
const router = Router();

router.use(authenticate);

router.get('/', validate(listProjectsQuery, 'query'), projectsController.listProjects);
router.post('/', validate(createProjectBody), projectsController.createProject);
router.get('/:projectId', validate(projectParams, 'params'), projectsController.getProject);

// Lead or administrator (BR-10)
router.patch('/:projectId',
  validate(projectParams, 'params'),
  authorizeProjectLead(),
  validate(updateProjectBody),
  projectsController.updateProject,
);
router.post('/:projectId/status',
  validate(projectParams, 'params'),
  authorizeProjectLead(),
  validate(statusBody),
  projectsController.changeStatus,
);
router.post('/:projectId/required-skills',
  validate(projectParams, 'params'),
  authorizeProjectLead(),
  validate(addRequiredSkillBody),
  projectsController.addRequiredSkill,
);
router.patch('/:projectId/required-skills/:skillId',
  validate(projectSkillParams, 'params'),
  authorizeProjectLead(),
  validate(changeRequiredSkillBody),
  projectsController.changeRequiredSkill,
);
router.delete('/:projectId/required-skills/:skillId',
  validate(projectSkillParams, 'params'),
  authorizeProjectLead(),
  projectsController.removeRequiredSkill,
);

// Administrator only (FR-PR-12, BR-13)
router.delete('/:projectId',
  validate(projectParams, 'params'),
  authorize('ADMIN'),
  projectsController.deleteProject,
);

export default router;