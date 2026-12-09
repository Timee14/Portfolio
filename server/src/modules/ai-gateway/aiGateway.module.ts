import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate.js';
import type { PortfolioService } from '../portfolio/portfolio.service.js';

const aiQuerySchema = z.object({
  question: z.string().trim().min(3).max(500),
});

export class AiGatewayService {
  constructor(private readonly portfolioService: PortfolioService) {}

  getStatus() {
    return {
      module: 'ai-gateway',
      providerConfigured: Boolean(process.env.OPENAI_API_KEY),
      mode: process.env.OPENAI_API_KEY ? 'live-llm' : 'verified-context-only',
    };
  }

  async queryVerifiedContext(question: string) {
    const [profile, projects] = await Promise.all([
      this.portfolioService.getProfile(),
      this.portfolioService.getProjects(),
    ]);

    return {
      question,
      mode: this.getStatus().mode,
      answer: `${profile.name} (${profile.title}) is available for ${profile.availability.toLowerCase()}. Featured verified projects include ${projects.map((p) => p.title).join(', ')}.`,
      sources: projects.map((p) => p.slug),
    };
  }
}

export class AiGatewayController {
  constructor(private readonly service: AiGatewayService) {}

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
}

export function createAiGatewayRouter(controller: AiGatewayController): Router {
  const router = Router();
  router.get('/ai/status', controller.getStatus);
  router.post('/ai/query', validateRequest({ body: aiQuerySchema }), controller.postQuery);
  return router;
}
