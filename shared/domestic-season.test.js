import assert from 'node:assert/strict';
import test from 'node:test';
import { careerCompetition } from './competitions.js';
import { generateDomesticMatchday } from './career-fixtures.js';
import { competitionStage, decideDomesticChampions, teamTrophyForMatch } from './career-awards.js';
import { standings } from './career-records.js';
import { DOMESTIC_LEAGUES, FULL_SEASON_BREAKS, FULL_SEASON_MATCHDAYS, leagueRound, scheduledLeagueFixture } from './league-schedule.js';

const clubs = DOMESTIC_LEAGUES.flatMap((league, leagueIndex) =>
  Array.from({ length: leagueIndex < 3 ? 20 : 18 }, (_, index) => ({
    name: `${league} ${index}`, code: `${leagueIndex}-${index}`, league,
  })));
const countries = Array.from({ length: 21 }, (_, index) => ({ name: `Country ${index}`, code: `N${index}` }));

test('full career season saves a complete double round robin for every league', () => {
  const season = 1, records = [], simulatedFixtures = [];
  const team = clubs[0], members = clubs.filter((club) => club.league === team.league);
  for (let matchday = 1; matchday <= FULL_SEASON_MATCHDAYS; matchday++) {
    const fixture = scheduledLeagueFixture(members, team, matchday);
    const qualifier = [FULL_SEASON_BREAKS[1], FULL_SEASON_BREAKS[2], FULL_SEASON_BREAKS[5]].includes(matchday);
    const record = fixture
      ? { season, matchday, competition: team.league, home: team.name, away: (fixture.home === team ? fixture.away : fixture.home).name, homeGoals: 2, awayGoals: 1, fixtureHome: fixture.home.name }
      : { season, matchday, competition: qualifier ? 'WORLD CUP QUALIFIER' : 'FRIENDLY', home: countries[0].name, away: countries[1].name, homeGoals: 1, awayGoals: 1, international: true };
    const results = generateDomesticMatchday(record, simulatedFixtures, clubs, countries);
    records.push(record);
    simulatedFixtures.push(...results);
    assert.deepEqual(generateDomesticMatchday(record, simulatedFixtures, clubs, countries), []);
    if (qualifier) {
      const matches = [record, ...results.filter((result) => result.competition === 'WORLD CUP QUALIFIER')];
      assert.equal(matches.length, 10);
      assert.equal(new Set(matches.flatMap((match) => [match.home, match.away])).size, 20);
    }
  }
  const tables = standings([...records, ...simulatedFixtures]);
  const champions = decideDomesticChampions({ season, records, simulatedFixtures, clubs });
  assert.equal(champions.length, 6);
  for (const league of DOMESTIC_LEAGUES) {
    const members = clubs.filter((club) => club.league === league);
    const table = tables.find((entry) => entry.competition === league);
    assert.equal(table.rows.length, members.length);
    assert.ok(table.rows.every((row) => row.played === 2 * (members.length - 1)));
    const champion = champions.find((award) => award.name === `${league} CHAMPION`);
    assert.equal(champion.winner.name, table.rows[0].name);
    assert.equal(champion.winner.score, table.rows[0].points);
  }
  const incomplete = simulatedFixtures.filter((match) => !(match.competition === DOMESTIC_LEAGUES[1] && leagueRound(match.matchday) === 1));
  assert.equal(decideDomesticChampions({ season, records, simulatedFixtures: incomplete, clubs }).length, 5);
});

test('career competitions use league rounds and separate tournament breaks', () => {
  const options = { season: 1, scheduleVersion: 2, league: 'BUNDESLIGA', leagueSize: 18, flag: '🇩🇪' };
  assert.deepEqual(careerCompetition({ ...options, matchday: 1, international: false }), { name: 'BUNDESLIGA', knockout: false });
  for (const matchday of FULL_SEASON_BREAKS.slice(0, 3)) {
    assert.deepEqual(careerCompetition({ ...options, matchday, international: true }), { name: 'WORLD CUP', knockout: false });
  }
  assert.deepEqual(careerCompetition({ ...options, matchday: FULL_SEASON_BREAKS[3], international: true }), { name: 'WORLD CUP', knockout: true });
  assert.deepEqual(careerCompetition({ ...options, matchday: FULL_SEASON_BREAKS[7], international: true }), { name: 'WORLD CUP', knockout: true });
  assert.deepEqual(careerCompetition({ ...options, season: 2, matchday: FULL_SEASON_BREAKS[1], international: true }), { name: 'WORLD CUP QUALIFIER', knockout: false });
  const lastRounds = Array.from({ length: FULL_SEASON_MATCHDAYS }, (_, index) => index + 1).filter((day) => leagueRound(day) > 34);
  assert.equal(lastRounds.length, 4);
  for (const day of lastRounds) assert.equal(careerCompetition({ ...options, matchday: day, international: false }).name, 'FRIENDLY');
});

test('the full-season World Cup final requires both prior knockout wins', () => {
  const match = (matchday) => ({ season: 1, matchday, scheduleVersion: 2, competition: 'WORLD CUP', home: 'USA', away: 'Other', homeGoals: 1, awayGoals: 0 });
  const first = match(FULL_SEASON_BREAKS[4]), second = match(FULL_SEASON_BREAKS[6]), final = match(FULL_SEASON_BREAKS[7]);
  assert.equal(competitionStage(final, [first]), 'PLACEMENT MATCH');
  assert.equal(teamTrophyForMatch(final, [first]), null);
  assert.equal(competitionStage(final, [first, second]), 'FINAL');
  assert.equal(teamTrophyForMatch(final, [first, second]).name, 'WORLD CUP');
});
