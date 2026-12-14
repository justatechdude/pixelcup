import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPlayerSubstitution } from './match-substitutions.js';

test('a subbed-off player is marked unavailable and cannot re-enter', () => {
  const starter = { name: 'Starter', index: 0, position: 'LB', x: 100, y: 120, keeper: false };
  const players = [starter, { name: 'Teammate', index: 1 }];
  const bench = [{ name: 'Reserve', index: -1, position: 'RB' }];

  const firstSubstitution = applyPlayerSubstitution(players, bench, 0, 0);

  assert.equal(firstSubstitution.replacement.name, 'Reserve');
  assert.equal(firstSubstitution.replacement.x, starter.x);
  assert.equal(bench[0].name, 'Starter');
  assert.equal(bench[0].subbedOut, true);

  const secondSubstitution = applyPlayerSubstitution(players, bench, 1, 0);

  assert.equal(secondSubstitution, null);
  assert.equal(players[1].name, 'Teammate');
});
