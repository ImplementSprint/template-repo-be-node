import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import type { HealthResponse } from './health.service.js';
import type { HealthService } from './health.service.js';

export function createHealthRouter(healthService: HealthService): Router {
  const router = Router();

  router.get(
    '/',
    async (
      _req: Request,
      res: Response<HealthResponse>,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const result = await healthService.getStatus();
        res.status(result.status === 'error' ? 503 : 200).json(result);
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
