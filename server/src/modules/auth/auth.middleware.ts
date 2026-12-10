import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { UnauthorizedError } from '../../middleware/errorHandler.js';
import { ForbiddenError, type AuthService } from './auth.service.js';
import type { UserRole } from './auth.types.js';

export const authLoginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many login attempts. Please wait 15 minutes before trying again.',
    },
  },
});

export function requireAuthMiddleware(authService: AuthService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.auth = authService.verifyAccessHeader(req.header('authorization'));
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireRoleMiddleware(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      return next(new UnauthorizedError('Authentication context missing'));
    }
    if (!allowedRoles.includes(req.auth.role)) {
      return next(new ForbiddenError('Administrator role required for this action'));
    }
    next();
  };
}
