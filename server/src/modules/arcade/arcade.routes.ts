import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { arcadeWriteRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validate.js';
import type { ArcadeService } from './arcade.service.js';

const createSessionSchema = z.object({
  playerAlias: z.string().trim().min(1).max(40).optional(),
});

const submitScoreSchema = z.object({
  sessionId: z.string().uuid(),
  idempotencyKey: z.string().trim().min(6).max(120).optional(),
  score: z.number().int().min(0),
  distance: z.number().int().min(0),
  duration: z.number().positive(),
});

const sessionIdParamsSchema = z.object({
  id: z.string().uuid(),
});

const leaderboardQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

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

  createSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { playerAlias } = req.body as z.infer<typeof createSessionSchema>;
      const session = await this.service.createSession(playerAlias);
      res.status(201).json({
        success: true,
        data: session,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const session = await this.service.getSession(String(req.params.id));
      res.status(200).json({
        success: true,
        data: session,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  submitScore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.body as z.infer<typeof submitScoreSchema>;
      const headerKey = req.header('idempotency-key')?.trim();
      const idempotencyKey =
        headerKey && headerKey.length >= 6
          ? headerKey
          : body.idempotencyKey ?? `${body.sessionId}-${randomUUID()}`;

      const result = await this.service.submitScore({
        sessionId: body.sessionId,
        idempotencyKey,
        score: body.score,
        distance: body.distance,
        duration: Number(body.duration.toFixed(2)),
      });

      res.status(result.idempotentReplay ? 200 : 201).json({
        success: true,
        data: result,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getLeaderboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limit = Number(req.query.limit ?? 10);
      const data = await this.service.getLeaderboard(limit);
      res.status(200).json({
        success: true,
        data,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createArcadeRouter(controller: ArcadeController): Router {
  const router = Router();

  router.get('/arcade/status', controller.getStatus);
  router.post(
    '/arcade/sessions',
    arcadeWriteRateLimiter,
    validateRequest({ body: createSessionSchema }),
    controller.createSession,
  );
  router.get(
    '/arcade/sessions/:id',
    validateRequest({ params: sessionIdParamsSchema }),
    controller.getSession,
  );
  router.post(
    '/arcade/scores',
    arcadeWriteRateLimiter,
    validateRequest({ body: submitScoreSchema }),
    controller.submitScore,
  );
  router.get(
    '/arcade/leaderboard',
    validateRequest({ query: leaderboardQuerySchema }),
    controller.getLeaderboard,
  );

  return router;
}
