import assert from "node:assert/strict";
import { test } from "bun:test";

import { part1, part2 } from "./index.ts";

test("part1 resolves the same names independently for each input", () => {
  assert.deepEqual(
    part1("A is at 1,2\nSHOVEL is +3,+4 from A"),
    [4, 6],
  );
  assert.deepEqual(
    part1("A is at 100,200\nSHOVEL is +5,+6 from A"),
    [105, 206],
  );
});

test("part1 and part2 resolve shared names independently across inputs", () => {
  assert.deepEqual(
    part1("A is at 10,20\nSHOVEL is +1,+2 from A"),
    [11, 22],
  );
  assert.deepEqual(
    part2("A is at 300,400\nX is +7,+8 from A"),
    [307, 408],
  );
});

test("part1 resolves midpoint positions", () => {
  assert.deepEqual(
    part1("A is at 10,20\nB is +10,+10 from A\nSHOVEL is between A and B"),
    [15, 25],
  );
});
