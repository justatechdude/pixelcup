import test from 'node:test';
import assert from 'node:assert/strict';
import { decideFoulCard, getTrainingScenario, isInPenaltyBox, trainingScenarios } from './training-scenarios.js';

test('there are ten drills and each includes the controlled player', () => {
  assert.equal(trainingScenarios.length, 10);
  for (const scenario of trainingScenarios) assert.ok(scenario.home.includes(9), scenario.id);
  assert.equal(getTrainingScenario('missing').id, 'dribbling');
});

test('fouls map to no card, yellow or red', () => {
  assert.equal(decideFoulCard('normal', 0.1), 'none');
  assert.equal(decideFoulCard('normal', 0.7), 'yellow');
  assert.equal(decideFoulCard('reckless', 0.99), 'red');
});

test('penalties are only possible inside the defending box', () => {
  assert.equal(isInPenaltyBox(100, 240, true), true);
  assert.equal(isInPenaltyBox(200, 240, true), false);
  assert.equal(isInPenaltyBox(900, 100, false), false);
  assert.equal(isInPenaltyBox(900, 240, false), true);
});
