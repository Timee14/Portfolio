import type { IPortfolioRepository } from './portfolio.repository.js';
import { NotFoundError } from '../../middleware/errorHandler.js';

/**
 * Application service encapsulating portfolio read & filtering logic.
 */
export class PortfolioService {
  constructor(private readonly repository: IPortfolioRepository) {}

  async getProfile() {
    return this.repository.getProfile();
  }

  async getProjects(category?: string) {
    const projects = await this.repository.getProjects();
    if (!category) return projects;
    const normalized = category.trim().toLowerCase();
    return projects.filter((p) => p.category.toLowerCase().includes(normalized));
  }

  async getProjectBySlug(slug: string) {
    const project = await this.repository.getProjectBySlug(slug);
    if (!project) {
      throw new NotFoundError(`Project not found for slug: ${slug}`);
    }
    return project;
  }

  async getSkills(categoryId?: string) {
    const data = await this.repository.getSkills();
    if (!categoryId) return data;
    return {
      categories: data.categories.filter((c) => c.id === categoryId),
      skills: data.skills.filter((s) => s.categoryId === categoryId),
    };
  }

  async getExperience() {
    return this.repository.getExperience();
  }

  async getEducation() {
    return this.repository.getEducation();
  }

  async getAchievements() {
    return this.repository.getAchievements();
  }

  async upsertProject(project: import('../../data/verifiedPortfolioSeed.js').ProjectCaseStudy) {
    return this.repository.upsertProject(project);
  }
}
