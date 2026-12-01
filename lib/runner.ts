import { access, readFile } from 'node:fs/promises';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { DaySolution, SolutionValue } from './types.js';
import type { CliOptions } from './cli-args.js';

export class CliRunError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CliRunError';
  }
}

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

function isDaySolution(value: Record<string, unknown>): boolean {
  return typeof value.part1 === 'function' && typeof value.part2 === 'function';
}

export async function runDay(
  options: CliOptions,
  repositoryRoot: URL = new URL('../', import.meta.url),
  cwd = process.cwd(),
): Promise<string[]> {
  if (options.day === undefined) throw new CliRunError('A day is required to run a solution.');

  const dayLabel = String(options.day).padStart(2, '0');
  const dayDirectory = new URL(`days/day${dayLabel}/`, repositoryRoot);
  const implementationUrl = new URL('index.ts', dayDirectory);
  const implementationPath = fileURLToPath(implementationUrl);

  try {
    await access(implementationPath);
  } catch (error) {
    if (isMissingFile(error)) {
      throw new CliRunError(`No implementation found for day ${options.day}. Add ${`days/day${dayLabel}/index.ts`} first.`);
    }
    throw error;
  }

  const loaded = await import(pathToFileURL(implementationPath).href) as Record<string, unknown>;
  if (!isDaySolution(loaded)) {
    throw new CliRunError(`Day ${options.day} must export named part1 and part2 functions.`);
  }

  const inputPath = options.inputPath !== undefined
    ? (isAbsolute(options.inputPath) ? options.inputPath : resolve(cwd, options.inputPath))
    : fileURLToPath(new URL(options.example ? 'example.txt' : 'input.txt', dayDirectory));

  let raw: string;
  try {
    raw = await readFile(inputPath, 'utf8');
  } catch (error) {
    if (isMissingFile(error)) {
      const hint = options.inputPath === undefined
        ? 'Use --example or provide a path with --input PATH.'
        : 'Check the path or provide another with --input PATH.';
      throw new CliRunError(`Input file not found: ${inputPath}. ${hint}`);
    }
    throw error;
  }

  const solution = loaded as unknown as DaySolution;
  const output = [`Day ${dayLabel}`];
  if (options.part === '1' || options.part === 'both') {
    const answer: SolutionValue = await solution.part1(raw);
    output.push(`Part 1: ${answer}`);
  }
  if (options.part === '2' || options.part === 'both') {
    const answer: SolutionValue = await solution.part2(raw);
    output.push(`Part 2: ${answer}`);
  }
  return output;
}
