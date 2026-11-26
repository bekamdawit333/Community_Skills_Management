
export class AppError extends Error {
  constructor(status, code, message, field = undefined) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.field = field;
  }
}

export function formatError({ code, message, field }) {
  const error = { code, message };
  if (field) {
    error.field = field;
  }
  return { error };
}
