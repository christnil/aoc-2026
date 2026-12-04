import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { CliArgumentError, parseArgs } from '#lib/cli-args';

test('parses day selectors and supported options', () => {
  assert.deepEqual(parseArgs(['7', '--part', '1', '--example']), {
    day: 7, part: '1', example: true, inputPath: undefined, help: false,
  });
  assert.deepEqual(parseArgs(['-d', '8', '-p', '2', '-i', './mine.txt']), {
    day: 8, part: '2', example: false, inputPath: './mine.txt', help: false,
  });
});

test('defaults to the injected local date and rejects dates outside Advent days', () => {
  assert.equal(parseArgs([], new Date(2026, 11, 12)).day, 12);
  assert.throws(() => parseArgs([], new Date(2026, 10, 30)), /day "30".*1 to 25/i);
  assert.throws(() => parseArgs([], new Date(2026, 0, 0)), /day "31".*1 to 25/i);
});

test('help needs no default day', () => {
  assert.deepEqual(parseArgs(['--help'], new Date(2026, 10, 30)), {
    day: undefined, part: 'both', example: false, inputPath: undefined, help: true,
  });
});

test('rejects malformed, conflicting, missing, and unknown arguments', () => {
  const invalidCases = [
    ['1foo'], ['1.5'], ['0'], ['26'], ['1', '--day', '2'], ['1', '2'],
    ['--day'], ['--day', '--example'], ['--part'], ['--part', '3'],
    ['--input'], ['--example', '--input', 'x'], ['--unknown'], ['-x'],
  ];

  for (const args of invalidCases) {
    assert.throws(() => parseArgs(args), CliArgumentError, `expected rejection: ${args.join(' ')}`);
  }
});
