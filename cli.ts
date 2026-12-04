import { pathToFileURL } from 'node:url';
import { parseArgs, CliArgumentError } from '#lib/cli-args';
import { runDay, CliRunError } from '#lib/runner';

export const usage = `Usage: ./aoc [day] [options]

Run an Advent of Code solution (default day is today's local date).

Options:
  -d, --day DAY       Select a day (1-25); alternative to positional day
  -p, --part PART     Run 1, 2, or both (default: both)
  -e, --example       Read example.txt for part 1; part 2 uses example2.txt when present
  -i, --input PATH    Read a custom input file (relative to current directory)
  -h, --help          Show this help`;

export async function main(args = process.argv.slice(2)): Promise<number> {
  try {
    const options = parseArgs(args);
    if (options.help) {
      console.log(usage);
      return 0;
    }

    const lines = await runDay(options, new URL('./', import.meta.url));
    console.log(lines.join('\n'));
    return 0;
  } catch (error) {
    if (error instanceof CliArgumentError || error instanceof CliRunError) {
      console.error(`Error: ${error.message}`);
    } else if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    } else {
      console.error('Error: An unexpected error occurred.');
    }
    return 1;
  }
}

const invokedPath = process.argv[1];
if (invokedPath && import.meta.url === pathToFileURL(invokedPath).href) {
  process.exitCode = await main();
}
