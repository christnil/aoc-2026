import * as parsers from "../../lib/parsers.js";

export function part1(raw: string): number {
  return parsers
    .lines(raw)
    .map((line) => {
      for (let i = 1; i < line.length; i++) {
        const limit: string[] = [];
        let valid = true;
        for (let j = 0; j < line.length; j++) {
          if (line[j] === "?") continue;
          const pos = j % i;
          if (!limit[pos]) limit[pos] = line[j];
          if (line[j] !== limit[pos]) {
            valid = false;
            break;
          }
        }
        if (valid) return i;
      }
      return line.length;
    })
    .reduce((acc, curr) => acc + curr, 0);
}

export function part2(raw: string): number {
  const line = parsers.lines(raw).join("");
  for (let i = 1; i < line.length; i++) {
    const limit: string[] = [];
    let valid = true;
    for (let j = 0; j < line.length; j++) {
      if (line[j] === "?") continue;
      const pos = j % i;
      if (!limit[pos]) limit[pos] = line[j];
      if (line[j] !== limit[pos]) {
        valid = false;
        break;
      }
    }
    if (valid) return i;
  }
  return line.length;
}
