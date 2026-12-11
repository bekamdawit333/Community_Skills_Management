import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSkillName, skillNameKey } from './skills.service.js';

test('skill names normalize spaces and create a case-insensitive key', () => {
  assert.equal(normalizeSkillName('  Node   .JS  '), 'Node .JS');
  assert.equal(skillNameKey('  Node   .JS  '), 'node .js');
});
test('skill names with different capitalization have the same key', () => {
  assert.equal(
    skillNameKey('JavaScript'),
    skillNameKey('JAVASCRIPT')
  );
});