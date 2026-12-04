import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'bun:test';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const cliPath = join(repositoryRoot, 'cli.ts');
const executablePath = join(repositoryRoot, 'aoc');

function runCli(args: string[], cwd = repositoryRoot) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

function runExecutable(args: string[], cwd = repositoryRoot) {
  return spawnSync(executablePath, args, {
    cwd,
    encoding: 'utf8',
  });
}

test('runs day 3 example and formats both answers', () => {
  const result = runCli(['3', '--example']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'Day 03\nPart 1: 0\nPart 2: 1\n');
});

test('supports selecting one part', () => {
  const result = runCli(['--day', '3', '--part', '2', '--example']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'Day 03\nPart 2: 1\n');
});

test('reads custom input relative to invocation cwd', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'aoc26-cli-'));
  try {
    await writeFile(join(cwd, 'custom.txt'), '##\n##\n', 'utf8');
    const result = runCli(['3', '--part', '1', '--input', 'custom.txt'], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'Day 03\nPart 1: 1\n');
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test('resolves default example paths from the CLI location, not invocation cwd', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'aoc26-cli-cwd-'));
  try {
    const result = runCli(['3', '--example'], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'Day 03\nPart 1: 0\nPart 2: 1\n');
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test('executable runs from outside the repository', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'aoc26-executable-'));
  try {
    const result = runExecutable(['3', '--example'], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'Day 03\nPart 1: 0\nPart 2: 1\n');
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test('reports a missing input with a useful hint', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'aoc26-missing-input-'));
  try {
    const result = runCli(['3', '--input', 'absent.txt'], cwd);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Input file not found:.*absent\.txt.*--input PATH/s);
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test('reports a missing implementation without a stack trace', () => {
  const result = runCli(['25', '--example']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /No implementation found for day 25/);
  assert.doesNotMatch(result.stderr, / at .*\(/);
});

test('help succeeds without loading a day or input', () => {
  const result = runCli(['--help']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Usage: \.\/aoc/);
});
