import axios, { type AxiosInstance } from 'axios';
import { ApiCenterSdkService } from './api-center-sdk.service.js';

describe('ApiCenterSdkService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns false for ping when base URL is not configured', async () => {
    const service = new ApiCenterSdkService({});

    await expect(service.ping()).resolves.toBe(false);
  });

  it('throws on get when base URL is missing', async () => {
    const service = new ApiCenterSdkService({});

    await expect(service.get('/users')).rejects.toThrow(
      'ApiCenterSdkService is not configured',
    );
  });

  it('returns data and correlation id on get', async () => {
    const mockClient: Pick<AxiosInstance, 'get'> = {
      get: jest.fn().mockResolvedValue({
        data: { ok: true },
        headers: { 'x-correlation-id': 'corr-123' },
      }),
    };

    jest
      .spyOn(axios, 'create')
      .mockReturnValue(mockClient as unknown as AxiosInstance);

    const service = new ApiCenterSdkService({
      API_CENTER_BASE_URL: 'https://api-center.example.com',
    });

    const result = await service.get<{ ok: boolean }>('/health');

    expect(result).toEqual({ data: { ok: true }, correlationId: 'corr-123' });
  });

  it('returns false when ping request fails', async () => {
    const mockClient: Pick<AxiosInstance, 'get'> = {
      get: jest.fn().mockRejectedValue(new Error('down')),
    };

    jest
      .spyOn(axios, 'create')
      .mockReturnValue(mockClient as unknown as AxiosInstance);

    const service = new ApiCenterSdkService({
      API_CENTER_BASE_URL: 'https://api-center.example.com',
    });

    await expect(service.ping()).resolves.toBe(false);
  });
});
