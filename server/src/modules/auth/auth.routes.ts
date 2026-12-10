import express, { type NextFunction, type Request, type Response, Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../middleware/errorHandler.js';
import { validateRequest } from '../../middleware/validate.js';
import { parseCookies } from './auth.crypto.js';
import {
  authLoginRateLimiter,
  requireAuthMiddleware,
  requireRoleMiddleware,
} from './auth.middleware.js';
import { REFRESH_COOKIE_NAME, type AuthService } from './auth.service.js';

const loginBodySchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(6).max(200),
});

function setRefreshCookie(res: Response, token: string, maxAgeSec: number): void {
  const attributes = [
    `${REFRESH_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/v1/auth',
    `Max-Age=${maxAgeSec}`,
  ];
  if (env.NODE_ENV === 'production') {
    attributes.push('Secure');
  }
  res.setHeader('Set-Cookie', attributes.join('; '));
}

function clearRefreshCookie(res: Response): void {
  const attributes = [
    `${REFRESH_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/v1/auth',
    'Max-Age=0',
  ];
  if (env.NODE_ENV === 'production') {
    attributes.push('Secure');
  }
  res.setHeader('Set-Cookie', attributes.join('; '));
}

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const authJsonLimit = express.json({ limit: '16kb' });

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

  router.post(
    '/auth/login',
    authJsonLimit,
    authLoginRateLimiter,
    validateRequest({ body: loginBodySchema }),
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const { email, password } = req.body as z.infer<typeof loginBodySchema>;
        const result = await authService.login(email, password);
        setRefreshCookie(res, result.refreshToken, authService.refreshTtlSec);

        res.status(200).json({
          success: true,
          data: {
            accessToken: result.accessToken,
            expiresIn: result.expiresIn,
            user: result.user,
          },
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/auth/refresh',
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const cookies = parseCookies(req.header('cookie'));
        const refreshToken = cookies[REFRESH_COOKIE_NAME];
        if (!refreshToken) {
          throw new UnauthorizedError('Refresh cookie missing');
        }
        const rotated = await authService.rotateRefreshToken(refreshToken);
        setRefreshCookie(res, rotated.refreshToken, authService.refreshTtlSec);

        res.status(200).json({
          success: true,
          data: {
            accessToken: rotated.accessToken,
            expiresIn: rotated.expiresIn,
            user: rotated.user,
          },
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/auth/logout',
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const cookies = parseCookies(req.header('cookie'));
        await authService.logout(cookies[REFRESH_COOKIE_NAME]);
        clearRefreshCookie(res);

        res.status(200).json({
          success: true,
          data: { loggedOut: true },
          meta: {
            requestId: req.requestId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (err) {
        next(err);
      }
    },
  );

  router.get(
    '/auth/me',
    requireAuthMiddleware(authService),
    requireRoleMiddleware('admin'),
    (req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        data: {
          email: req.auth?.sub,
          role: req.auth?.role,
          expiresAt: req.auth?.exp,
        },
        meta: {
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        },
      });
    },
  );

  return router;
}
