import request from 'supertest';
import { createApp } from '../../src/app.js';
import type { ApiCenterSdkService } from '../../src/api-center/api-center-sdk.service.js';
import type { SupabaseService } from '../../src/supabase/supabase.service.js';

describe('App (e2e)', () => {
  it('returns service metadata from /api/v1', async () => {
    const app = createApp();

    await request(app)
      .get('/api/v1')
      .expect(200)
      .expect((res: { body: { service: string; version: string } }) => {
        expect(res.body.service).toBe('tribe-backend-node');
        expect(res.body.version).toBe('1.0.0');
      });
  });

  it('returns 200 on /api/v1/health when dependencies are healthy', async () => {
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

  it('returns 503 on /api/v1/health when dependencies fail', async () => {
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
});
