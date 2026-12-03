import assert from "node:assert/strict";
import test from "node:test";

import { part2 } from "./index.js";

test("day 03 handles rotations", () => {
  assert.equal(
    part2(`
.#...
....#
.....
#....
...#.
`),
    1,
  );
  assert.equal(
    part2(`
#.###
.##.#
##.##
.#.#.
.##.#
`),
    5,
  );
  assert.equal(
    part2(`
#######
#######
#######
#######
#######
#######
#######
`),
    196,
  );
});
