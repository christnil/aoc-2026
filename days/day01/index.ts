import { product, sum } from "../../lib/algorithms.js";
import { numbers } from "../../lib/parsers.js";

type Counts = Record<number, number>;

export function part1(raw: string): number {
  const numRows = numbers(raw);
  const counts = numRows.reduce<Counts>((acc, cur) => {
    if (acc[cur]) return { ...acc, [cur]: acc[cur] + 1 };
    return { ...acc, [cur]: 1 };
  }, {});
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map((a) => parseInt(a[0], 10))
    .reduce((a, b) => a * b, 1);
}
export function part2(raw: string): number {
  const numRows = numbers(raw);
  const counts = numRows.reduce<Counts>((acc, cur) => {
    if (acc[cur]) return { ...acc, [cur]: acc[cur] + 1 };
    return { ...acc, [cur]: 1 };
  }, {});
  return Object.entries(counts)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map((a) => parseInt(a[0], 10))
    .reduce((a, b) => a * b, 1);
}
