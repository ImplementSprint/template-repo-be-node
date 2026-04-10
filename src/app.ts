import cors from 'cors';
import express, {
  type Express,
  Router,
  type Request,
  type Response,
} from 'express';
import helmet from 'helmet';
import { ApiCenterSdkService } from './api-center/api-center-sdk.service.js';
import { AppService } from './app.service.js';
import {
  BODY_SIZE_LIMIT,
  corsOptions,
  helmetConfig,
  helmetConfigSwagger,
} from './common/config/security.config.js';
import { correlationIdMiddleware } from './common/middleware/correlation-id.middleware.js';
import { errorHandlerMiddleware } from './common/middleware/error-handler.middleware.js';
import { createHealthRouter } from './health/health.route.js';
import { HealthService } from './health/health.service.js';
import { SupabaseService } from './supabase/supabase.service.js';

interface AppDependencies {
  appService: AppService;
  supabaseService: SupabaseService;
  apiCenterSdkService: ApiCenterSdkService;
  healthService: HealthService;
}

export function createApp(overrides: Partial<AppDependencies> = {}): Express {
  const app = express();

  const appService = overrides.appService ?? new AppService();
  const supabaseService = overrides.supabaseService ?? new SupabaseService();
  const apiCenterSdkService =
    overrides.apiCenterSdkService ?? new ApiCenterSdkService();
  const healthService =
    overrides.healthService ??
    new HealthService(supabaseService, apiCenterSdkService);

  const enableSwagger = process.env['ENABLE_SWAGGER'] === 'true';

  app.disable('x-powered-by');
  app.use(helmet(enableSwagger ? helmetConfigSwagger : helmetConfig));
  app.use(express.json({ limit: BODY_SIZE_LIMIT }));
  app.use(express.urlencoded({ extended: true, limit: BODY_SIZE_LIMIT }));
  app.use(correlationIdMiddleware);
  app.use(cors(corsOptions(process.env['ALLOWED_ORIGINS'])));

  const v1Router = Router();

  v1Router.get('/', (_req: Request, res: Response) => {
    res.status(200).json(appService.getServiceInfo());
  });

  v1Router.use('/health', createHealthRouter(healthService));

  app.use('/api/v1', v1Router);
  app.use(errorHandlerMiddleware);

  return app;
}
