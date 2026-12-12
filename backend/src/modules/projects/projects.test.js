import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_STATUS_CHANGES,
  PROJECT_STATUSES,
  acceptsJoinRequests,
  canChangeStatus,
  formatDateOnly,
  isDateRangeValid,
  openPlaces,
  parseDateOnly,
} from './projects.rules.js';
import {
  addRequiredSkillBody,
  createProjectBody,
  listProjectsQuery,
  projectParams,
  statusBody,
  updateProjectBody,
} from './projects.schemas.js';

const validProject = {
  title: '  Skills   Portal ',
  description: 'A portal',
  maxTeamSize: 4,
  requiredSkills: [{ skillId: 1, minLevel: 'INTERMEDIATE' }],
};

function firstIssue(schema, input) {
  const result = schema.safeParse(input);
  assert.equal(result.success, false, 'expected the input to be refused');
  return result.error.issues[0];
}

// ---- BR-05: status changes -------------------------------------------------

test('BR-05: exactly four status changes are allowed', () => {
  const allowed = new Set(['PLANNED>ACTIVE', 'ACTIVE>PAUSED', 'PAUSED>ACTIVE', 'ACTIVE>COMPLETED']);
  for (const from of PROJECT_STATUSES) {
    for (const to of PROJECT_STATUSES) {
      assert.equal(canChangeStatus(from, to), allowed.has(`${from}>${to}`), `${from} -> ${to}`);
    }
  }
});

test('BR-05: Completed is final and unknown statuses are refused', () => {
  assert.deepEqual(ALLOWED_STATUS_CHANGES.COMPLETED, []);
  assert.equal(canChangeStatus('COMPLETED', 'ACTIVE'), false);
  assert.equal(canChangeStatus('NOPE', 'ACTIVE'), false);
});

test('BR-05: only Planned and Active projects accept join requests', () => {
  assert.equal(acceptsJoinRequests('PLANNED'), true);
  assert.equal(acceptsJoinRequests('ACTIVE'), true);
  assert.equal(acceptsJoinRequests('PAUSED'), false);
  assert.equal(acceptsJoinRequests('COMPLETED'), false);
});

// ---- FR-PR-10: team size and open places -----------------------------------

test('FR-PR-10: open places, including a team of only the lead', () => {
  assert.equal(openPlaces(5, 1), 4);
  assert.equal(openPlaces(2, 2), 0);
  assert.equal(openPlaces(2, 3), 0);
});

// ---- dates -----------------------------------------------------------------

test('parseDateOnly accepts real dates only', () => {
  assert.equal(formatDateOnly(parseDateOnly('2027-02-01')), '2027-02-01');
  assert.equal(parseDateOnly('2027-02-30'), null);
  assert.equal(parseDateOnly('01/02/2027'), null);
  assert.equal(parseDateOnly(20270201), null);
  assert.equal(formatDateOnly(null), null);
});

test('target end date may not precede the start date', () => {
  const a = parseDateOnly('2027-01-01');
  const b = parseDateOnly('2027-02-01');
  assert.equal(isDateRangeValid(a, b), true);
  assert.equal(isDateRangeValid(a, a), true);
  assert.equal(isDateRangeValid(b, a), false);
  assert.equal(isDateRangeValid(null, a), true);
});

// ---- FR-PR-01: create schema -----------------------------------------------

test('create: a valid project is accepted and optional fields default', () => {
  const parsed = createProjectBody.parse({ ...validProject, requiredSkills: undefined });
  assert.deepEqual(parsed.requiredSkills, []);
  assert.equal(createProjectBody.safeParse(validProject).success, true);
});

test('BR-03: maximum team size must be at least 2', () => {
  const issue = firstIssue(createProjectBody, { ...validProject, maxTeamSize: 1 });
  assert.equal(issue.path[0], 'maxTeamSize');
  assert.equal(createProjectBody.safeParse({ ...validProject, maxTeamSize: 2 }).success, true);
  assert.equal(createProjectBody.safeParse({ ...validProject, maxTeamSize: 2.5 }).success, false);
  assert.equal(createProjectBody.safeParse({ ...validProject, maxTeamSize: '4' }).success, false);
});

