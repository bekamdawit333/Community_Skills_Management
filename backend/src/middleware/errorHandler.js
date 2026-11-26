import { ZodError } from 'zod';
import { AppError, formatError } from '../lib/errors.js';

export function notFoundHandler(req, res) {
  res.status(404).json(
    formatError({
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} was not found`,
    }),
  );
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json(
      formatError({
        code: err.code,
        message: err.message,
        field: err.field,
      }),
    );
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const field = firstIssue?.path?.length ? firstIssue.path.join('.') : undefined;
    return res.status(400).json(
      formatError({
        code: 'VALIDATION_ERROR',
        message: firstIssue?.message || 'Invalid request input',
        field,
      }),
    );
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json(
      formatError({
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON',
      }),
    );
  }

  console.error('Unhandled error:', err);
  return res.status(500).json(
    formatError({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    }),
  );
}
