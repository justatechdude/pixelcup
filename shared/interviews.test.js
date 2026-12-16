import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPostInterview, buildPreInterview, clampFans, fanRapportChange, interviewXpBonus } from './interviews.js';

const base = { season: 1, matchday: 2, level: 3, opponent: 'Arsenal', competition: 'League', role: 'attacker', nextCompetition: 'League' };

test('pre-match interview adapts to context', () => {
  const suspended = buildPreInterview({ ...base, suspended: true });
  assert.match(suspended.questions[1].reporter, /suspension/);
  const slump = buildPreInterview({ ...base, losingRun: 2 });
  assert.match(slump.questions[1].reporter, /defeats/);
  assert.equal(slump.questions[0].answers.length, 3);
});

test('post-match interview reflects the result and performance', () => {
  const win = buildPostInterview({ ...base, goalsFor: 3, goalsAgainst: 0, goals: 2, won: true });
  assert.match(win.questions[0].reporter, /statement/);
  assert.match(win.questions[1].reporter, /2 goals/);
  const red = buildPostInterview({ ...base, goalsFor: 0, goalsAgainst: 1, redCard: true });
  assert.match(red.questions[1].reporter, /sent off/);
  const pens = buildPostInterview({ ...base, goalsFor: 1, goalsAgainst: 1, shootout: true, won: false });
  assert.match(pens.questions[0].reporter, /penalties/);
});

test('bold answers carry bigger swings', () => {
  assert.ok(interviewXpBonus('fiery', 'win') > interviewXpBonus('humble', 'win'));
  assert.ok(interviewXpBonus('fiery', 'loss') < interviewXpBonus('humble', 'loss'));
  assert.ok(fanRapportChange('humble', 'loss') > fanRapportChange('fiery', 'loss'));
  assert.equal(clampFans(130), 100);
});
