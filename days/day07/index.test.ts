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

test("part2 resolves inverse relations", () => {
  assert.deepEqual(part2("A is at 10,20\nA is +3,+4 from X"), [7, 16]);
});

test("part2 resolves chained relations across multiple propagation passes", () => {
  assert.deepEqual(
    part2("X is +1,+0 from Y\nY is +2,+0 from Z\nZ is +3,+0 from A\nA is at 10,20"),
    [16, 20],
  );
});

test("part2 resolves either endpoint from a known midpoint", () => {
  assert.deepEqual(part2("M is at 5,5\nB is at 1,1\nM is between X and B"), [9, 9]);
  assert.deepEqual(part2("M is at 5,5\nA is at 1,1\nM is between A and X"), [9, 9]);
});

test("part2 tries later definitions after missing and cyclic alternatives", () => {
  assert.deepEqual(
    part2("X is +1,+0 from MISSING\nX is +2,+3 from A\nA is at 10,20"),
    [12, 23],
  );
  assert.deepEqual(
    part2("X is +0,+0 from Y\nY is +0,+0 from X\nX is +2,+3 from A\nA is at 10,20"),
    [12, 23],
  );
});

test("part2 traverses midpoint and inverse-relation aliases to a known position", () => {
  assert.deepEqual(
    part2(
      "FDSR is at 4,5\nNBG is between LEFT and RIGHT\nX is between RIGHT and LEFT\nM is +2,+3 from NBG\nM is +2,+3 from FDSR",
    ),
    [4, 5],
  );
});

test("part2 reports a fully cyclic graph", () => {
  assert.throws(
    () => part2("X is +0,+0 from Y\nY is +0,+0 from X"),
    /Unable to resolve 'X'/,
  );
});

test("part2 resolves X despite a disconnected unanchored cycle", () => {
  assert.deepEqual(
    part2("X is +2,+3 from A\nA is at 10,20\nY is +0,+0 from Z\nZ is +0,+0 from Y"),
    [12, 23],
  );
});

test("part2 reapplies equality discovery after equivalent sources are found", () => {
  assert.deepEqual(
    part2(
      "A is +0,+0 from Z\nB is +0,+0 from Z\nC is at 10,20\nC is +0,+0 from A\nD is +0,+0 from B\nX is +1,+2 from D",
    ),
    [11, 22],
  );
});

test("part2 applies midpoint equality simplifications", () => {
  assert.deepEqual(part2("A is at 9,8\nX is +0,+0 from A"), [9, 8]);
  assert.deepEqual(part2("A is at 9,8\nX is between X and A"), [9, 8]);
  assert.deepEqual(part2("A is at 9,8\nX is between A and A"), [9, 8]);
  assert.deepEqual(part2("A is at 9,8\nA is between X and A"), [9, 8]);
});

test("part2 keeps cycling after an equality-only pass", () => {
  assert.deepEqual(
    part2(
      "A is +0,+0 from Z\nB is +0,+0 from Z\nC is +0,+0 from A\nD is +0,+0 from B\nE is at 10,20\nE is +0,+0 from C\nF is +0,+0 from D\nX is +1,+2 from F",
    ),
    [11, 22],
  );
});

test("part2 terminates when aliases have no anchored positions", () => {
  assert.throws(
    () => part2("A is +0,+0 from Z\nB is +0,+0 from Z\nX is +1,+2 from A"),
    /Unable to resolve 'X'/,
  );
});

test("part2 keeps equality state isolated between inputs", () => {
  assert.throws(
    () => part2("A is +0,+0 from Z\nB is +0,+0 from Z\nX is +1,+2 from A"),
    /Unable to resolve 'X'/,
  );
  assert.deepEqual(part2("A is at 3,4\nX is +1,+2 from A"), [4, 6]);
});

test("solves a simultaneous midpoint cycle", () => {
  assert.deepEqual(
    part2(
      "A is at 0,0\nD is at 10,20\nB is between A and C\nC is between B and D\nX is between B and C",
    ),
    [5, 10],
  );
});

test("does not choose an arbitrary value for an underdetermined target", () => {
  assert.throws(() => part2("X is between A and B"), /Unable to resolve 'X'/);
});

test("aggregates repeated names in midpoint equations", () => {
  assert.deepEqual(part2("A is at 9,8\nA is between A and X"), [9, 8]);
});

test("preserves fractional coordinates", () => {
  assert.deepEqual(part2("A is at 0,0\nB is at 1,1\nX is between A and B"), [0.5, 0.5]);
});

test("reports contradictory equations", () => {
  assert.throws(() => part2("A is at 0,0\nA is at 1,0"), /Inconsistent equations/);
});
