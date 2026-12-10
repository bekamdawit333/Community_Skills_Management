import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeName, levelsAtOrAbove } from './members.service.js';
test('levelsAtOrAbove returns the selected proficiency level and higher levels', () => {
  assert.deepEqual(levelsAtOrAbove('BEGINNER'), [
    'BEGINNER',
    'INTERMEDIATE',
    'ADVANCED',
  ]);
  test('levelsAtOrAbove returns an empty array for an invalid level', () => {
  assert.deepEqual(levelsAtOrAbove('EXPERT'), []);
});

  assert.deepEqual(levelsAtOrAbove('INTERMEDIATE'), [
    'INTERMEDIATE',
    'ADVANCED',
  ]);

  assert.deepEqual(levelsAtOrAbove('ADVANCED'), ['ADVANCED']);
});
test('normalizeName trims and collapses extra name spaces', () => {
  assert.equal(normalizeName('  Ada   Lovelace  '), 'Ada Lovelace');
});
