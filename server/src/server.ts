import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectPostgres, disconnectPostgres } from './config/postgres.js';
import { connectRedis, disconnectRedis } from './config/redis.js';

async function bootstrap() {
  await Promise.all([connectDatabase(), connectPostgres(), connectRedis()]);

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info('SPIDER OS API listening', {
      port: env.PORT,
      environment: env.NODE_ENV,
    });
  });

  const shutdown = async (signal: NodeJS.Signals) => {
    logger.info(`Received ${signal}; shutting down gracefully`);
    server.close(async (closeErr) => {
      if (closeErr) {
        logger.error('Error closing HTTP server', { error: closeErr.message });
      }
      await Promise.all([disconnectDatabase(), disconnectPostgres(), disconnectRedis()]);
      process.exit(closeErr ? 1 : 0);
    });

    setTimeout(() => {
      logger.warn('Forced exit after shutdown timeout');
      process.exit(1);
    }, 8000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((error) => {
  logger.error('Failed to start SPIDER OS API', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
