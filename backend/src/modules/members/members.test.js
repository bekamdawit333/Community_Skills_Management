import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeName } from './members.service.js';

test('normalizeName trims and collapses extra name spaces', () => {
  assert.equal(normalizeName('  Ada   Lovelace  '), 'Ada Lovelace');
});
