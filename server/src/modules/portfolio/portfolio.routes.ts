import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate.js';
import type { PortfolioController } from './portfolio.controller.js';

const slugParamsSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase alphanumeric characters and hyphens only'),
});

const optionalCategoryQuery = z.object({
  category: z.string().max(60).optional(),
});

export function createPortfolioRouter(controller: PortfolioController): Router {
  const router = Router();

  router.get('/profile', controller.getProfile);
  router.get(
    '/projects',
    validateRequest({ query: optionalCategoryQuery }),
    controller.getProjects,
  );
  router.get(
    '/projects/:slug',
    validateRequest({ params: slugParamsSchema }),
    controller.getProjectBySlug,
  );
  router.get(
    '/skills',
    validateRequest({ query: optionalCategoryQuery }),
    controller.getSkills,
  );
  router.get('/experience', controller.getExperience);
  router.get('/education', controller.getEducation);
  router.get('/achievements', controller.getAchievements);

  return router;
}
