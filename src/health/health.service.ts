import type { ApiCenterSdkService } from '../api-center/api-center-sdk.service.js';
import type { SupabaseService } from '../supabase/supabase.service.js';

export type HealthStatus = 'ok' | 'degraded' | 'error';

export interface HealthChecks {
  database: boolean;
  apiCenter: boolean;
}

export interface HealthResponse {
  status: HealthStatus;
  uptimeSeconds: number;
  checks: HealthChecks;
}

export class HealthService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly apiCenterSdkService: ApiCenterSdkService,
  ) {}

  async getStatus(): Promise<HealthResponse> {
    const [databaseResult, apiCenterResult] = await Promise.allSettled([
      this.supabaseService.ping(),
      this.apiCenterSdkService.ping(),
    ]);

    const database =
      databaseResult.status === 'fulfilled' ? databaseResult.value : false;
    const apiCenter =
      apiCenterResult.status === 'fulfilled' ? apiCenterResult.value : false;

    const passCount = (database ? 1 : 0) + (apiCenter ? 1 : 0);

    let status: HealthStatus;
    if (passCount === 2) {
      status = 'ok';
    } else if (passCount === 1) {
      status = 'degraded';
    } else {
      status = 'error';
    }

    return {
      status,
      uptimeSeconds: Math.floor(process.uptime()),
      checks: {
        database,
        apiCenter,
      },
    };
  }
}
