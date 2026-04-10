import axios, { type AxiosInstance } from 'axios';

export interface SdkResponse<T> {
  data: T;
  correlationId: string | null;
}

export class ApiCenterSdkService {
  private readonly client: AxiosInstance | null;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    const baseURL = env['API_CENTER_BASE_URL'];
    const apiKey = env['API_CENTER_API_KEY'];

    if (!baseURL) {
      this.client = null;
      return;
    }

    this.client = axios.create({
      baseURL,
      headers: {
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        'Content-Type': 'application/json',
      },
    });
  }

  async get<T>(path: string): Promise<SdkResponse<T>> {
    const client = this.client;

    if (!client) {
      throw new Error(
        'ApiCenterSdkService is not configured — set API_CENTER_BASE_URL',
      );
    }

    const response = await client.get<T>(path);

    return {
      data: response.data,
      correlationId: this.extractCorrelationId(
        response.headers as Record<string, unknown>,
      ),
    };
  }

  async post<T>(path: string, body: unknown): Promise<SdkResponse<T>> {
    const client = this.client;

    if (!client) {
      throw new Error(
        'ApiCenterSdkService is not configured — set API_CENTER_BASE_URL',
      );
    }

    const response = await client.post<T>(path, body);

    return {
      data: response.data,
      correlationId: this.extractCorrelationId(
        response.headers as Record<string, unknown>,
      ),
    };
  }

  async ping(): Promise<boolean> {
    if (!this.client) {
      return false;
    }

    try {
      await this.client.get('/health');
      return true;
    } catch {
      return false;
    }
  }

  private extractCorrelationId(
    headers: Record<string, unknown>,
  ): string | null {
    const value = headers['x-correlation-id'];

    if (typeof value === 'string') {
      return value;
    }

    if (Array.isArray(value) && typeof value[0] === 'string') {
      return value[0];
    }

    return null;
  }
}
