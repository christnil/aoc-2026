import { flood } from "#lib/graph";
import {
  add,
  elementwiseProduct,
  getVector,
  multiply,
  rotateCounterClockwise2D,
} from "#lib/linalg";
import { lines } from "#lib/parsers";

type Adjacency = Map<number, Set<number>>;
type Grid = number[][];

const parseAdjacency = (raw: string): Adjacency => {
  const adj: Adjacency = new Map();
  const link = (a: number, b: number) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };

  for (const line of lines(raw)) {
    const [id, rest] = line.split("-");
    const from = Number(id);
    for (const to of rest.split(",").map(Number)) {
      link(from, to);
      link(to, from);
    }
  }
  return adj;
};

const nodesWithDegree = (adj: Adjacency, degree: number): number[] =>
  [...adj].filter(([, ns]) => ns.size === degree).map(([id]) => id);

const expectedDegree = (r: number, c: number, size: number): number =>
  4 - +(r === 0) - +(r === size - 1) - +(c === 0) - +(c === size - 1);

const buildGrid = (
  adj: Adjacency,
  size: number,
  corner: number,
  distFromCorner: Map<number, number>,
): Grid => {
  const grid: Grid = Array.from({ length: size }, () => Array(size).fill(-1));
  const used = new Set<number>();
  grid[0][0] = corner;
  used.add(corner);

  const candidates = (r: number, c: number): number[] => {
    const left = c > 0 ? grid[r][c - 1] : undefined;
    const up = r > 0 ? grid[r - 1][c] : undefined;
    // The cell must touch whichever neighbour is already placed. Take the
    // candidate pool from one of them...
    const pool = adj.get(left ?? up!) ?? new Set<number>();
    return [...pool].filter(
      (n) =>
        !used.has(n) &&
        // ...and it must also touch the other one.
        (up === undefined || adj.get(up)!.has(n)) &&
        // A light on the border has fewer neighbours.
        adj.get(n)!.size === expectedDegree(r, c, size) &&
        // BFS distance from the corner equals Manhattan distance in a grid.
        distFromCorner.get(n) === r + c,
    );
  };

  const place = (index: number): boolean => {
    if (index === size * size) return true; // every cell filled
    const r = Math.floor(index / size);
    const c = index % size;

    for (const n of candidates(r, c)) {
      grid[r][c] = n;
      used.add(n);
      if (place(index + 1)) return true;
      used.delete(n); // backtrack
      grid[r][c] = -1;
    }
    return false;
  };

  if (!place(1)) throw new Error("No valid grid layout found");
  return grid;
};

const solveGrid = (raw: string): Grid => {
  const adj = parseAdjacency(raw);
  const size = Math.sqrt(adj.size);
  if (!Number.isInteger(size))
    throw new Error(`${adj.size} nodes is not a square`);

  const corners = nodesWithDegree(adj, 2);
  const neighbours = (n: number) => adj.get(n) ?? [];

  const fromCorner = flood(corners[0], neighbours);

  return buildGrid(adj, size, corners[0], fromCorner);
};

export function part1(raw: string): number {
  const grid = solveGrid(raw);
  const mid = Math.floor(grid.length / 2);
  return grid[mid][mid];
}

type Point = [number, number];

const positions = (grid: Grid): Map<number, Point> => {
  const pos = new Map<number, Point>();
  grid.forEach((row, r) => row.forEach((id, c) => pos.set(id, [r, c])));
  return pos;
};

const repeat = (fn: (v: number[]) => number[], times: number, v: number[]) =>
  Array.from({ length: times }).reduce<number[]>((acc) => fn(acc), v);

export function locate(
  grid: Grid,
  anchors: [number, Point][],
  target: number,
): Point {
  const pos = positions(grid);
  const at = (id: number): Point => {
    const p = pos.get(id);
    if (!p) throw new Error(`Light ${id} is not in the grid`);
    return p;
  };

  const [[firstId, firstWorld], ...others] = anchors;
  const first = at(firstId);
  const manhattan = (v: number[]) => Math.abs(v[0]) + Math.abs(v[1]);

  const [secondId, secondWorld] = others[0];
  const k =
    manhattan(getVector(firstWorld, secondWorld)) /
    manhattan(getVector(first, at(secondId)));

  for (const flip of [
    [1, 1],
    [1, -1],
  ]) {
    for (let turns = 0; turns < 4; turns++) {
      const transform = (p: Point): Point => {
        const local = elementwiseProduct(getVector(first, p), flip);
        const turned = repeat(rotateCounterClockwise2D, turns, local);
        const [x, y] = add(
          firstWorld,
          multiply(
            [
              [k, 0],
              [0, k],
            ],
            turned,
          ),
        );
        return [x, y];
      };

      const fits = others.every(([id, world]) => {
        const [x, y] = transform(at(id));
        return x === world[0] && y === world[1];
      });
      if (fits) return transform(at(target));
    }
  }
  throw new Error("No rotation/flip matches the anchors");
}

export function part2(raw: string): string {
  const grid = solveGrid(raw);
  const [x, y] = locate(
    grid,
    [
      [1, [47, 30]],
      [2, [29, 59]],
      [3, [56, 35]],
    ],
    2026,
  );
  return `${x},${y}`;
}
