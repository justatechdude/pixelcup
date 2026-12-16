import assert from 'node:assert/strict';
import test from 'node:test';
import { awardHistory, playerTotals, standings, teamTotals } from './career-records.js';
import { createStatLine } from './match-stats.js';

function match(overrides = {}) {
  return {
    season: 1, matchday: 1, competition: 'LEAGUE', home: 'A', away: 'B',
    homeGoals: 2, awayGoals: 1, shootout: null,
    team: { ...createStatLine(), shots: 4, passes: 9 },
    player: { ...createStatLine(), goals: 1, assists: 1 }, rating: 8,
    ...overrides,
  };
}

test('standings count only recorded league and qualifier scores and rank by points then goal difference', () => {
  const records = [
    match(),
    match({ home: 'A', away: 'C', homeGoals: 0, awayGoals: 2 }),
    match({ home: 'A', away: 'B', homeGoals: 0, awayGoals: 0 }),
    match({ competition: 'PIXEL CUP', homeGoals: 9, awayGoals: 0 }),
    match({ competition: 'WORLD CUP QUALIFIER', home: 'USA', away: 'Japan', homeGoals: 1, awayGoals: 1 }),
  ];
  const [league, qualifier] = standings(records);
  assert.equal(league.competition, 'LEAGUE');
  assert.deepEqual(league.rows.map(({ name, played, points }) => [name, played, points]), [['A', 3, 4], ['C', 1, 3], ['B', 2, 1]]);
  assert.deepEqual(qualifier.rows.map((row) => row.points), [1, 1]);
});

test('team totals include suspended matches and shootout outcomes; player totals do not', () => {
  const records = [
    match(),
    match({ homeGoals: 1, awayGoals: 1, shootout: 'away', player: null, rating: null }),
    match({ home: 'C', homeGoals: 0, awayGoals: 0, shootout: 'home' }),
  ];
  const [a, c] = teamTotals(records);
  assert.deepEqual([a.played, a.wins, a.draws, a.losses, a.shots, a.passes], [2, 1, 0, 1, 8, 18]);
  assert.deepEqual([c.played, c.wins], [1, 1]);
  assert.deepEqual([playerTotals(records).appearances, playerTotals(records).goals, playerTotals(records).rating], [2, 2, 8]);
});

test('season awards require thresholds and a completed season', () => {
  const records = [
    match({ player: { ...createStatLine(), goals: 3, assists: 1 }, rating: 8 }),
    match({ player: { ...createStatLine(), goals: 2, assists: 2 }, rating: 7 }),
    match({ player: { ...createStatLine() }, rating: 7.5 }),
  ];
  assert.deepEqual(awardHistory(records, 1), []);
  assert.deepEqual(awardHistory(records, 2).map((award) => award.name), ['GOAL MACHINE', 'PLAYMAKER', 'CONSISTENT PERFORMER']);
  assert.deepEqual(awardHistory(records.slice(0, 2), 2).map((award) => award.name), ['GOAL MACHINE', 'PLAYMAKER']);
});
