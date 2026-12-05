import { AppError } from '../lib/errors.js';

/**
 * Validates req[target] ('body' | 'query' | 'params') against a Zod schema.
 */
export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const field = firstIssue?.path?.length ? firstIssue.path.join('.') : undefined;
      return next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          firstIssue?.message || 'Invalid request input',
          field,
        ),
      );
    }

    if (target === 'query') {
      Object.defineProperty(req, 'query', {
        configurable: true,
        enumerable: true,
        writable: true,
        value: result.data,
      });
    } else {
      req[target] = result.data;
    }
    return next();
  };
}
