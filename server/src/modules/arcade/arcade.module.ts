import type { Request, Response } from 'express';
import { Router } from 'express';

export class ArcadeService {
  getStatus() {
    return {
      module: 'arcade',
      status: 'scheduled_phase_6',
      modes: ['web-swing-runner', 'city-target-defense'],
    };
  }
}

export class ArcadeController {
  constructor(private readonly service: ArcadeService) {}

  getStatus = (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      data: this.service.getStatus(),
      meta: {
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
      },
    });
  };
}

export function createArcadeRouter(controller: ArcadeController): Router {
  const router = Router();
  router.get('/arcade/status', controller.getStatus);
  return router;
}
