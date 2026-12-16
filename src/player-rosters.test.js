import test from 'node:test';
import assert from 'node:assert/strict';
import { playerBenches, playerRosters } from './player-rosters.js';
import { additionalClubs, additionalClubSquads } from './european-clubs.js';
import { additionalInternationalTeams, additionalInternationalSquads } from './international-teams.js';
import { teamCoaches } from './team-coaches.js';
import { clubLeagueByCode, leagueClubs, leagueClubSources, leagueClubSquads } from './league-clubs.js';
import { restOfWorldClubs, restOfWorldSources, restOfWorldSquads } from './rest-of-world.js';
import { secondDivisionClubs, secondDivisionSources, secondDivisionSquads } from './second-division-clubs.js';

test('the top 20 men and women have complete squads without replacing existing teams', () => {
  const men = ['ESP', 'ARG', 'FRA', 'ENG', 'PRT', 'BRA', 'MAR', 'BEL', 'NED', 'COL', 'GER', 'SUI', 'MEX', 'ITA', 'USA', 'CRO', 'JPN', 'SEN', 'NOR', 'URU'];
  const women = ['ESW', 'ENW', 'DEW', 'USW', 'JPW', 'FRW', 'BRW', 'CAW', 'NLW', 'SEW', 'DKW', 'KPW', 'NOW', 'ITW', 'AUW', 'ISW', 'IRW', 'BEW', 'CNW', 'KRW'];
  const additions = [...additionalInternationalTeams.international, ...additionalInternationalTeams.women];
  assert.equal(new Set(additions.map(({ code }) => code)).size, additions.length);
  assert.deepEqual(Object.keys(additionalInternationalSquads).sort(), additions.map(({ code }) => code).sort());
  for (const code of [...men, ...women, 'NGA']) {
    assert.equal(playerRosters[code]?.length, 11, `Missing starters for ${code}`);
    assert.equal(playerBenches[code]?.length, 7, `Missing bench for ${code}`);
  }
  for (const code of Object.keys(playerRosters)) {
    assert.ok(teamCoaches[code], `Missing coach for ${code}`);
  }
});

test('all fourteen additional clubs have distinct, complete squads', () => {
  assert.equal(additionalClubs.length, 14);
  assert.equal(new Set(additionalClubs.map((club) => club.code)).size, 14);
  assert.deepEqual(Object.keys(additionalClubSquads).sort(), additionalClubs.map((club) => club.code).sort());
  for (const { code } of additionalClubs) {
    assert.equal(playerRosters[code].length, 11);
    assert.equal(playerBenches[code].length, 7);
  }
});

test('all six leagues have complete, sourced club squads and coaches', () => {
  const counts = Object.values(clubLeagueByCode).reduce((result, league) => {
    result[league] = (result[league] || 0) + 1;
    return result;
  }, {});
  assert.deepEqual(counts, {
    'BUNDESLIGA': 18, 'PREMIER LEAGUE': 20, 'LA LIGA': 20,
    'LIGUE 1': 18, 'SERIE A': 20, 'LIGA PORTUGAL': 18,
  });
  assert.equal(leagueClubs.length, 94);
  assert.equal(new Set(leagueClubs.map(({ code }) => code)).size, 94);
  assert.deepEqual(Object.keys(leagueClubSquads).sort(), leagueClubs.map(({ code }) => code).sort());
  for (const { code } of leagueClubs) {
    assert.equal(playerRosters[code].length, 11);
    assert.equal(playerBenches[code].length, 7);
    assert.ok(teamCoaches[code]);
    assert.ok(leagueClubSources[code].length);
  }
});

test('Juventus replaces Club Brugge with a playable squad', () => {
  assert.ok(additionalClubs.some(({ code, name }) => code === 'JUV' && name === 'Juventus'));
  assert.ok(!additionalClubs.some(({ code }) => code === 'BRU'));
  assert.equal(playerRosters.JUV[0].name, 'Vicario');
  assert.ok(playerRosters.JUV.some(({ name }) => name === 'Yıldız'));
});

