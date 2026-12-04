# Advent of Code 2026

Requires Bun 1.2.12 or newer. Install dependencies with `bun install`.

```sh
./aoc                        # today's local calendar day, both parts
./aoc 1                      # explicit day
./aoc --day 1 --part 1
./aoc 1 --example
./aoc 1 --input /path/to/input.txt
```

Solutions live in `days/dayNN/index.ts`, with `example.txt`, an optional
`example2.txt`, and a private, gitignored `input.txt` beside each solution. With
`--example`, part 1 reads `example.txt` and part 2 reads `example2.txt` when it
exists, falling back to `example.txt` only when `example2.txt` is missing. When
running both parts, each receives its own selected example input. Real runs and
`--input` continue to use one input for both parts. To add a day, create its directory
and export named, typed `part1` and `part2` functions matching
`DaySolution` in `lib/types.ts`. Both functions receive the original input as a
raw string; parsing helpers in `lib/parsers.ts` provide common interpretations
without changing that input.

TypeScript files run directly with Bun. Use extensionless `#lib/*` imports for
shared library modules (for example, `import { numbers } from "#lib/parsers"`);
the package import map is also used by editors and TypeScript. For other local
TypeScript files, include the `.ts` extension (for example,
`import { part2 } from "./index.ts"`). Run `bun run typecheck` to check types.

Copy an example to `input.txt` or paste your personal puzzle input there. Keep
personal inputs private; `days/*/input.txt` is gitignored. Run `bun run check`
for typechecking and tests.

## Logging

Import the shared logger from a solution or other TypeScript file:

```ts
import { logger } from '#lib/logger';

logger.debug('parsed input', data);
```

Logging is disabled by default. Set `LOG_LEVEL` to `debug`, `info`, `warn`, or
`error` to enable that level and more severe levels. For example:

Logs are written to stderr, leaving stdout available for answers.

```sh
LOG_LEVEL=debug ./aoc 3 --example
```

JavaScript evaluates function arguments even when a log level is disabled. Guard
expensive diagnostic work with `logger.isEnabled('debug')` when needed:

```ts
if (logger.isEnabled('debug')) {
  logger.debug('expensive details', buildDebugDetails());
}
```
