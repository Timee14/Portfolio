import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { UnauthorizedError } from '../../middleware/errorHandler.js';

export class AuthService {
  getModuleStatus() {
    return {
      module: 'auth',
      strategy: 'bearer-token-scaffold',
      publicReadAccess: true,
    };
  }

  verifyBearerHeader(authHeader?: string): boolean {
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    const token = authHeader.slice('Bearer '.length).trim();
    return token.length >= 16;
  }
}

export function requireAuthMiddleware(authService: AuthService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!authService.verifyBearerHeader(req.header('authorization'))) {
      return next(new UnauthorizedError('Valid Bearer token required'));
    }
    next();
  };
}

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  router.get('/auth/status', (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: authService.getModuleStatus(),
      meta: {
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
      },
    });
  });
  return router;
}
