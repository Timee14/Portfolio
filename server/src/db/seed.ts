import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { logger } from '../config/logger.js';
import { PORTFOLIO_DATA } from '../data/verifiedPortfolioSeed.js';
import { ResilientPortfolioRepository } from '../modules/portfolio/portfolio.repository.js';

async function runSeed() {
  const dbState = await connectDatabase();
  if (dbState !== 'connected') {
    logger.warn('Skipping MongoDB seed write because MONGODB_URI is unset or unreachable');
    return;
  }

  const repo = new ResilientPortfolioRepository();
  await repo.seedSnapshot(PORTFOLIO_DATA);
  logger.info('Seeded MongoDB portfolio_snapshots with verified resume data');
  await disconnectDatabase();
}

runSeed().catch((error) => {
  logger.error('Seed failed', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
