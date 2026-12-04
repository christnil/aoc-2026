export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levelPriority: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function configuredLevel(): LogLevel | undefined {
  const value = process.env.LOG_LEVEL?.trim().toLowerCase();
  return value === 'debug' || value === 'info' || value === 'warn' || value === 'error'
    ? value
    : undefined;
}

function isEnabled(level: LogLevel): boolean {
  const minimumLevel = configuredLevel();
  return minimumLevel !== undefined && levelPriority[level] >= levelPriority[minimumLevel];
}

function log(level: LogLevel, ...args: unknown[]): void {
  if (!isEnabled(level)) return;
  console.error(`[${level}]`, ...args);
}

export const logger = {
  debug: (...args: unknown[]) => log('debug', ...args),
  info: (...args: unknown[]) => log('info', ...args),
  warn: (...args: unknown[]) => log('warn', ...args),
  error: (...args: unknown[]) => log('error', ...args),
  isEnabled,
};
