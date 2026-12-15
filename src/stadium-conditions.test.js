import test from 'node:test';
import assert from 'node:assert/strict';
import { stadiumConditions, drawStadiumPitch, drawStadiumWeather } from './stadium-conditions.js';

function canvasRecorder() {
  const operations = [];
  return {
    operations,
    fillRect(...args) { operations.push([this.fillStyle, ...args]); },
  };
}

test('all five conditions render different pitches while sunny retains the original colors', () => {
  assert.deepEqual(Object.keys(stadiumConditions), ['sunny', 'cloudy', 'rain', 'snow', 'night']);
  const pitches = Object.keys(stadiumConditions).map((condition) => {
    const ctx = canvasRecorder();
    drawStadiumPitch(ctx, condition, 960, 480);
    return ctx.operations;
  });
  assert.equal(new Set(pitches.map(JSON.stringify)).size, 5);
  assert.deepEqual(pitches[0].slice(0, 3), [
    ['#378351', 0, 0, 960, 480],
    ['#3d9057', 18, 16, 92, 448],
    ['#388953', 110, 16, 92, 448],
  ]);
});

test('rain and snow render moving particles; other conditions do not', () => {
  for (const condition of ['rain', 'snow']) {
    const first = canvasRecorder(), later = canvasRecorder();
    drawStadiumWeather(first, condition, 960, 480, 0);
    drawStadiumWeather(later, condition, 960, 480, 1000);
    assert.ok(first.operations.length > 0);
    assert.notDeepEqual(first.operations, later.operations);
  }
  for (const condition of ['sunny', 'cloudy', 'night']) {
    const ctx = canvasRecorder();
    drawStadiumWeather(ctx, condition, 960, 480, 1000);
    assert.equal(ctx.operations.length, 0);
  }
});

test('unknown stadium conditions are rejected', () => {
  assert.throws(() => drawStadiumPitch(canvasRecorder(), 'storm', 960, 480), /Unknown stadium condition/);
  assert.throws(() => drawStadiumWeather(canvasRecorder(), 'storm', 960, 480, 0), /Unknown stadium condition/);
});
