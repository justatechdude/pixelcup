import assert from 'node:assert/strict';
import test from 'node:test';
import { careerCompetition, EXTRA_TIME_END, EXTRA_TIME_HALF, matchClockAdvance, REGULATION_END, shootoutWinner } from './competitions.js';

test('regulation takes four active minutes and extra time adds ninety seconds', () => {
  assert.equal(matchClockAdvance(120, REGULATION_END), REGULATION_END / 2);
  assert.equal(matchClockAdvance(240, REGULATION_END), REGULATION_END);
  assert.equal(matchClockAdvance(45, EXTRA_TIME_HALF), EXTRA_TIME_HALF - REGULATION_END);
  assert.equal(matchClockAdvance(45, EXTRA_TIME_END), EXTRA_TIME_END - EXTRA_TIME_HALF);
  assert.equal((matchClockAdvance(240, REGULATION_END) + matchClockAdvance(90, EXTRA_TIME_END)) / 60, 120);
});

test('career fixtures include knockout tournaments and domestic cups', () => {
  const club = (matchday, flag = '🇬🇧') => careerCompetition({ season: 2, matchday, international: false, flag });
  assert.equal(club(1).knockout, false);
  assert.deepEqual(club(3), { name: 'EMIRATES CUP', knockout: true });
  assert.equal(club(3, '🇪🇸').name, 'COPA DEL REY');
  assert.equal(club(5).knockout, true);
  assert.equal(club(8).name, 'SEASON PLAYOFF');
  assert.equal(careerCompetition({ season: 1, matchday: 5, international: true }).name, 'WORLD CUP');
});

test('shootout ends early once a side cannot be caught', () => {
  assert.equal(shootoutWinner([3, 0], [3, 3]), 'home');
  assert.equal(shootoutWinner([2, 2], [4, 4]), null);
  assert.equal(shootoutWinner([4, 3], [5, 5]), 'home');
  assert.equal(shootoutWinner([4, 4], [5, 5]), null);
  assert.equal(shootoutWinner([5, 5], [6, 6]), null);
  assert.equal(shootoutWinner([5, 4], [6, 6]), 'home');
});
