import test from 'node:test';
import assert from 'node:assert/strict';
import { createStatLine } from './match-stats.js';
import { simulateRemainingMatch } from './simulate-match.js';

function player(name, keeper = false) {
  return { name, keeper, minutesPlayed: 10, matchStats: createStatLine() };
}

function match(overrides = {}) {
  return {
    time: 5370, matchEnd: 5400, knockout: false, score: [2, 1], shootout: null,
    home: [player('A'), player('B')], away: [player('C'), player('D')],
    homeTeam: { name: 'Home', code: 'HOM' }, awayTeam: { name: 'Away', code: 'AWY' },
    matchFacts: { home: createStatLine(), away: createStatLine() }, matchLog: [],
    ...overrides,
  };
}

test('simulation preserves the score and records simulated goals, assists and remaining minutes', () => {
  const game = match();
  const rolls = [0, 0, .5, 0, .99];
  simulateRemainingMatch(game, () => rolls.shift() ?? .99);
  assert.deepEqual(game.score, [3, 1]);
  assert.equal(game.time, 5400);
  assert.equal(game.home[0].minutesPlayed, 10.5);
  assert.equal(game.away[0].minutesPlayed, 10.5);
  assert.equal(game.home[0].matchStats.goals, 1);
  assert.equal(game.home[0].matchStats.shots, 1);
  assert.equal(game.home[1].matchStats.assists, 1);
  assert.equal(game.matchFacts.home.goals, 1);
  assert.match(game.matchLog[0].text, /GOAL 3–1: A \(assist B\)/);
});

test('tied knockout matches simulate extra time and a valid shootout', () => {
  const game = match({ time: 5400, knockout: true, score: [1, 1] });
  let rolls = 0;
  simulateRemainingMatch(game, () => rolls++ < 60 ? .99 : (rolls % 2 ? .1 : .9));
  assert.equal(game.time, 7200);
  assert.deepEqual(game.score, [1, 1]);
  assert.equal(game.shootout.winner, 'home');
  assert.deepEqual(game.shootout.goals, [3, 0]);
  assert.ok(game.matchLog.some((entry) => entry.text === 'Penalty shootout begins'));
});

test('a match already in extra time continues to 120 even if no longer tied', () => {
  const game = match({ time: 5400, matchEnd: 6300, knockout: true });
  simulateRemainingMatch(game, () => .99);
  assert.equal(game.time, 7200);
  assert.equal(game.home[0].minutesPlayed, 40);
  assert.equal(game.shootout, null);
});
