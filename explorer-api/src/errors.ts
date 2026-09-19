export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

export class WorkerTimeoutError extends ApiError {
  constructor(message: string) {
    super(message, 504);
    this.name = 'WorkerTimeoutError';
  }
}

export function isSqliteBusyError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return message.includes('database is locked') || message.includes('sqlite_busy');
}

/** Postgres startup/recovery or brief connection loss — safe to retry with backoff. */
export function isPostgresTransientError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes('recovery mode') ||
    message.includes('not yet accepting connections') ||
    message.includes('the database system is shutting down') ||
    message.includes('connection terminated') ||
    message.includes('could not connect to server') ||
    message.includes('server closed the connection unexpectedly') ||
    message.includes('connection reset by peer') ||
    message.includes('too many clients already')
  );
}

function isTooManyRequestsError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message === 'Too many requests';
  }
  if (typeof error === 'object' && error !== null && 'error' in error) {
    return (error as { error: unknown }).error === 'Too many requests';
  }
  return false;
}

export function mapErrorToResponse(error: unknown): { statusCode: number; error: string } {
  if (error instanceof ApiError) {
    return { statusCode: error.statusCode, error: error.message };
  }

  if (isTooManyRequestsError(error)) {
    return { statusCode: 429, error: 'Too many requests' };
  }

  if (error instanceof Error) {
    if (error.message.includes('Query worker timed out')) {
      return { statusCode: 504, error: error.message };
    }

    if (isPostgresTransientError(error)) {
      return { statusCode: 503, error: error.message };
    }

    if (error.message === 'Invalid chain id' || error.message === 'Missing query') {
      return { statusCode: 400, error: error.message };
    }
  }

  return {
    statusCode: 500,
    error: error instanceof Error ? error.message : 'Internal server error',
  };
}
