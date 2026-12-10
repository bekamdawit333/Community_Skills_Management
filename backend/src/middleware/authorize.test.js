import test from 'node:test';
import assert from 'node:assert/strict';
import { authorize } from './authorize.js';
import { requireSelfOrAdmin } from './authenticate.js';

function runMiddleware(middleware, req) {
  let error;
  let passed = false;
  middleware(req, {}, (nextError) => {
    error = nextError;
    passed = !nextError;
  });
  return { error, passed };
}

test('authorize rejects missing sessions and roles outside the allowlist', () => {
  const unauthenticated = runMiddleware(authorize('ADMIN'), {});
  assert.equal(unauthenticated.error.status, 401);

  const member = runMiddleware(authorize('ADMIN'), {
    member: { id: 2, systemRole: 'MEMBER' },
  });
  assert.equal(member.error.status, 403);
});

test('authorize allows a permitted system role', () => {
  const result = runMiddleware(authorize('ADMIN'), {
    member: { id: 1, systemRole: 'ADMIN' },
  });
  assert.equal(result.passed, true);
  assert.equal(result.error, undefined);
});

test('requireSelfOrAdmin permits self and administrators only', () => {
  assert.equal(
    runMiddleware(requireSelfOrAdmin(), {
      member: { id: 5, systemRole: 'MEMBER' },
      params: { memberId: '5' },
    }).passed,
    true,
  );
  assert.equal(
    runMiddleware(requireSelfOrAdmin(), {
      member: { id: 5, systemRole: 'MEMBER' },
      params: { memberId: '6' },
    }).error.status,
    403,
  );
  assert.equal(
    runMiddleware(requireSelfOrAdmin(), {
      member: { id: 1, systemRole: 'ADMIN' },
      params: { memberId: '6' },
    }).passed,
    true,
  );
});
