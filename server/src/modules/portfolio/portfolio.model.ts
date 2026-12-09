import mongoose, { Schema } from 'mongoose';
import type { PortfolioPayload } from '../../data/verifiedPortfolioSeed.js';

export interface PortfolioDocument extends PortfolioPayload {
  snapshotKey: string;
  updatedAt: Date;
}

const portfolioSnapshotSchema = new Schema<PortfolioDocument>(
  {
    snapshotKey: { type: String, required: true, unique: true, default: 'primary' },
    profile: { type: Schema.Types.Mixed, required: true },
    skillCategories: { type: Schema.Types.Mixed, required: true },
    skills: { type: Schema.Types.Mixed, required: true },
    projects: { type: Schema.Types.Mixed, required: true },
    experience: { type: Schema.Types.Mixed, required: true },
    education: { type: Schema.Types.Mixed, required: true },
    achievements: { type: Schema.Types.Mixed, required: true },
  },
  {
    timestamps: true,
    collection: 'portfolio_snapshots',
  },
);

export const PortfolioModel =
  (mongoose.models.PortfolioSnapshot as mongoose.Model<PortfolioDocument> | undefined) ??
  mongoose.model<PortfolioDocument>('PortfolioSnapshot', portfolioSnapshotSchema);
