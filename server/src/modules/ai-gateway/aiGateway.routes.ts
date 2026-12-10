import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { aiChatRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validate.js';
import type { AiGatewayService } from './aiGateway.service.js';

const aiQuerySchema = z.object({
  question: z.string().trim().min(2).max(500),
});

const aiChatSchema = z.object({
  question: z.string().trim().min(2).max(500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(800),
      }),
    )
    .max(6)
    .optional(),
  sessionId: z.string().trim().min(1).max(80).optional(),
});

export class AiGatewayController {
  constructor(private readonly service: AiGatewayService) {}

  getStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getStatus();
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

  postQuery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { question } = req.body as z.infer<typeof aiQuerySchema>;
      const data = await this.service.queryVerifiedContext(question);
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

  postChat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortController = new AbortController();
    req.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    try {
      const { question, history, sessionId } = req.body as z.infer<typeof aiChatSchema>;
      const clientKey = req.ip || 'anonymous-client';

      let headersSentForSse = false;
      const ensureSseHeaders = () => {
        if (headersSentForSse) return;
        headersSentForSse = true;
        res.status(200);
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
      };

      await this.service.streamChat({
        question,
        history,
        sessionId,
        clientKey,
        signal: abortController.signal,
        emit: (event) => {
          if (abortController.signal.aborted || res.writableEnded) return;
          ensureSseHeaders();
          res.write(`event: ${event.event}\ndata: ${JSON.stringify(event.data)}\n\n`);
        },
      });

      if (!res.writableEnded && headersSentForSse) {
        res.end();
      }
    } catch (error) {
      if (abortController.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      if (!res.headersSent) {
        next(error);
        return;
      }
      if (!res.writableEnded) {
        res.write(
          `event: error\ndata: ${JSON.stringify({ message: 'Stream interrupted safely.' })}\n\n`,
        );
        res.end();
      }
    }
  };
}

export function createAiGatewayRouter(controller: AiGatewayController): Router {
  const router = Router();
  router.get('/ai/status', controller.getStatus);
  router.post('/ai/query', validateRequest({ body: aiQuerySchema }), controller.postQuery);
  router.post(
    '/ai/chat',
    aiChatRateLimiter,
    validateRequest({ body: aiChatSchema }),
    controller.postChat,
  );
  return router;
}
