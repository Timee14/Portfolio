import mongoose from 'mongoose';
import {
  PORTFOLIO_DATA,
  type AchievementEntry,
  type EducationEntry,
  type ExperienceEntry,
  type PortfolioPayload,
  type ProfileData,
  type ProjectCaseStudy,
  type SkillCategory,
  type SkillNode,
} from '../../data/verifiedPortfolioSeed.js';
import { PortfolioModel } from './portfolio.model.js';

export interface IPortfolioRepository {
  getProfile(): Promise<ProfileData>;
  getProjects(): Promise<ProjectCaseStudy[]>;
  getProjectBySlug(slug: string): Promise<ProjectCaseStudy | null>;
  getSkills(): Promise<{ categories: SkillCategory[]; skills: SkillNode[] }>;
  getExperience(): Promise<ExperienceEntry[]>;
  getEducation(): Promise<EducationEntry[]>;
  getAchievements(): Promise<AchievementEntry[]>;
  seedSnapshot(payload: PortfolioPayload): Promise<void>;
}

/**
 * In-memory repository serving the verified resume dataset when MongoDB is not configured.
 */
export class StaticPortfolioRepository implements IPortfolioRepository {
  constructor(private readonly snapshot: PortfolioPayload = PORTFOLIO_DATA) {}

  async getProfile(): Promise<ProfileData> {
    return this.snapshot.profile;
  }

  async getProjects(): Promise<ProjectCaseStudy[]> {
    return this.snapshot.projects;
  }

  async getProjectBySlug(slug: string): Promise<ProjectCaseStudy | null> {
    return this.snapshot.projects.find((p) => p.slug === slug) ?? null;
  }

  async getSkills(): Promise<{ categories: SkillCategory[]; skills: SkillNode[] }> {
    return {
      categories: this.snapshot.skillCategories,
      skills: this.snapshot.skills,
    };
  }

  async getExperience(): Promise<ExperienceEntry[]> {
    return this.snapshot.experience;
  }

  async getEducation(): Promise<EducationEntry[]> {
    return this.snapshot.education;
  }

  async getAchievements(): Promise<AchievementEntry[]> {
    return this.snapshot.achievements;
  }

  async seedSnapshot(_payload: PortfolioPayload): Promise<void> {
    // No-op for static fallback repository.
  }
}

/**
 * MongoDB-backed repository with automatic fallback to StaticPortfolioRepository
 * whenever MongoDB is disconnected or unseeded.
 */
export class ResilientPortfolioRepository implements IPortfolioRepository {
  constructor(private readonly fallback: IPortfolioRepository = new StaticPortfolioRepository()) {}

  private async getActiveSnapshot(): Promise<PortfolioPayload> {
    if (mongoose.connection.readyState !== 1) {
      return PORTFOLIO_DATA;
    }

    const doc = await PortfolioModel.findOne({ snapshotKey: 'primary' }).lean<PortfolioPayload>();
    if (!doc) {
      return PORTFOLIO_DATA;
    }

    return {
      profile: doc.profile,
      skillCategories: doc.skillCategories,
      skills: doc.skills,
      projects: doc.projects,
      experience: doc.experience,
      education: doc.education,
      achievements: doc.achievements,
    };
  }

  async getProfile(): Promise<ProfileData> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getProfile();
    const snapshot = await this.getActiveSnapshot();
    return snapshot.profile;
  }

  async getProjects(): Promise<ProjectCaseStudy[]> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getProjects();
    const snapshot = await this.getActiveSnapshot();
    return snapshot.projects;
  }

  async getProjectBySlug(slug: string): Promise<ProjectCaseStudy | null> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getProjectBySlug(slug);
    const snapshot = await this.getActiveSnapshot();
    return snapshot.projects.find((p) => p.slug === slug) ?? null;
  }

  async getSkills(): Promise<{ categories: SkillCategory[]; skills: SkillNode[] }> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getSkills();
    const snapshot = await this.getActiveSnapshot();
    return {
      categories: snapshot.skillCategories,
      skills: snapshot.skills,
    };
  }

  async getExperience(): Promise<ExperienceEntry[]> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getExperience();
    const snapshot = await this.getActiveSnapshot();
    return snapshot.experience;
  }

  async getEducation(): Promise<EducationEntry[]> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getEducation();
    const snapshot = await this.getActiveSnapshot();
    return snapshot.education;
  }

  async getAchievements(): Promise<AchievementEntry[]> {
    if (mongoose.connection.readyState !== 1) return this.fallback.getAchievements();
    const snapshot = await this.getActiveSnapshot();
    return snapshot.achievements;
  }

  async seedSnapshot(payload: PortfolioPayload): Promise<void> {
    await PortfolioModel.findOneAndUpdate(
      { snapshotKey: 'primary' },
      { $set: { ...payload, snapshotKey: 'primary' } },
      { upsert: true, new: true },
    );
  }
}
