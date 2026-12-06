import assert from "node:assert/strict";
import { test } from "bun:test";

import { locate, part1 } from "./index.ts";

const example = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`;

test("day 06 part 1 finds the middle light", () => {
  assert.equal(part1(example), 6);
});

test("day 06 part 2 orients the example grid", () => {
  // Grid from part 1, as it is laid out in the puzzle text.
  const grid = [
    [4, 9, 2],
    [1, 6, 5],
    [3, 8, 7],
  ];
  const anchors: [number, [number, number]][] = [
    [1, [11, 20]],
    [2, [10, 22]],
    [3, [12, 20]],
  ];
  assert.deepEqual(locate(grid, anchors, 7), [12, 22]);
});
