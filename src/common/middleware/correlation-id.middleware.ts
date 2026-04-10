import type { NextFunction, Request, Response } from 'express';

const MAX_CORRELATION_ID_LENGTH = 128;

export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const headerValue = req.headers['x-correlation-id'];

  const sanitized =
    typeof headerValue === 'string'
      ? headerValue
          .replace(/[^a-zA-Z0-9\-_]/g, '')
          .slice(0, MAX_CORRELATION_ID_LENGTH)
      : '';

  const correlationId = sanitized.length > 0 ? sanitized : crypto.randomUUID();

  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);

  next();
}
