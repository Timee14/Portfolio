import type { NextFunction, Request, Response } from 'express';
import type { PortfolioService } from './portfolio.service.js';

function sendSuccess(req: Request, res: Response, data: unknown, statusCode = 200): void {
  res.status(statusCode).json({
    success: true,
    data,
    meta: {
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    },
  });
}

export class PortfolioController {
  constructor(private readonly service: PortfolioService) {}

  getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getProfile();
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getProjects = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const data = await this.service.getProjects(category);
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getProjectBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getProjectBySlug(String(req.params.slug));
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getSkills = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const data = await this.service.getSkills(category);
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getExperience = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getExperience();
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getEducation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getEducation();
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };

  getAchievements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.service.getAchievements();
      sendSuccess(req, res, data);
    } catch (error) {
      next(error);
    }
  };
}
