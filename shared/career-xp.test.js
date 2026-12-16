import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMatchXp } from './career-xp.js';

test('goals reward attackers more than defenders', () => {
  const stats = { goals: 2 };
  assert.ok(calculateMatchXp({ role: 'attacker', stats, goalsConceded: 1 }) > calculateMatchXp({ role: 'midfielder', stats: {}, goalsConceded: 1 }));
});

test('defenders and keepers are rewarded for clean sheets and keepers for saves', () => {
  const clean = calculateMatchXp({ role: 'defender', stats: { takeaways: 3 }, won: true });
  const leaky = calculateMatchXp({ role: 'defender', stats: { takeaways: 3 }, won: true, goalsConceded: 3 });
  assert.ok(clean > leaky);
  assert.ok(calculateMatchXp({ role: 'goalkeeper', stats: { saves: 6 }, goalsConceded: 1 }) > calculateMatchXp({ role: 'attacker', stats: {}, goalsConceded: 1 }));
});

test('xp has a floor and red cards cost xp', () => {
  assert.equal(calculateMatchXp({ role: 'attacker', stats: {}, goalsConceded: 4, redCard: true }), 8);
});
