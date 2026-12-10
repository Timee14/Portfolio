import express, { type NextFunction, type Request, type Response, Router } from 'express';
import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';
import { strictSignalRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validate.js';
import type { ContactService } from './contact.service.js';

const MAX_CONTACT_PAYLOAD_BYTES = 16 * 1024;

function enforceContactPayloadLimit(req: Request, _res: Response, next: NextFunction): void {
  const contentLength = Number(req.header('content-length') ?? 0);
  if (contentLength > MAX_CONTACT_PAYLOAD_BYTES) {
    return next(
      new AppError(413, 'PAYLOAD_TOO_LARGE', 'Contact payload exceeds 16 KB limit.'),
    );
  }
  const serializedSize = Buffer.byteLength(JSON.stringify(req.body ?? {}), 'utf8');
  if (serializedSize > MAX_CONTACT_PAYLOAD_BYTES) {
    return next(
      new AppError(413, 'PAYLOAD_TOO_LARGE', 'Contact payload exceeds 16 KB limit.'),
    );
  }
  next();
}

export const webSignalSchema = z.object({
  senderName: z.string().trim().min(2).max(100),
  senderEmail: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(120).optional(),
});

export type WebSignalBody = z.infer<typeof webSignalSchema>;

export class ContactController {
  constructor(private readonly service: ContactService) {}

  postSignal = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.submitWebSignal(
        req.body as WebSignalBody,
        req.requestId,
        req.ip || 'unknown',
      );
      res.status(201).json({
        success: true,
        data: result,
        meta: {
          requestId: req.requestId,
          timestamp: result.receivedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createContactRouter(controller: ContactController): Router {
  const router = Router();
  const contactJsonLimit = express.json({ limit: '16kb' });

  // Phase 9 primary endpoint: POST /api/v1/contact
  router.post(
    '/contact',
    contactJsonLimit,
    enforceContactPayloadLimit,
    strictSignalRateLimiter,
    validateRequest({ body: webSignalSchema }),
    controller.postSignal,
  );

  // Phase 5 backwards-compatible alias: POST /api/v1/contact/signals
  router.post(
    '/contact/signals',
    contactJsonLimit,
    enforceContactPayloadLimit,
    strictSignalRateLimiter,
    validateRequest({ body: webSignalSchema }),
    controller.postSignal,
  );

  return router;
}
