import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { blocks, lines, numbers } from '#lib/parsers';

test('lines trims trailing newlines and handles CRLF', () => {
  assert.deepEqual(lines('alpha\r\nbeta\r\n'), ['alpha', 'beta']);
  assert.deepEqual(lines(''), []);
  assert.deepEqual(lines('\n\r\n'), []);
});

test('blocks separates non-empty groups across blank lines', () => {
  assert.deepEqual(blocks('one\r\ntwo\r\n\r\nthree\r\n\r\nfour\r\n'), [
    ['one', 'two'],
    ['three'],
    ['four'],
  ]);
  assert.deepEqual(blocks(''), []);
});

test('numbers parses finite values and ignores blank lines', () => {
  assert.deepEqual(numbers('1\r\n\r\n-2.5\r\n3e2\r\n'), [1, -2.5, 300]);
  assert.deepEqual(numbers(''), []);
});

test('numbers rejects malformed and non-finite values', () => {
  assert.throws(() => numbers('12xyz'), /Invalid number on line 1/);
  assert.throws(() => numbers('1\nInfinity'), /Invalid number on line 2/);
});
