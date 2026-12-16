import assert from 'node:assert/strict';
import test from 'node:test';
import { renderCareerRecords } from './career-records-view.js';
import { createStatLine } from '../shared/match-stats.js';
import { recordSecondDivisionMatchday, secondDivisionResults } from '../shared/second-division-season.js';
import { secondDivisionClubs } from './second-division-clubs.js';

test('record book handles empty saves, season selection, and escaped team names', () => {
  const career = { season: 2, records: [] };
  assert.match(renderCareerRecords(career, null), /No recorded matches this season/);
  career.records.push({ season: 1, competition: 'LEAGUE', home: '<Club>', away: 'Other', homeGoals: 1, awayGoals: 0, shootout: null, team: createStatLine(), player: createStatLine(), rating: 6 });
  const html = renderCareerRecords(career, 1);
  assert.match(html, /STANDINGS · SEASON 1/);
  assert.match(html, /&lt;Club&gt;/);
  assert.doesNotMatch(html, /<Club>/);
  assert.match(renderCareerRecords(career, 99), /STANDINGS · SEASON 2/);
});

test('major award history escapes names and exposes pending ceremonies', () => {
  const award = { season: 1, name: "BALLON D'OR", kind: 'individual', unit: 'points', winner: { name: '<Player>', team: 'A&B', isPlayer: true, score: 21 }, finalists: [{ name: '<Player>', team: 'A&B', score: 21 }, { name: 'Rival', team: 'Other', score: 20 }] };
  const html = renderCareerRecords({ season: 2, records: [], awards: [award], awardCeremonies: [[award]] }, null);
  assert.match(html, /data-award-ceremony/);
  assert.match(html, /&lt;Player&gt;/);
  assert.match(html, /A&amp;B/);
  assert.doesNotMatch(html, /<Player>/);
  assert.match(html, /SHORTLIST: /);
});

test('record book only offers ceremonies for completed seasons', () => {
  const award = { season: 2, name: 'CUP', kind: 'team', winner: { name: 'Club', team: 'Club', isPlayer: true }, finalists: [] };
  const career = { season: 2, records: [], awards: [award], awardCeremonies: [[award]] };
  assert.doesNotMatch(renderCareerRecords(career, null), /data-award-ceremony/);
  career.season = 3;
  assert.match(renderCareerRecords(career, null), /data-award-ceremony/);
});

