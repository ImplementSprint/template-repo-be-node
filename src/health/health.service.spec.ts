import type { ApiCenterSdkService } from '../api-center/api-center-sdk.service.js';
import type { SupabaseService } from '../supabase/supabase.service.js';
import { HealthService } from './health.service.js';

function createService(dbPing: boolean, apiPing: boolean): HealthService {
  const supabaseService = {
    ping: jest.fn().mockResolvedValue(dbPing),
  } as unknown as SupabaseService;

  const apiCenterSdkService = {
    ping: jest.fn().mockResolvedValue(apiPing),
  } as unknown as ApiCenterSdkService;

  return new HealthService(supabaseService, apiCenterSdkService);
}

describe('HealthService', () => {
  it('returns ok when both checks pass', async () => {
    const service = createService(true, true);
    const result = await service.getStatus();

    expect(result.status).toBe('ok');
  });

  it('returns degraded when one check fails', async () => {
    const service = createService(true, false);
    const result = await service.getStatus();

    expect(result.status).toBe('degraded');
  });

  it('returns error when both checks fail', async () => {
    const service = createService(false, false);
    const result = await service.getStatus();

    expect(result.status).toBe('error');
  });
});
