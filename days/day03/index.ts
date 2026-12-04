import * as parsers from "../../lib/parsers.js";
import * as linalg from "../../lib/linalg.js";
import * as grid from "../../lib/grid.js";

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

const isGridPositionTree = (x: number[], g: string[][]) =>
  grid.get(g, x) === TREE;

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
      const v = linalg.getVector(p1, p2);
      const v1 = linalg.rotateClockwise2D(v);
      const p3 = linalg.add(p2, v1);
      if (!isGridPositionTree(p3, grid)) return;
      const v2 = linalg.rotateClockwise2D(v1);
      const p4 = linalg.add(p3, v2);
      if (!isGridPositionTree(p4, grid)) return;
      squares++;
    });
  });

  return squares / 4;
}
