import test from 'node:test';
import assert from 'node:assert/strict';
import { careerSquad } from '../shared/career-development.js';
import { renderCareerShirtNumberSelector, takenCareerShirtNumbers } from './career-shirt-numbers.js';

test('starter and substitute numbers are disabled while available numbers remain selectable', () => {
  const squad = { starters: [{ number: 7 }, { number: '10' }], bench: [{ number: 20 }] };
  const html = renderCareerShirtNumberSelector(squad, 9);
  assert.deepEqual([...takenCareerShirtNumbers(squad)], [7, 10, 20]);
  assert.match(html, /value="7" disabled>7 · IN USE/);
  assert.match(html, /value="20" disabled>20 · IN USE/);
  assert.match(html, /value="9" selected>9<\/option>/);
  assert.doesNotMatch(html, /aria-invalid/);
});

test('a saved conflicting number is preserved but unavailable and explained', () => {
  const html = renderCareerShirtNumberSelector({ starters: [{ number: 10 }], bench: [] }, 10);
  assert.match(html, /value="10" selected disabled>10 · IN USE/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /saved number 10 is already in use/);
});

test('availability follows transferred players rather than the original roster', () => {
  const starters = Array.from({ length: 11 }, (_, index) => ({
    name: `Player ${index}`, number: index + 1, position: index === 0 ? 'GK' : 'ST',
  }));
  const bench = [{ name: 'Backup', number: 12, position: 'ST' }];
  const career = { playerTransfers: [
    { playerId: 'A:Player 10', toCode: 'B', player: starters[10] },
    { playerId: 'B:Arrival', toCode: 'A', player: { name: 'Arrival', number: 40, position: 'ST' } },
  ] };
  const html = renderCareerShirtNumberSelector(careerSquad(career, { code: 'A' }, starters, bench), 9);
  assert.match(html, /value="11">11<\/option>/);
  assert.match(html, /value="40" disabled>40 · IN USE/);
});