test('create: title and description are required', () => {
  assert.equal(firstIssue(createProjectBody, { ...validProject, title: '   ' }).path[0], 'title');
  assert.equal(firstIssue(createProjectBody, { ...validProject, description: '' }).path[0], 'description');
});

test('create: dates must be real and in order', () => {
  assert.equal(
    firstIssue(createProjectBody, { ...validProject, startDate: '2027-13-01' }).path[0],
    'startDate',
  );
  const issue = firstIssue(createProjectBody, {
    ...validProject,
    startDate: '2027-03-01',
    targetEndDate: '2027-02-01',
  });
  assert.equal(issue.path[0], 'targetEndDate');
  assert.equal(
    createProjectBody.safeParse({ ...validProject, startDate: '2027-01-01', targetEndDate: '2027-02-01' }).success,
    true,
  );
});

test('create: required skills need a valid level and may not repeat', () => {
  assert.equal(
    createProjectBody.safeParse({ ...validProject, requiredSkills: [{ skillId: 1, minLevel: 'EXPERT' }] }).success,
    false,
  );
  const issue = firstIssue(createProjectBody, {
    ...validProject,
    requiredSkills: [
      { skillId: 1, minLevel: 'BEGINNER' },
      { skillId: 1, minLevel: 'ADVANCED' },
    ],
  });
  assert.equal(issue.path[0], 'requiredSkills');
});

test('create: unknown fields such as status or createdById are refused', () => {
  assert.equal(createProjectBody.safeParse({ ...validProject, status: 'ACTIVE' }).success, false);
  assert.equal(createProjectBody.safeParse({ ...validProject, createdById: 7 }).success, false);
});

// ---- FR-PR-03: update / status ---------------------------------------------

test('update: needs at least one known field', () => {
  assert.equal(updateProjectBody.safeParse({}).success, false);
  assert.equal(updateProjectBody.safeParse({ title: 'New' }).success, true);
  assert.equal(updateProjectBody.safeParse({ targetEndDate: null }).success, true);
  assert.equal(updateProjectBody.safeParse({ status: 'ACTIVE' }).success, false);
  assert.equal(updateProjectBody.safeParse({ maxTeamSize: 1 }).success, false);
});

test('status: only the four project statuses are accepted', () => {
  assert.equal(statusBody.safeParse({ status: 'ACTIVE' }).success, true);
  assert.equal(statusBody.safeParse({ status: 'DONE' }).success, false);
  assert.equal(statusBody.safeParse({}).success, false);
});

test('required skills: body and ids are validated', () => {
  assert.equal(addRequiredSkillBody.safeParse({ skillId: 3, minLevel: 'ADVANCED' }).success, true);
  assert.equal(addRequiredSkillBody.safeParse({ skillId: 0, minLevel: 'ADVANCED' }).success, false);
  assert.equal(projectParams.safeParse({ projectId: '12' }).success, true);
  assert.equal(projectParams.safeParse({ projectId: '0' }).success, false);
  assert.equal(projectParams.safeParse({ projectId: 'abc' }).success, false);
});

// ---- FR-PR-09 / NFR-06: list query -----------------------------------------

test('list: defaults, sort options and page size cap', () => {
  const parsed = listProjectsQuery.parse({});
  assert.equal(parsed.sort, 'created');
  assert.equal(parsed.page, 1);
  assert.equal(parsed.pageSize, 20);
  for (const sort of ['title', 'status', 'created', 'teamSize']) {
    assert.equal(listProjectsQuery.safeParse({ sort }).success, true, sort);
  }
  assert.equal(listProjectsQuery.safeParse({ sort: 'lead' }).success, false);
  assert.equal(listProjectsQuery.safeParse({ pageSize: '51' }).success, false);
  assert.equal(listProjectsQuery.parse({ skillId: '4', status: 'ACTIVE' }).skillId, 4);
});