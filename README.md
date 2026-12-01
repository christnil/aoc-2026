# Advent of Code 2026

Requires Node.js 22 or newer. Install dependencies with `npm ci`.

```sh
npm start --                 # today's local calendar day, both parts
npm start -- 1               # explicit day
npm start -- --day 1 --part 1
npm start -- 1 --example
npm start -- 1 --input /path/to/input.txt
```

Solutions live in `days/dayNN/index.ts`, with `example.txt` and a private,
gitignored `input.txt` beside each solution. To add a day, create its directory
and export named, typed `part1` and `part2` functions matching
`DaySolution` in `lib/types.ts`. Both functions receive the original input as a
raw string; parsing helpers in `lib/parsers.ts` provide common interpretations
without changing that input. The day 1 implementation is only a dummy example,
not an actual Advent of Code solution.

Copy an example to `input.txt` or paste your personal puzzle input there. Keep
personal inputs private; `days/*/input.txt` is gitignored. Run `npm run check`
for typechecking and tests.
