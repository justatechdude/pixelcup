import test from 'node:test';
import assert from 'node:assert/strict';
import { getSetPieceTarget } from './set-pieces.js';

test('corner targets are inside the attacking penalty area in either direction', () => {
  const attacksRight = getSetPieceTarget('CORNER', { x: 932, y: 28 }, 1);
  const attacksLeft = getSetPieceTarget('CORNER', { x: 28, y: 452 }, -1);

  assert.deepEqual(attacksRight, { x: 852, y: 160 });
  assert.deepEqual(attacksLeft, { x: 108, y: 320 });
});

test('throw-ins go forward and back into the field, clamping near the touchline ends', () => {
  assert.deepEqual(
    getSetPieceTarget('THROW-IN', { x: 480, y: 26 }, 1),
    { x: 570, y: 85 },
  );
  assert.deepEqual(
    getSetPieceTarget('THROW-IN', { x: 920, y: 454 }, 1),
    { x: 910, y: 395 },
  );
});

test('unsupported restart types do not produce an AI delivery target', () => {
  assert.equal(getSetPieceTarget('GOAL-KICK', { x: 80, y: 240 }, 1), null);
});
