import test from 'node:test';
import assert from 'node:assert/strict';
import { attributeValue, availablePoints, upgradeAttribute, sanitizeUpgrades } from './career-attributes.js';

test('one point per level above 1, spent on upgrades', () => {
  assert.equal(availablePoints(1, {}), 0);
  assert.equal(availablePoints(4, { PACE: 1 }), 2);
});

test('upgrading adds 2 and requires points and respects the cap', () => {
  assert.equal(upgradeAttribute({ level: 1, upgrades: {}, base: 80, name: 'PACE' }), null);
  const next = upgradeAttribute({ level: 2, upgrades: {}, base: 80, name: 'PACE' });
  assert.equal(attributeValue(80, next, 'PACE'), 82);
  assert.equal(upgradeAttribute({ level: 5, upgrades: {}, base: 99, name: 'PACE' }), null);
  assert.equal(attributeValue(98, { PACE: 3 }, 'PACE'), 99);
});

test('sanitizeUpgrades drops bad values', () => {
  assert.deepEqual(sanitizeUpgrades({ PACE: 2, X: -1, Y: 'a' }), { PACE: 2 });
});
