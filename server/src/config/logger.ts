import { env } from './env.js';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function writeLog(level: LogLevel, message: string, context?: Record<string, unknown>) {
  if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[env.LOG_LEVEL]) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'spider-os-api',
    message,
    ...(context ? { context } : {}),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else if (env.NODE_ENV !== 'test') {
    console.log(line);
  }
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) =>
    writeLog('debug', message, context),
  info: (message: string, context?: Record<string, unknown>) =>
    writeLog('info', message, context),
  warn: (message: string, context?: Record<string, unknown>) =>
    writeLog('warn', message, context),
  error: (message: string, context?: Record<string, unknown>) =>
    writeLog('error', message, context),
};
