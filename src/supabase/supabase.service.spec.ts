import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service.js';

describe('SupabaseService', () => {
  it('returns null client when env is missing', () => {
    const service = new SupabaseService({});

    expect(service.getClient()).toBeNull();
  });

  it('returns false for ping when client is unavailable', async () => {
    const service = new SupabaseService({});

    await expect(service.ping()).resolves.toBe(false);
  });

  it('initializes a client when env vars are present', () => {
    const service = new SupabaseService({
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    });

    expect(service.getClient()).not.toBeNull();
  });

  it('returns true for ping when listUsers succeeds', async () => {
    const service = new SupabaseService({});

    const mockedClient = {
      auth: {
        admin: {
          listUsers: jest.fn().mockResolvedValue({ error: null }),
        },
      },
    } as unknown as SupabaseClient;

    (service as unknown as { client: SupabaseClient | null }).client =
      mockedClient;

    await expect(service.ping()).resolves.toBe(true);
  });

  it('returns false for ping when listUsers throws', async () => {
    const service = new SupabaseService({});

    const mockedClient = {
      auth: {
        admin: {
          listUsers: jest.fn().mockRejectedValue(new Error('network')),
        },
      },
    } as unknown as SupabaseClient;

    (service as unknown as { client: SupabaseClient | null }).client =
      mockedClient;

    await expect(service.ping()).resolves.toBe(false);
  });
});
