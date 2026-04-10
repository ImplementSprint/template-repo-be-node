import request from 'supertest';
import type { ApiCenterSdkService } from './api-center/api-center-sdk.service.js';
import { createApp } from './app.js';
import type { AppService } from './app.service.js';
import type { HealthService } from './health/health.service.js';
import type { SupabaseService } from './supabase/supabase.service.js';

describe('createApp', () => {
  it('returns service metadata from /api/v1', async () => {
    const appService = {
      getServiceInfo: jest.fn().mockReturnValue({
        service: 'custom-service',
        version: '9.9.9',
      }),
    } as unknown as AppService;

    const app = createApp({ appService });

    await request(app)
      .get('/api/v1')
      .expect(200)
      .expect((res: { body: { service: string; version: string } }) => {
        expect(res.body).toEqual({
          service: 'custom-service',
          version: '9.9.9',
        });
      });
  });

  it('returns ok health payload when dependencies pass', async () => {
    const supabaseService = {
      ping: jest.fn().mockResolvedValue(true),
    } as unknown as SupabaseService;

    const apiCenterSdkService = {
      ping: jest.fn().mockResolvedValue(true),
    } as unknown as ApiCenterSdkService;

    const app = createApp({ supabaseService, apiCenterSdkService });

    await request(app)
      .get('/api/v1/health')
      .expect(200)
      .expect((res: { body: { status: string } }) => {
        expect(res.body.status).toBe('ok');
      });
  });

  it('returns 503 health payload when dependencies fail', async () => {
    const supabaseService = {
      ping: jest.fn().mockResolvedValue(false),
    } as unknown as SupabaseService;

    const apiCenterSdkService = {
      ping: jest.fn().mockResolvedValue(false),
    } as unknown as ApiCenterSdkService;

    const app = createApp({ supabaseService, apiCenterSdkService });

    await request(app)
      .get('/api/v1/health')
      .expect(503)
      .expect((res: { body: { status: string } }) => {
        expect(res.body.status).toBe('error');
      });
  });

  it('returns structured 500 envelope when route handler throws', async () => {
    const healthService = {
      getStatus: jest.fn().mockRejectedValue(new Error('boom')),
    } as unknown as HealthService;

    const app = createApp({ healthService });

    await request(app)
      .get('/api/v1/health')
      .set('x-correlation-id', 'app-test-corr-id')
      .expect(500)
      .expect((res: { body: { correlationId: string; error: string } }) => {
        expect(res.body.correlationId).toBe('app-test-corr-id');
        expect(res.body.error).toBe('Internal Server Error');
      });
  });
});
