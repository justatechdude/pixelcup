import test from 'node:test';
import assert from 'node:assert/strict';
import { playerBenches, playerRosters } from './player-rosters.js';

test('every selectable team has eleven players with valid names, numbers, and appearance data', () => {
  for (const [teamCode, roster] of Object.entries(playerRosters)) {
    assert.equal(roster.length, 11, `${teamCode} must have eleven players`);
    assert.ok(roster.every(({ name }) => typeof name === 'string' && name.trim()), `${teamCode} has an empty name`);
    assert.equal(new Set(roster.map(({ number }) => number)).size, 11, `${teamCode} has duplicate shirt numbers`);

    for (const { number, appearance } of roster) {
      assert.ok(Number.isInteger(number) && number >= 1 && number <= 99, `${teamCode} has an invalid shirt number`);
      assert.match(appearance.skinTone, /^#[\da-f]{6}$/i, `${teamCode} has an invalid skin tone`);
      assert.match(appearance.hairColor, /^#[\da-f]{6}$/i, `${teamCode} has an invalid hair color`);
      assert.ok(['short', 'fade', 'curls', 'braids', 'ponytail', 'long', 'shaved'].includes(appearance.hairStyle), `${teamCode} has an invalid hair style`);
    }
  }
});

test('every selectable team has seven real bench players with unique names, numbers, and appearance data', () => {
  const validPositions = new Set(['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST']);
  assert.deepEqual(Object.keys(playerBenches).sort(), Object.keys(playerRosters).sort());

  for (const [teamCode, starters] of Object.entries(playerRosters)) {
    const bench = playerBenches[teamCode];
    assert.equal(bench.length, 7, `${teamCode} must have seven substitutes`);
    assert.ok(bench.every(({ name }) => !/^Reserve \d+$/.test(name)), `${teamCode} has placeholder substitutes`);
    const squad = [...starters, ...bench];
    assert.equal(new Set(squad.map(({ name }) => name)).size, squad.length, `${teamCode} has duplicate squad names`);
    assert.equal(new Set(squad.map(({ number }) => number)).size, squad.length, `${teamCode} has duplicate squad numbers`);
    assert.ok(squad.every(({ position }) => validPositions.has(position)), `${teamCode} has a missing or invalid position`);

    for (const { number, appearance } of bench) {
      assert.ok(Number.isInteger(number) && number >= 1 && number <= 99, `${teamCode} has an invalid substitute number`);
      assert.match(appearance.skinTone, /^#[\da-f]{6}$/i, `${teamCode} has an invalid substitute skin tone`);
      assert.match(appearance.hairColor, /^#[\da-f]{6}$/i, `${teamCode} has an invalid substitute hair color`);
      assert.ok(['short', 'fade', 'curls', 'braids', 'ponytail', 'long', 'shaved'].includes(appearance.hairStyle), `${teamCode} has an invalid substitute hair style`);
    }
  }
});
