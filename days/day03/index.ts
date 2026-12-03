import * as parsers from "../../lib/parsers.js";

const TREE = "#";
const DIRT = ".";

const isTree = (x: string) => x === TREE;

export function part1(raw: string): number {
  const grid = parsers.grid(raw);
  let squares = 0;
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === TREE) {
        for (let k = j + 1; k < grid[i].length; k++) {
          const size = k - j;
          if (
            i + size < grid.length &&
            isTree(grid[i][j + size]) &&
            isTree(grid[i + size][j + size]) &&
            isTree(grid[i + size][j])
          ) {
            squares++;
          }
        }
      }
    }
  }
  return squares;
}

const vecAdd = (x: number[], y: number[]) => x.map((xElem, i) => xElem + y[i]);

const multiply = (A: number[][], x: number[]) =>
  A.map((v) => v.reduce((acc, curr, i) => acc + curr * x[i], 0));

const rotate2d = (x: number[]) =>
  multiply(
    [
      [0, -1],
      [1, 0],
    ],
    x,
  );

const getVector = (from: number[], to: number[]) =>
  to.map((x, i) => x - from[i]);

const isGridPositionTree = (x: number[], grid: string[][]) =>
  x[0] >= 0 && x[0] < grid.length && grid[x[0]][x[1]] == TREE;

export function part2(raw: string): number {
  const grid = parsers.grid(raw);
  let squares = 0;
  const trees: [number, number][] = [];
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === TREE) {
        trees.push([i, j]);
      }
    }
  }

  trees.forEach((p1, i) => {
    trees.forEach((p2, j) => {
      if (i === j) return;
      const v = getVector(p1, p2);
      const v1 = rotate2d(v);
      const p3 = vecAdd(p2, v1);
      if (!isGridPositionTree(p3, grid)) return;
      const v2 = rotate2d(v1);
      const p4 = vecAdd(p3, v2);
      if (!isGridPositionTree(p4, grid)) return;
      squares++;
    });
  });

  return squares / 4;
}
