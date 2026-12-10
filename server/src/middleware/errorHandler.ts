import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, details?: unknown) {
    super(404, 'RESOURCE_NOT_FOUND', message, details);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: unknown) {
    super(409, 'DUPLICATE_SUBMISSION', message, details);
  }
}

export class UnprocessableEntityError extends AppError {
  constructor(message: string, details?: unknown) {
    super(422, 'SCORE_VALIDATION_FAILED', message, details);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(code: string, message: string, details?: unknown) {
    super(429, code, message, details);
  }
}

export class GuardrailError extends AppError {
  constructor(code: string, message: string, details?: unknown) {
    super(400, code, message, details);
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: Error & { status?: number; statusCode?: number; type?: string },
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const isTooLarge = err.type === 'entity.too.large' || err.status === 413 || err.statusCode === 413;
  const statusCode = err instanceof AppError ? err.statusCode : isTooLarge ? 413 : 500;
  const code =
    err instanceof AppError
      ? err.code
      : isTooLarge
        ? 'PAYLOAD_TOO_LARGE'
        : 'INTERNAL_SERVER_ERROR';
  const details = err instanceof AppError ? err.details : undefined;

  if (statusCode >= 500) {
    logger.error('Unhandled server error', {
      requestId: req.requestId,
      error: err.message,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message: statusCode >= 500 ? 'An unexpected server error occurred' : err.message,
      ...(details !== undefined ? { details } : {}),
    },
    meta: {
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    },
  });
}
