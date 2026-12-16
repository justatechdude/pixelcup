import test from 'node:test';
import assert from 'node:assert/strict';
import { standings } from './career-records.js';
import { SECOND_DIVISIONS } from './league-schedule.js';
import { backfillSecondDivisionMatchdays, recordSecondDivisionMatchday, secondDivisionResults } from './second-division-season.js';
import { secondDivisionClubs } from '../src/second-division-clubs.js';

test('all second divisions save a complete home-and-away season and survive reload', () => {
  const career = {};
  for (let matchday = 1; matchday <= 46; matchday++) {
    const record = { season: 2, matchday };
    recordSecondDivisionMatchday(career, record, secondDivisionClubs);
    assert.equal(recordSecondDivisionMatchday(career, record, secondDivisionClubs), 0);
  }
  const results = secondDivisionResults(career, 2);
  assert.deepEqual(secondDivisionResults(JSON.parse(JSON.stringify(career)), 2), results);
  const tables = standings(results);
  assert.equal(tables.length, SECOND_DIVISIONS.length);
  for (const { competition, rows } of tables) {
    const size = secondDivisionClubs.filter((club) => club.league === competition).length;
    assert.equal(rows.length, size);
    assert.ok(rows.every((row) => row.played === 2 * (size - 1)));
    const matches = results.filter((match) => match.competition === competition);
    const pairs = new Set(matches.map(({ home, away }) => `${home}\0${away}`));
    assert.equal(pairs.size, size * (size - 1));
  }
});

test('backfilled days are marked, preserved, and use the saved team snapshot', () => {
  const career = {};
  const record = { season: 4, matchday: 1 };
  recordSecondDivisionMatchday(career, record, secondDivisionClubs, true);
  const saved = secondDivisionResults(career, 4);
  assert.ok(saved.every((result) => result.backfilled));
  const renamedClubs = secondDivisionClubs.map((club) => ({ ...club, name: `Changed ${club.name}` }));
  recordSecondDivisionMatchday(career, record, renamedClubs);
  assert.deepEqual(secondDivisionResults(career, 4), saved);
  assert.deepEqual(secondDivisionResults(career, 3), []);
});

test('existing careers backfill only recorded days in the current full season', () => {
  const career = {
    season: 2, matchday: 4, records: [
      { season: 2, matchday: 1, scheduleVersion: 2 },
      { season: 2, matchday: 3, scheduleVersion: 2 },
      { season: 2, matchday: 4, scheduleVersion: 2 },
      { season: 1, matchday: 1, scheduleVersion: 2 },
      { season: 2, matchday: 2, scheduleVersion: 1 },
    ],
  };
  assert.equal(backfillSecondDivisionMatchdays(career, secondDivisionClubs), 12);
  const results = secondDivisionResults(career, 2);
  assert.deepEqual([...new Set(results.map((result) => result.matchday))].sort(), [1, 3]);
  assert.ok(results.every((result) => result.backfilled));
  assert.equal(backfillSecondDivisionMatchdays(career, secondDivisionClubs), 0);
  assert.deepEqual(secondDivisionResults(career, 1), []);
});

test('invalid saved scores are rejected rather than shown as valid results', () => {
  const career = {};
  recordSecondDivisionMatchday(career, { season: 1, matchday: 1 }, secondDivisionClubs);
  career.secondDivisionSeasons['1'][SECOND_DIVISIONS[0]].days['1'].scores = 'x';
  assert.throws(() => secondDivisionResults(career, 1), /Invalid saved/);
});
