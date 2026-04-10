import { AppService } from './app.service.js';

describe('AppService', () => {
  it('returns the service metadata', () => {
    const service = new AppService();

    expect(service.getServiceInfo()).toEqual({
      service: 'tribe-backend-node',
      version: '1.0.0',
    });
  });
});
