import assert from 'node:assert/strict';
import test from 'node:test';

import { part1, part2 } from './index.js';

test('day 01 sums and multiplies parsed values', () => {
  const example = '1\n2\n3\n4\n5\n';
  assert.equal(part1(example), 15);
  assert.equal(part2(example), 120);
});

test('day 01 handles empty input', () => {
  assert.equal(part1(''), 0);
  assert.equal(part2(''), 1);
});
