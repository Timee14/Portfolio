import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthService,
} from '../auth/auth.module.js';
import type { ContactService } from '../contact/contact.module.js';
import type { MonitoringService } from '../monitoring/monitoring.module.js';
import type { PortfolioService } from '../portfolio/portfolio.service.js';

const messageStatusSchema = z.object({
  status: z.enum(['new', 'read', 'archived', 'spam']),
});

const signalIdParamSchema = z.object({
  id: z.string().uuid(),
});

const projectSlugParamSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(100),
});

const adminProjectUpdateSchema = z.object({
  title: z.string().trim().min(3).max(140).optional(),
  subtitle: z.string().trim().min(5).max(240).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  problemStatement: z.string().trim().min(10).max(1000).optional(),
  technicalSolution: z.string().trim().min(10).max(1000).optional(),
  liveDemoUrl: z.string().url().nullable().optional(),
  githubUrl: z.string().url().nullable().optional(),
});

export function createAdminRouter(params: {
  authService: AuthService;
  contactService: ContactService;
  portfolioService: PortfolioService;
  monitoringService?: MonitoringService;
}): Router {
  const { authService, contactService, portfolioService, monitoringService } = params;
  const router = Router();

  // Strictly protect all /admin/* endpoints with JWT Bearer auth + Admin RBAC
  router.use('/admin', requireAuthMiddleware(authService), requireRoleMiddleware('admin'));

  router.get('/admin/messages', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const messages = await contactService.listSignalsForAdmin();
      res.status(200).json({
        success: true,
        data: messages,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
          count: messages.length,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    '/admin/messages/:id',
    validateRequest({ params: signalIdParamSchema, body: messageStatusSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { status } = req.body as z.infer<typeof messageStatusSchema>;
        const updated = await contactService.updateSignalStatusForAdmin(
          String(req.params.id),
          status,
        );
        res.status(200).json({
          success: true,
          data: updated,
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    '/admin/messages/:id',
    validateRequest({ params: signalIdParamSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const deleted = await contactService.deleteSignalForAdmin(String(req.params.id));
        res.status(200).json({
          success: true,
          data: deleted,
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.get('/admin/projects', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projects = await portfolioService.getProjects();
      res.status(200).json({
        success: true,
        data: projects,
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
          count: projects.length,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    '/admin/projects/:slug',
    validateRequest({ params: projectSlugParamSchema, body: adminProjectUpdateSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const existing = await portfolioService.getProjectBySlug(String(req.params.slug));
        const patch = req.body as z.infer<typeof adminProjectUpdateSchema>;
        const updated = await portfolioService.upsertProject({
          ...existing,
          ...patch,
        });
        res.status(200).json({
          success: true,
          data: updated,
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.get('/admin/telemetry', async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!monitoringService) {
        res.status(503).json({
          success: false,
          error: { code: 'TELEMETRY_UNAVAILABLE', message: 'Monitoring service not attached' },
        });
        return;
      }
      const data = await monitoringService.getAdminDetailedTelemetry();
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
  });

  return router;
}
