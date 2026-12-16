import test from 'node:test';
import assert from 'node:assert/strict';
import { overallRating } from './career-rating.js';

test('rookie builds start between 75 and 80', () => {
  assert.ok(overallRating('attacker', [82, 95, 72, 88, 34]) >= 75);
  assert.ok(overallRating('midfielder', [78, 94, 95, 82, 62]) <= 80);
  assert.ok(overallRating('defender', [76, 94, 68, 92, 95]) >= 75);
  assert.ok(overallRating('goalkeeper', [96, 91, 72, 89, 94]) <= 80);
});

test('upgrading a key attribute raises the rating', () => {
  const base = overallRating('attacker', [82, 95, 72, 88, 34]);
  assert.ok(overallRating('attacker', [82, 95, 90, 88, 34]) > base);
});
