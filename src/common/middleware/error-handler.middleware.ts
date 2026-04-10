import type { NextFunction, Request, Response } from 'express';

interface HttpError extends Error {
  statusCode?: number;
  error?: string;
}

interface ErrorEnvelope {
  statusCode: number;
  message: string;
  error: string;
  correlationId: string | null;
  timestamp: string;
  path: string;
}

function getCorrelationId(req: Request): string | null {
  if (typeof req.correlationId === 'string') {
    return req.correlationId;
  }

  const headerValue = req.headers['x-correlation-id'];
  return typeof headerValue === 'string' ? headerValue : null;
}

function normalizeStatusCode(error: unknown): number {
  if (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof (error as HttpError).statusCode === 'number'
  ) {
    return (error as HttpError).statusCode as number;
  }

  return 500;
}

function normalizePublicMessage(error: unknown, statusCode: number): string {
  if (statusCode >= 500) {
    return 'Internal Server Error';
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const value = (error as HttpError).message;
    return typeof value === 'string' ? value : 'Request failed';
  }

  return 'Request failed';
}

function normalizeErrorLabel(statusCode: number): string {
  if (statusCode >= 500) {
    return 'Internal Server Error';
  }

  return 'Request Error';
}

export function errorHandlerMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error as Error);
    return;
  }

  const statusCode = normalizeStatusCode(error);
  const message = normalizePublicMessage(error, statusCode);
  const errorLabel = normalizeErrorLabel(statusCode);

  if (statusCode >= 500) {
    if (process.env['NODE_ENV'] !== 'production') {
      // Preserve stack traces in non-production for local debugging.
      console.error(error);
    } else {
      const errorName = error instanceof Error ? error.name : typeof error;
      console.error(`Unhandled exception on ${req.url} [${errorName}]`);
    }
  }

  const body: ErrorEnvelope = {
    statusCode,
    message,
    error: errorLabel,
    correlationId: getCorrelationId(req),
    timestamp: new Date().toISOString(),
    path: req.url,
  };

  res.status(statusCode).json(body);
}
