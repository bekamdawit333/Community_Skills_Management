import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handoverBody,
  leaveBody,
  removeMemberBody,
  roleTitleBody,
  teamMemberParams,
} from './teams.schemas.js';

test('FR-PR-05: a role title of 40 characters is accepted and 41 is refused', () => {
  assert.equal(roleTitleBody.safeParse({ roleTitle: 'a'.repeat(40) }).success, true);
  const result = roleTitleBody.safeParse({ roleTitle: 'a'.repeat(41) });
  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].path[0], 'roleTitle');
});

test('FR-PR-05: a role title can be cleared with null', () => {
  assert.equal(roleTitleBody.safeParse({ roleTitle: null }).success, true);
  assert.equal(roleTitleBody.safeParse({}).success, false);
});

test('FR-PR-06: removing a member needs a reason', () => {
  assert.equal(removeMemberBody.safeParse({}).success, false);
  assert.equal(removeMemberBody.safeParse({ reason: '   ' }).success, false);
  assert.equal(removeMemberBody.safeParse({ reason: 'Inactive for two months' }).success, true);
});

test('FR-PR-07: leaving works with no body or an optional reason', () => {
  assert.equal(leaveBody.safeParse(undefined).success, true);
  assert.equal(leaveBody.safeParse({}).success, true);
  assert.equal(leaveBody.safeParse({ reason: 'Exams' }).success, true);
  assert.equal(leaveBody.safeParse({ other: 1 }).success, false);
});

test('FR-PR-08: handover needs a positive numeric member id', () => {
  assert.equal(handoverBody.safeParse({ newLeadId: 4 }).success, true);
  assert.equal(handoverBody.safeParse({ newLeadId: '4' }).success, false);
  assert.equal(handoverBody.safeParse({ newLeadId: 0 }).success, false);
  assert.equal(handoverBody.safeParse({}).success, false);
});

test('team route params must be positive integers', () => {
  assert.equal(teamMemberParams.safeParse({ projectId: '1', memberId: '2' }).success, true);
  assert.equal(teamMemberParams.safeParse({ projectId: '1', memberId: '-2' }).success, false);
});