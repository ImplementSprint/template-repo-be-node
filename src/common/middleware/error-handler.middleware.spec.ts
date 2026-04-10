import type { NextFunction, Request, Response } from 'express';
import { errorHandlerMiddleware } from './error-handler.middleware.js';

interface MockResponse {
  status: jest.Mock;
  json: jest.Mock;
  payload: unknown;
}

function createMockResponse(): MockResponse {
  const response: MockResponse = {
    status: jest.fn(),
    json: jest.fn(),
    payload: undefined,
  };

  response.status.mockReturnValue(response);
  response.json.mockImplementation((payload: unknown) => {
    response.payload = payload;
  });

  return response;
}

describe('errorHandlerMiddleware', () => {
  it('returns 500 for unknown errors', () => {
    const req = {
      url: '/api/v1/test',
      headers: {},
    } as unknown as Request;
    const res = createMockResponse() as unknown as Response;
    const next = jest.fn() as unknown as NextFunction;

    errorHandlerMiddleware(new Error('boom'), req, res, next);

    expect((res as unknown as MockResponse).status).toHaveBeenCalledWith(500);
  });

  it('uses provided statusCode for handled errors', () => {
    const req = {
      url: '/api/v1/test',
      headers: {},
    } as unknown as Request;
    const res = createMockResponse() as unknown as Response;
    const next = jest.fn() as unknown as NextFunction;

    errorHandlerMiddleware(
      { statusCode: 400, message: 'Invalid request' },
      req,
      res,
      next,
    );

    expect((res as unknown as MockResponse).status).toHaveBeenCalledWith(400);
  });

  it('includes correlationId in the response envelope', () => {
    const req = {
      url: '/api/v1/test',
      correlationId: 'corr-id-123',
      headers: {},
    } as unknown as Request;
    const res = createMockResponse() as unknown as Response;
    const next = jest.fn() as unknown as NextFunction;

    errorHandlerMiddleware(
      { statusCode: 400, message: 'Invalid request' },
      req,
      res,
      next,
    );

    const payload = (res as unknown as MockResponse).payload as {
      correlationId: string;
    };
    expect(payload.correlationId).toBe('corr-id-123');
  });
});