test('rest of world clubs have distinct, sourced playable squads and coaches', () => {
  const codes = restOfWorldClubs.map(({ code }) => code);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual(Object.keys(restOfWorldSquads).sort(), [...codes].sort());
  for (const code of codes) {
    assert.ok(!clubLeagueByCode[code]);
    assert.equal(playerRosters[code].length, 11);
    assert.equal(playerBenches[code].length, 7);
    assert.ok(teamCoaches[code]);
    assert.ok(restOfWorldSources[code].every(({ language, title, revision }) => language && title && revision));
    assert.ok(restOfWorldSources[code].length);
  }
});

test('all six second divisions have sourced playable squads and distinct team codes', () => {
  const counts = {};
  const codes = secondDivisionClubs.map(({ code }) => code);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual(Object.keys(secondDivisionSquads).sort(), [...codes].sort());
  for (const club of secondDivisionClubs) {
    counts[club.league] = (counts[club.league] || 0) + 1;
    assert.ok(!clubLeagueByCode[club.code]);
    assert.ok(!restOfWorldClubs.some(({ code }) => code === club.code));
    assert.equal(playerRosters[club.code].length, 11);
    assert.equal(playerBenches[club.code].length, 7);
    assert.ok(teamCoaches[club.code]);
    assert.ok(secondDivisionSources[club.code].length);
    assert.ok(secondDivisionSources[club.code].every(({ language, title, revision }) => language && title && revision));
  }
  assert.deepEqual(counts, {
    'EFL CHAMPIONSHIP': 24, 'SERIE B': 20, 'SEGUNDA DIVISIÓN': 22,
    '2. BUNDESLIGA': 18, 'LIGUE 2': 18, 'LIGA PORTUGAL 2': 18,
  });
  assert.ok(secondDivisionClubs.filter(({ reserve }) => reserve).length);
});

test('every selectable team has eleven players with valid names, numbers, and appearance data', () => {
  for (const [teamCode, roster] of Object.entries(playerRosters)) {
    assert.equal(roster.length, 11, `${teamCode} must have eleven players`);
    assert.ok(roster.every(({ name }) => typeof name === 'string' && name.trim()), `${teamCode} has an empty name`);
    assert.equal(new Set(roster.map(({ number }) => number)).size, 11, `${teamCode} has duplicate shirt numbers`);

    for (const { number, appearance } of roster) {
      assert.ok(Number.isInteger(number) && number >= 1 && number <= 99, `${teamCode} has an invalid shirt number`);
      assert.match(appearance.skinTone, /^#[\da-f]{6}$/i, `${teamCode} has an invalid skin tone`);
      assert.match(appearance.hairColor, /^#[\da-f]{6}$/i, `${teamCode} has an invalid hair color`);
      assert.ok(['short', 'fade', 'curls', 'braids', 'ponytail', 'long', 'shaved'].includes(appearance.hairStyle), `${teamCode} has an invalid hair style`);
    }
  }
});

test('every selectable team has seven real bench players with unique names, numbers, and appearance data', () => {
  const validPositions = new Set(['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST']);
  assert.deepEqual(Object.keys(playerBenches).sort(), Object.keys(playerRosters).sort());

  for (const [teamCode, starters] of Object.entries(playerRosters)) {
    const bench = playerBenches[teamCode];
    assert.equal(bench.length, 7, `${teamCode} must have seven substitutes`);
    assert.ok(bench.every(({ name }) => !/^Reserve \d+$/.test(name)), `${teamCode} has placeholder substitutes`);
    const squad = [...starters, ...bench];
    assert.equal(new Set(squad.map(({ name }) => name)).size, squad.length, `${teamCode} has duplicate squad names`);
    assert.equal(new Set(squad.map(({ number }) => number)).size, squad.length, `${teamCode} has duplicate squad numbers`);
    assert.ok(squad.every(({ position }) => validPositions.has(position)), `${teamCode} has a missing or invalid position`);

    for (const { number, appearance } of bench) {
      assert.ok(Number.isInteger(number) && number >= 1 && number <= 99, `${teamCode} has an invalid substitute number`);
      assert.match(appearance.skinTone, /^#[\da-f]{6}$/i, `${teamCode} has an invalid substitute skin tone`);
      assert.match(appearance.hairColor, /^#[\da-f]{6}$/i, `${teamCode} has an invalid substitute hair color`);
      assert.ok(['short', 'fade', 'curls', 'braids', 'ponytail', 'long', 'shaved'].includes(appearance.hairStyle), `${teamCode} has an invalid substitute hair style`);
    }
  }
});
