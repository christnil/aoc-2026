import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { product, sum } from '#lib/algorithms';

test('sum and product consume iterables', () => {
  assert.equal(sum([1, 2, 3, 4, 5]), 15);
  assert.equal(product(new Set([1, 2, 3, 4, 5])), 120);
});

test('sum and product use their arithmetic identities for empty iterables', () => {
  assert.equal(sum([]), 0);
  assert.equal(product([]), 1);
});
