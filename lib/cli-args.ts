export type PartSelection = '1' | '2' | 'both';

export interface CliOptions {
  day?: number;
  part: PartSelection;
  example: boolean;
  inputPath?: string;
  help: boolean;
}

export class CliArgumentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CliArgumentError';
  }
}

function parseDay(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new CliArgumentError(`Invalid day "${value}". Day must be an integer from 1 to 25.`);
  }

  const day = Number(value);
  if (!Number.isSafeInteger(day) || day < 1 || day > 25) {
    throw new CliArgumentError(`Invalid day "${value}". Day must be an integer from 1 to 25.`);
  }

  return day;
}

export function parseArgs(args: string[], now: Date = new Date()): CliOptions {
  let positionalDay: number | undefined;
  let optionDay: number | undefined;
  let part: PartSelection = 'both';
  let partProvided = false;
  let example = false;
  let inputPath: string | undefined;
  let help = false;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--day' || arg === '-d') {
      if (optionDay !== undefined) throw new CliArgumentError('Day was specified more than once.');
      const value = args[index + 1];
      if (value === undefined || value.startsWith('-')) {
        throw new CliArgumentError(`Option ${arg} requires a day value.`);
      }
      optionDay = parseDay(value);
      index += 1;
    } else if (arg === '--part' || arg === '-p') {
      if (partProvided) throw new CliArgumentError('Part was specified more than once.');
      const value = args[index + 1];
      if (value === undefined || value.startsWith('-')) {
        throw new CliArgumentError(`Option ${arg} requires a value: 1, 2, or both.`);
      }
      if (value !== '1' && value !== '2' && value !== 'both') {
        throw new CliArgumentError(`Invalid part "${value}". Choose 1, 2, or both.`);
      }
      part = value;
      partProvided = true;
      index += 1;
    } else if (arg === '--example' || arg === '-e') {
      if (example) throw new CliArgumentError('Option --example was specified more than once.');
      example = true;
    } else if (arg === '--input' || arg === '-i') {
      if (inputPath !== undefined) throw new CliArgumentError('Input path was specified more than once.');
      const value = args[index + 1];
      if (value === undefined || value.startsWith('-')) {
        throw new CliArgumentError(`Option ${arg} requires a path.`);
      }
      inputPath = value;
      index += 1;
    } else if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg.startsWith('-')) {
      throw new CliArgumentError(`Unknown option "${arg}". Use --help to see available options.`);
    } else {
      if (positionalDay !== undefined) {
        throw new CliArgumentError(`Unexpected extra positional argument "${arg}".`);
      }
      positionalDay = parseDay(arg);
    }
  }

  if (positionalDay !== undefined && optionDay !== undefined) {
    throw new CliArgumentError('Specify the day either positionally or with --day, not both.');
  }
  if (example && inputPath !== undefined) {
    throw new CliArgumentError('Options --example and --input cannot be used together.');
  }

  const specifiedDay = positionalDay ?? optionDay;
  const day = specifiedDay ?? (help ? undefined : parseDay(String(now.getDate())));
  return { day, part, example, inputPath, help };
}
