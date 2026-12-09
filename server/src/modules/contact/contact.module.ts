import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { logger } from '../../config/logger.js';
import { strictSignalRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validate.js';

export const webSignalSchema = z.object({
  senderName: z.string().trim().min(2).max(100),
  senderEmail: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
});

export type WebSignalInput = z.infer<typeof webSignalSchema>;

export interface IContactRepository {
  recordSignal(signal: WebSignalInput & { signalId: string; receivedAt: string }): Promise<void>;
}

export class InMemoryContactRepository implements IContactRepository {
  private readonly signals: Array<WebSignalInput & { signalId: string; receivedAt: string }> = [];

  async recordSignal(
    signal: WebSignalInput & { signalId: string; receivedAt: string },
  ): Promise<void> {
    this.signals.push(signal);
  }
}

export class ContactService {
  constructor(private readonly repository: IContactRepository) {}

  async submitWebSignal(input: WebSignalInput, requestId: string) {
    const record = {
      ...input,
      signalId: randomUUID(),
      receivedAt: new Date().toISOString(),
    };
    await this.repository.recordSignal(record);
    logger.info('Web signal received', {
      requestId,
      signalId: record.signalId,
      subject: input.subject,
    });
    return {
      signalId: record.signalId,
      receivedAt: record.receivedAt,
      status: 'queued',
    };
  }
}

export class ContactController {
  constructor(private readonly service: ContactService) {}

  postSignal = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.submitWebSignal(req.body as WebSignalInput, req.requestId);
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
  router.post(
    '/contact/signals',
    strictSignalRateLimiter,
    validateRequest({ body: webSignalSchema }),
    controller.postSignal,
  );
  return router;
}
