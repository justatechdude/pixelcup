import test from 'node:test';
import assert from 'node:assert/strict';
import { averageRating, buildStatusMeeting, buildWindowMeeting, evaluateOffer, evaluateStanding, nextSquadStatus, pickCutscene, pickOffers } from './story.js';

test('only judges form after enough matches and never while on loan', () => {
  assert.equal(evaluateStanding({ ratings: [4, 4, 4] }), null);
  assert.equal(evaluateStanding({ ratings: [4, 4, 4, 4], onLoan: true }), null);
  assert.equal(evaluateStanding({ ratings: [6.5, 7, 6.8, 7.2] }), null);
  assert.equal(evaluateStanding({ ratings: [5.8, 5.9, 5.8, 5.9] }).verdict, 'loan');
  assert.equal(evaluateStanding({ ratings: [5.4, 5.5, 5.4, 5.5] }).verdict, 'transfer');
  assert.equal(evaluateStanding({ ratings: [4.5, 5, 5, 4.8] }).verdict, 'release');
  assert.equal(averageRating([]), null);
});

test('offers distinct clubs excluding the current one', () => {
  const offers = pickOffers(['A', 'B', 'C', 'D', 'E'], 'A', 3, () => 0.4);
  assert.equal(offers.length, 3);
  assert.equal(new Set(offers).size, 3);
  assert.ok(!offers.includes('A'));
});

test('always plays a scene after important matches and sometimes after routine ones', () => {
  assert.ok(pickCutscene({ won: true, goals: 2, matchday: 3, name: 'RAY' }, () => 0.99));
  const routine = { won: true, goals: 0, matchday: 3, name: 'RAY' };
  assert.equal(pickCutscene(routine, () => 0.99), null);
  assert.ok(pickCutscene(routine, () => 0.1).lines.length > 0);
});

test('red-card losses get a coaching scene and the meeting states the rating', () => {
  assert.equal(pickCutscene({ won: false, redCard: true, matchday: 2, name: 'RAY' }, () => 0).scene, 'coach');
  const lines = buildWindowMeeting({ verdict: 'release', avg: 5.04, window: 'summer', club: 'Chelsea' });
  assert.ok(lines.some((l) => l.text.includes('5.0')));
});

test('squad status moves one step toward recent form', () => {
  assert.equal(nextSquadStatus({ status: 'rotation', ratings: [7.5, 7.5] }), 'rotation');
  assert.equal(nextSquadStatus({ status: 'rotation', ratings: [7.5, 7.4, 7.6] }), 'starter');
  assert.equal(nextSquadStatus({ status: 'key', ratings: [5.2, 5.4, 5.3] }), 'starter');
  assert.equal(nextSquadStatus({ status: 'starter', ratings: [6.6, 6.7, 6.5] }), 'starter');
});

test('good form earns offers and status meetings explain the change', () => {
  assert.equal(evaluateOffer({ ratings: [7.5, 7.2, 7.1] }), null);
  assert.ok(evaluateOffer({ ratings: [7.5, 7.2, 7.1, 7.4] }).avg > 7);
  const lines = buildStatusMeeting({ from: 'rotation', to: 'starter', avg: 6.8, club: 'Chelsea' });
  assert.ok(lines.some((l) => l.text.includes('starter')));
});
