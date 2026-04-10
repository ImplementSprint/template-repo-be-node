export interface ServiceInfo {
  service: string;
  version: string;
}

export class AppService {
  getServiceInfo(): ServiceInfo {
    return {
      service: 'tribe-backend-node',
      version: '1.0.0',
    };
  }
}
