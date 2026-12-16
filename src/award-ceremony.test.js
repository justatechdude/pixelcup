import test from 'node:test';
import assert from 'node:assert/strict';
import { ceremonyLineup } from './award-ceremony.js';

const look = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' };
const roster = Array.from({ length: 11 }, (_, i) => ({ name: `Starter ${i}`, appearance: look }));
const career = { name: 'Career Player', appearance: look };
const award = { id: 'team-3-CUP', name: 'CUP', season: 1, winner: { team: 'Club' } };

test('team ceremony uses the winning fixture lineup and coach, not a later team or match', () => {
  const starters = roster.map((player) => ({ ...player, name: `Saved ${player.name}` }));
  const records = [
    { season: 1, home: 'Club', competition: 'CUP', startingXI: starters, coach: 'Winning Coach' },
    { season: 1, home: 'Club', competition: 'LEAGUE', startingXI: roster, coach: 'Other Coach' },
    { season: 1, home: 'Other', competition: 'CUP', startingXI: roster, coach: 'Other Coach' },
  ];
  assert.deepEqual(ceremonyLineup(award, records, roster, 'Current Coach', career, 9), { players: starters, coach: 'Winning Coach' });
});

test('older saves use the roster and include the career player only when they appeared', () => {
  const record = { season: 1, home: 'Club', competition: 'CUP', player: {} };
  const result = ceremonyLineup(award, [record], roster, 'Coach', career, 9);
  assert.equal(result.players.length, 11);
  assert.equal(result.players[9].name, 'Career Player');
  assert.equal(result.coach, 'Coach');
  record.player = null;
  assert.equal(ceremonyLineup(award, [record], roster, 'Coach', career, 9).players[9].name, 'Starter 9');
  assert.equal(roster[9].name, 'Starter 9');
});

test('league title uses the latest league lineup rather than a cup or international fixture', () => {
  const champion = { ...award, id: 'league-champion', name: 'LEAGUE CHAMPION' };
  const records = [
    { season: 1, home: 'Club', competition: 'LEAGUE', startingXI: roster, coach: 'League Coach' },
    { season: 1, home: 'Club', competition: 'CUP', startingXI: roster, coach: 'Cup Coach' },
  ];
  assert.equal(ceremonyLineup(champion, records, roster, 'Current Coach', career, 9).coach, 'League Coach');
});
