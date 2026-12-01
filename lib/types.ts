export type SolutionValue = string | number | bigint;

export interface DaySolution {
  part1(raw: string): SolutionValue | Promise<SolutionValue>;
  part2(raw: string): SolutionValue | Promise<SolutionValue>;
}
