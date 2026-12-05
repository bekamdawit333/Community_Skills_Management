import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { z } from 'zod';
import { validate } from './validate.js';

test('validate replaces Express query getter with the parsed query data', () => {
  const app = express();
  const req = Object.create(app.request);
  req.app = app;
  req.url = '/?page=2';
  let error;
  validate(z.object({ page: z.coerce.number().int() }), 'query')(req, {}, (nextError) => {
    error = nextError;
  });

  assert.equal(error, undefined);
  assert.deepEqual(req.query, { page: 2 });
});
