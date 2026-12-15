import test from 'node:test';
import assert from 'node:assert/strict';
import { groupStartingLineup, renderStartingLineup } from './match-intro.js';
import { playerRosters } from './player-rosters.js';

test('lineups group players by position, preserving their order within each group', () => {
  const players = [
    { number: '10', name: '<Rookie>', position: 'ST' },
    { number: '5', name: 'Midfielder', position: 'DM' },
    { number: '2', name: 'Defender', position: 'LWB' },
    { number: '1', name: 'Keeper', position: 'GK' },
    { number: '8', name: 'Creator', position: 'CAM' },
  ];
  const groups = groupStartingLineup(players);
  assert.deepEqual(groups.map((group) => group.players.map((player) => player.name)), [
    ['Keeper'], ['Defender'], ['Midfielder', 'Creator'], ['<Rookie>'],
  ]);
  const markup = renderStartingLineup({ name: 'Home & Away' }, groups, 'Coach & Co');
  assert.match(markup, /Home &amp; Away/);
  assert.match(markup, /&lt;Rookie&gt;/);
  assert.match(markup, /HEAD COACH/);
  assert.match(markup, /Coach &amp; Co/);
  assert.ok(markup.indexOf('Keeper') < markup.indexOf('Defender'));
  assert.ok(markup.indexOf('Defender') < markup.indexOf('Midfielder'));
  assert.ok(markup.indexOf('Midfielder') < markup.indexOf('&lt;Rookie&gt;'));
});

test('all selectable rosters have recognized positions and unknown positions fail', () => {
  for (const players of Object.values(playerRosters)) {
    assert.equal(groupStartingLineup(players).flatMap((group) => group.players).length, 11);
  }
  assert.throws(() => groupStartingLineup([{ position: 'UNKNOWN' }]), /Unrecognized position/);
});
