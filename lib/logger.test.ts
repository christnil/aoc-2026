import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { logger, type LogLevel } from '#lib/logger';

function captureLogs(logLevel: string | undefined, run: (calls: unknown[][]) => void): void {
  const previousLogLevel = process.env.LOG_LEVEL;
  const previousConsoleError = console.error;
  const calls: unknown[][] = [];

  if (logLevel === undefined) {
    delete process.env.LOG_LEVEL;
  } else {
    process.env.LOG_LEVEL = logLevel;
  }

  console.error = (...args: unknown[]) => calls.push(args);

  try {
    run(calls);
  } finally {
    console.error = previousConsoleError;
    if (previousLogLevel === undefined) {
      delete process.env.LOG_LEVEL;
    } else {
      process.env.LOG_LEVEL = previousLogLevel;
    }
  }
}

test('is silent by default, including error logs', () => {
  captureLogs(undefined, (calls) => {
    assert.deepEqual(
      (['debug', 'info', 'warn', 'error'] satisfies LogLevel[]).map((level) => logger.isEnabled(level)),
      [false, false, false, false],
    );
    logger.error('must stay silent');
    assert.deepEqual(calls, []);
  });
});

test('enables each severity and all more severe levels at its threshold', () => {
  const cases = [
    { configured: 'debug', enabled: [true, true, true, true] },
    { configured: 'info', enabled: [false, true, true, true] },
    { configured: 'warn', enabled: [false, false, true, true] },
    { configured: 'error', enabled: [false, false, false, true] },
  ];
  const levels = ['debug', 'info', 'warn', 'error'] as const;

  for (const { configured, enabled } of cases) {
    captureLogs(configured, (calls) => {
      assert.deepEqual(levels.map((level) => logger.isEnabled(level)), enabled);
      for (const level of levels) logger[level](`${level} message`);
      assert.deepEqual(calls, levels.flatMap((level, index) => (
        enabled[index] ? [[`[${level}]`, `${level} message`]] : []
      )));
    });
  }
});

test('accepts trimmed case-insensitive values and disables invalid or off values', () => {
  captureLogs('  WaRn  ', (calls) => {
    assert.equal(logger.isEnabled('warn'), true);
    assert.equal(logger.isEnabled('error'), true);
    assert.equal(logger.isEnabled('debug'), false);
    logger.warn('enabled');
    assert.equal(calls.length, 1);
  });

  for (const value of ['', 'off', ' OFF ', 'verbose', 'warning']) {
    captureLogs(value, (calls) => {
      assert.equal(logger.isEnabled('debug'), false);
      assert.equal(logger.isEnabled('error'), false);
      logger.error('disabled');
      assert.deepEqual(calls, []);
    });
  }
});

test('reads LOG_LEVEL at call time and forwards arbitrary arguments unchanged', () => {
  captureLogs('off', (calls) => {
    const data = { answer: 42 };
    const error = new Error('example');
    assert.equal(logger.isEnabled('debug'), false);

    process.env.LOG_LEVEL = 'debug';
    assert.equal(logger.isEnabled('debug'), true);
    logger.debug('details', data, error, 7, null);

    assert.deepEqual(calls, [['[debug]', 'details', data, error, 7, null]]);
  });
});
