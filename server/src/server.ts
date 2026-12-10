import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectPostgres, disconnectPostgres } from './config/postgres.js';
import { connectRedis, disconnectRedis } from './config/redis.js';

export interface ServerLifecycleDeps {
  port?: number;
  connectDb?: () => Promise<unknown>;
  disconnectDb?: () => Promise<unknown>;
  connectPg?: () => Promise<unknown>;
  disconnectPg?: () => Promise<unknown>;
  connectCache?: () => Promise<unknown>;
  disconnectCache?: () => Promise<unknown>;
}

export async function startServerWithLifecycle(deps: ServerLifecycleDeps = {}) {
  await Promise.all([
    (deps.connectDb ?? connectDatabase)(),
    (deps.connectPg ?? connectPostgres)(),
    (deps.connectCache ?? connectRedis)(),
  ]);

  const app = createApp();
  const listenPort = deps.port ?? env.PORT;

  const server: Server = await new Promise((resolve) => {
    const srv = app.listen(listenPort, () => {
      logger.info('SPIDER OS API listening', {
        port: listenPort,
        environment: env.NODE_ENV,
      });
      resolve(srv);
    });
    // Align reverse-proxy keep-alive & header timeouts to avoid 502 resets
    srv.keepAliveTimeout = 65000;
    srv.headersTimeout = 66000;
  });

  const gracefulShutdown = async (signal: NodeJS.Signals | 'TEST_SHUTDOWN'): Promise<void> => {
    logger.info(`Received ${signal}; shutting down gracefully`);
    await new Promise<void>((resolve, reject) => {
      const forceTimer = setTimeout(() => {
        logger.warn('Forced exit after shutdown timeout');
        resolve();
      }, 8000);
      forceTimer.unref();

      server.close(async (closeErr) => {
        clearTimeout(forceTimer);
        await Promise.all([
          (deps.disconnectDb ?? disconnectDatabase)(),
          (deps.disconnectPg ?? disconnectPostgres)(),
          (deps.disconnectCache ?? disconnectRedis)(),
        ]);
        if (closeErr) {
          logger.error('Error closing HTTP server', { error: closeErr.message });
          reject(closeErr);
          return;
        }
        resolve();
      });
    });
  };

  return { app, server, gracefulShutdown };
}

async function bootstrap() {
  const { gracefulShutdown } = await startServerWithLifecycle();

  const onSignal = (signal: NodeJS.Signals) => {
    gracefulShutdown(signal)
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  };

  process.on('SIGTERM', () => onSignal('SIGTERM'));
  process.on('SIGINT', () => onSignal('SIGINT'));
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainEntry) {
  bootstrap().catch((error) => {
    logger.error('Failed to start SPIDER OS API', {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  });
}
