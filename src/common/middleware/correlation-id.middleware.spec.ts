import type { Request, Response } from 'express';
import { correlationIdMiddleware } from './correlation-id.middleware.js';

function makeReq(
  headers: Record<string, string | string[] | undefined> = {},
): Request {
  return { headers } as unknown as Request;
}

function makeRes(): Response & { _headers: Record<string, string> } {
  const response = {
    _headers: {} as Record<string, string>,
    setHeader: jest.fn(function (
      this: { _headers: Record<string, string> },
      name: string,
      value: string,
    ) {
      this._headers[name] = value;
    }),
  };

  return response as unknown as Response & { _headers: Record<string, string> };
}

describe('correlationIdMiddleware', () => {
  it('uses the incoming header when valid', () => {
    const req = makeReq({ 'x-correlation-id': 'abc-123_XYZ' });
    const res = makeRes();
    const next = jest.fn();

    correlationIdMiddleware(req, res, next);

    expect(req.correlationId).toBe('abc-123_XYZ');
  });

  it('generates a fallback id when the header is missing', () => {
    const req = makeReq();
    const res = makeRes();
    const next = jest.fn();

    correlationIdMiddleware(req, res, next);

    expect(typeof req.correlationId).toBe('string');
  });

  it('sanitizes header values before setting response headers', () => {
    const req = makeReq({
      'x-correlation-id': 'corr<script>alert(1)</script>',
    });
    const res = makeRes();
    const next = jest.fn();

    correlationIdMiddleware(req, res, next);

    expect(res._headers['X-Correlation-ID']).toBe('corrscriptalert1script');
  });
});
