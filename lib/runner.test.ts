import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'bun:test';
import { CliRunError, runDay } from '#lib/runner';
import type { CliOptions } from '#lib/cli-args';

const solutionSource = `
export const part1 = (input: string) => \`part1:\${input}\`;
export const part2 = (input: string) => \`part2:\${input}\`;
`;

function runnerOptions(overrides: Partial<CliOptions> = {}): CliOptions {
  return { day: 1, part: 'both', example: true, help: false, ...overrides };
}

async function withFixture(
  files: Record<string, string>,
  run: (repositoryRoot: URL, rootPath: string) => Promise<void>,
  directories: string[] = [],
): Promise<void> {
  const rootPath = await mkdtemp(join(tmpdir(), 'aoc26-runner-'));
  try {
    const dayPath = join(rootPath, 'days', 'day01');
    await mkdir(dayPath, { recursive: true });
    await writeFile(join(dayPath, 'index.ts'), solutionSource, 'utf8');
    for (const directory of directories) {
      await mkdir(join(dayPath, directory), { recursive: true });
    }
    for (const [file, contents] of Object.entries(files)) {
      await writeFile(join(dayPath, file), contents, 'utf8');
    }
    await run(pathToFileURL(`${rootPath}/`), rootPath);
  } finally {
    await rm(rootPath, { recursive: true, force: true });
  }
}

test('uses distinct example inputs for both parts', async () => {
  await withFixture({
    'example.txt': 'first-example',
    'example2.txt': 'second-example',
  }, async (repositoryRoot) => {
    assert.deepEqual(await runDay(runnerOptions(), repositoryRoot), [
      'Day 01', 'Part 1: part1:first-example', 'Part 2: part2:second-example',
    ]);
  });
});

test('falls back to example.txt when example2.txt is missing', async () => {
  await withFixture({ 'example.txt': 'shared-example' }, async (repositoryRoot) => {
    assert.deepEqual(await runDay(runnerOptions({ part: '2' }), repositoryRoot), [
      'Day 01', 'Part 2: part2:shared-example',
    ]);
  });
});

test('runs part 2 when only example2.txt exists', async () => {
  await withFixture({ 'example2.txt': 'second-only' }, async (repositoryRoot) => {
    assert.deepEqual(await runDay(runnerOptions({ part: '2' }), repositoryRoot), [
      'Day 01', 'Part 2: part2:second-only',
    ]);
  });
});

test('part 1 reads example.txt and does not use example2.txt', async () => {
  await withFixture({
    'example.txt': 'first-example',
    'example2.txt': 'second-example',
  }, async (repositoryRoot) => {
    assert.deepEqual(await runDay(runnerOptions({ part: '1' }), repositoryRoot), [
      'Day 01', 'Part 1: part1:first-example',
    ]);
  });
});

test('accepts an empty example2.txt as a valid part 2 input', async () => {
  await withFixture({
    'example.txt': 'first-example',
    'example2.txt': '',
  }, async (repositoryRoot) => {
    assert.deepEqual(await runDay(runnerOptions({ part: '2' }), repositoryRoot), [
      'Day 01', 'Part 2: part2:',
    ]);
  });
});

test('real and custom input modes keep one input for both parts', async () => {
  await withFixture({
    'input.txt': 'real-input',
    'example.txt': 'example-input',
    'example2.txt': 'second-example',
    'custom.txt': 'custom-input',
  }, async (repositoryRoot, rootPath) => {
    assert.deepEqual(await runDay(runnerOptions({ example: false }), repositoryRoot), [
      'Day 01', 'Part 1: part1:real-input', 'Part 2: part2:real-input',
    ]);
    assert.deepEqual(await runDay(runnerOptions({ example: false, inputPath: 'days/day01/custom.txt' }), repositoryRoot, rootPath), [
      'Day 01', 'Part 1: part1:custom-input', 'Part 2: part2:custom-input',
    ]);
  });
});

test('reports a useful missing-input error when both example files are missing', async () => {
  await withFixture({}, async (repositoryRoot) => {
    await assert.rejects(
      runDay(runnerOptions(), repositoryRoot),
      (error: unknown) => error instanceof CliRunError
        && /Input file not found:.*example\.txt.*--example/.test(error.message),
    );
  });
});

test('does not fall back when example2.txt exists but cannot be read as a file', async () => {
  await withFixture({}, async (repositoryRoot) => {
    await assert.rejects(
      runDay(runnerOptions({ part: '2' }), repositoryRoot),
      (error: unknown) => typeof error === 'object' && error !== null
        && 'code' in error && error.code === 'EISDIR',
    );
  }, ['example2.txt']);
});