test('current season shows provisional races against simulated rivals', () => {
  const career = { season: 1, name: 'Rookie', club: 'Club', role: 'attacker', records: [1, 2, 4].map((matchday) => ({
    season: 1, matchday, competition: 'LEAGUE', home: 'Club', away: 'Other', homeGoals: 1, awayGoals: 0,
    team: createStatLine(), player: { ...createStatLine(), goals: 2 }, rating: 9, rivalTeams: ['A', 'B'], rivals: [],
  })) };
  const rivals = [{ id: 'C:Rival', name: 'Rival', team: 'Rivals', teamCode: 'C', role: 'attacker', international: false }];
  const html = renderCareerRecords(career, 1, rivals);
  assert.match(html, /PROVISIONAL AWARD RACES/);
  assert.match(html, /BALLON D&#39;OR/);
  assert.match(html, /Rival/);
  assert.match(html, /No major awards decided yet/);
});

test('calendar and standings display saved simulated scores alongside the career match', () => {
  const career = {
    season: 1,
    records: [{ season: 1, matchday: 1, competition: 'ACADEMY LEAGUE', home: 'Club', away: 'Rival', homeGoals: 1, awayGoals: 0, team: createStatLine(), player: null }],
    simulatedFixtures: [{ season: 1, matchday: 1, competition: 'ACADEMY LEAGUE', home: '<Other>', away: 'Fourth', homeGoals: 3, awayGoals: 2, backfilled: true }],
  };
  const html = renderCareerRecords(career, 1);
  assert.match(html, /MATCHDAY 1 · 2 RESULTS/);
  assert.match(html, /&lt;Other&gt;/);
  assert.match(html, /3 – 2/);
  assert.match(html, /SIM · BACKFILLED/);
  assert.match(html, /YOUR MATCH/);
  assert.match(html, /<span class="records-position" aria-label="Position 1">1<\/span> &lt;Other&gt;<\/th><td>1<\/td><td>1<\/td>/);
  assert.match(html, /<span class="records-position" aria-label="Position 2">2<\/span> Club<\/th>/);
});

test('second-division saved results appear in standings and the calendar', () => {
  const career = { season: 1, matchday: 2, records: [] };
  recordSecondDivisionMatchday(career, { season: 1, matchday: 1 }, secondDivisionClubs);
  const match = secondDivisionResults(career, 1)[0];
  const html = renderCareerRecords(career, 1);
  assert.match(html, /<h4>EFL CHAMPIONSHIP<\/h4>/);
  assert.ok(html.includes(`${match.homeGoals} – ${match.awayGoals}`));
  assert.ok(html.includes(match.home));
  assert.match(html, /MATCHDAY 1 · 60 RESULTS/);
});

test('calendar displays scheduled home and away order for a career away fixture', () => {
  const career = {
    season: 1,
    records: [{ season: 1, matchday: 1, competition: 'PREMIER LEAGUE', home: 'Club', away: 'Rival', fixtureHome: 'Rival', homeGoals: 2, awayGoals: 1, team: createStatLine(), player: null }],
  };
  assert.match(renderCareerRecords(career, 1), /<td>Rival<\/td><td>1 – 2<\/td><td>Club<\/td><td>YOUR MATCH<\/td>/);
});

test('standings show the five latest saved league results in chronological order', () => {
  const career = {
    season: 1,
    records: [{ season: 1, matchday: 3, competition: 'PREMIER LEAGUE', home: 'Club', away: 'Other', homeGoals: 1, awayGoals: 1, team: createStatLine(), player: null }],
    simulatedFixtures: [
      ...[6, 1, 5, 2, 4].map((matchday) => ({
        season: 1, matchday, competition: 'PREMIER LEAGUE', home: 'Other', away: 'Club',
        homeGoals: matchday === 5 ? 2 : 0, awayGoals: matchday === 5 ? 0 : 1,
      })),
      { season: 1, matchday: 7, competition: 'PIXEL CUP', home: 'Club', away: 'Other', homeGoals: 0, awayGoals: 3 },
    ],
  };
  const html = renderCareerRecords(career, 1);
  const row = html.match(/<tr><th scope="row"><span class="records-position"[^>]*>[^<]+<\/span> Club<\/th>.*?<\/tr>/)?.[0];
  assert.ok(row);
  assert.deepEqual([...row.matchAll(/aria-label="(Win|Draw|Loss)(?:, most recent)?"/g)].map((match) => match[1]), ['Win', 'Draw', 'Win', 'Loss', 'Win']);
  assert.match(row, /aria-label="Win, most recent"/);
});

test('complete league tables show clearly labeled reference zones, while partial tables do not', () => {
  const fixtures = Array.from({ length: 10 }, (_, index) => ({
    season: 1, matchday: 1, competition: 'PREMIER LEAGUE',
    home: `Home ${index}`, away: `Away ${index}`, homeGoals: 2, awayGoals: 0,
  }));
  const html = renderCareerRecords({ season: 1, records: [], simulatedFixtures: fixtures }, 1);
  assert.equal((html.match(/class="records-zone-champions"/g) || []).length, 4);
  assert.equal((html.match(/class="records-zone-europa"/g) || []).length, 1);
  assert.equal((html.match(/class="records-zone-relegation"/g) || []).length, 3);
  assert.match(html, /European places follow the final league table\. Promotions and relegations show completed saved season outcomes/);
  const partial = renderCareerRecords({ season: 1, records: [], simulatedFixtures: fixtures.slice(0, 9) }, 1);
  assert.doesNotMatch(partial, /EUROPEAN PLACES/);
});
