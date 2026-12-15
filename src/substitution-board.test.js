import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalNumber } from './substitution-board.js';

test('substitution board renders two seven-segment shirt numbers', () => {
  const markup = digitalNumber(8);
  assert.equal((markup.match(/class="substitution-digit"/g) || []).length, 2);
  assert.equal((markup.match(/segment-[a-g] lit/g) || []).length, 13);
  assert.match(digitalNumber('14'), /segment-g lit/);
});

test('substitution board rejects invalid shirt numbers', () => {
  assert.throws(() => digitalNumber('<8>'), TypeError);
  assert.throws(() => digitalNumber(123), TypeError);
});
