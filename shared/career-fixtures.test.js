import test from 'node:test';
import assert from 'node:assert/strict';
import { completeRecordedMatchdays, generateMatchdayResults } from './career-fixtures.js';
import { standings } from './career-records.js';

const clubs = Array.from({ length: 20 }, (_, i) => ({ name: `Club ${i}`, code: `C${i}` }));
const countries = Array.from({ length: 21 }, (_, i) => ({ name: `Country ${i}`, code: `N${i}` }));
const record = (matchday, extra = {}) => ({
  season: 2, matchday, competition: 'LEAGUE', home: 'Club 0', away: 'Club 1', homeGoals: 2, awayGoals: 1, ...extra,
});

test('a completed league matchday records every other game exactly once', () => {
  const actual = record(2);
  const fixtures = generateMatchdayResults(actual, [], clubs, countries);
  const league = fixtures.filter((match) => match.competition === 'LEAGUE');
  const qualifiers = fixtures.filter((match) => match.competition === 'WORLD CUP QUALIFIER');
  assert.equal(league.length, 9);
  assert.equal(qualifiers.length, 10);
  const leagueTeams = [actual, ...league].flatMap((match) => [match.home, match.away]);
  assert.equal(new Set(leagueTeams).size, 20);
  assert.equal(new Set(qualifiers.flatMap((match) => [match.home, match.away])).size, 20);
  assert.deepEqual(generateMatchdayResults(actual, fixtures, clubs, countries), []);
  const table = standings([actual, ...fixtures]).find((group) => group.competition === 'LEAGUE');
  assert.equal(table.rows.length, 20);
  assert.ok(table.rows.every((row) => row.played === 1));
});

test('international matches are included once while the club league continues', () => {
  const actual = record(2, { competition: 'WORLD CUP QUALIFIER', home: 'Country 0', away: 'Country 1' });
  const fixtures = generateMatchdayResults(actual, [], clubs, countries);
  assert.equal(fixtures.filter((match) => match.competition === 'LEAGUE').length, 10);
  const qualified = [actual, ...fixtures.filter((match) => match.competition === 'WORLD CUP QUALIFIER')];
  assert.equal(qualified.length, 10);
  assert.equal(new Set(qualified.flatMap((match) => [match.home, match.away])).size, 20);
});

test('older saves backfill only recorded current-season days and preserve saved scores', () => {
  const career = { season: 2, matchday: 4, records: [record(1), record(3, { competition: 'CUP' }), { ...record(1), season: 1 }], simulatedFixtures: [] };
  assert.ok(completeRecordedMatchdays(career, clubs, countries) > 0);
  assert.ok(career.simulatedFixtures.every((match) => match.backfilled && match.season === 2 && [1, 3].includes(match.matchday)));
  const saved = structuredClone(career.simulatedFixtures);
  assert.equal(completeRecordedMatchdays(career, clubs, countries), 0);
  assert.deepEqual(career.simulatedFixtures, saved);
});
