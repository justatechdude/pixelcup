import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePerformanceRating, createStatLine, recordStat, resolveGoalAssist, resolveGoalScorer } from './match-stats.js';

test('match events update team and player statistics together', () => {
  const teamStats = createStatLine();
  const player = { matchStats: createStatLine() };

  recordStat(teamStats, player, 'passes');
  recordStat(teamStats, player, 'passes');

  assert.equal(teamStats.passes, 2);
  assert.equal(player.matchStats.passes, 2);

  recordStat(teamStats, player, 'assists');
  assert.equal(teamStats.assists, 1);
  assert.equal(player.matchStats.assists, 1);
});

test('performance ratings are bounded and unplayed substitutes have no rating', () => {
  assert.equal(calculatePerformanceRating(createStatLine(), 0), null);
  assert.equal(calculatePerformanceRating(createStatLine(), 1), 6);

  const outstandingPerformance = createStatLine();
  outstandingPerformance.goals = 8;
  assert.equal(calculatePerformanceRating(outstandingPerformance, 90), 10);
  assert.equal(calculatePerformanceRating({ ...createStatLine(), assists: 1 }, 1), 6.8);
});

test('goal assists only credit a distinct teammate on the scoring side', () => {
  const scorer = { own: true };
  const teammate = { own: true };
  const opponent = { own: false };

  assert.equal(resolveGoalAssist(true, scorer, teammate), teammate);
  assert.equal(resolveGoalAssist(true, scorer, opponent), null);
  assert.equal(resolveGoalAssist(true, scorer, scorer), null);
  assert.equal(resolveGoalAssist(true, null, teammate), null);
});

test('unsupported match statistics fail explicitly', () => {
  assert.throws(() => recordStat(createStatLine(), null, 'dribbles'), RangeError);
});

test('goal attribution prefers a shot, then credits the pass or controlled player for an unrecorded scoring touch', () => {
  const shotBy = { own: true };
  const passBy = { own: true };
  const possessionPlayer = { own: true };

  assert.deepEqual(resolveGoalScorer(true, shotBy, passBy, possessionPlayer), {
    player: shotBy,
    needsShotStat: false,
  });
  assert.deepEqual(resolveGoalScorer(true, null, passBy, possessionPlayer), {
    player: passBy,
    needsShotStat: true,
  });
  assert.deepEqual(resolveGoalScorer(true, null, null, possessionPlayer), {
    player: possessionPlayer,
    needsShotStat: true,
  });
  assert.deepEqual(resolveGoalScorer(false, shotBy, passBy, null), {
    player: null,
    needsShotStat: false,
  });
});
