import test from 'node:test';
import assert from 'node:assert/strict';
import { careerHash } from './career-fixtures.js';
import { careerSquad } from './career-development.js';
import { resolveTransferRumors } from './career-transfers.js';

const teams = [
  { name: 'Club A', code: 'A', league: 'PREMIER LEAGUE' },
  { name: 'Club B', code: 'B', league: 'SERIE A' },
];
const leagues = teams.map((team) => ({ league: team.league, teams: [team] }));
const positions = ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'CM', 'RW', 'LW', 'ST', 'GK', 'CB', 'LB', 'CM', 'RW', 'ST', 'ST'];
const base = Object.fromEntries(teams.map((team) => [team.code, positions.map((position, index) => ({
  name: `${team.code} ${index}`, number: index + 1, position, appearance: {},
}))]));
const rosterByTeam = (career) => (code) => {
  const team = teams.find((item) => item.code === code);
  return careerSquad(career, team, base[code].slice(0, 11), base[code].slice(11));
};
const rumorId = Array.from({ length: 10000 }, (_, index) => `rumor-${index}`)
  .find((id) => {
    const roll = careerHash(`${id}:decision`) / 4294967296;
    return roll > 0.38 && roll < 0.45;
  });
assert.ok(rumorId);

function scenario({ rating = 9, sourceWins = false, draw = false } = {}) {
  const career = { transferRumors: [{ id: rumorId, season: 2, matchday: 20, window: 'winter', playerId: 'A:A 10', player: 'A 10', fromCode: 'A', toCode: 'B', confirmed: false }] };
  const results = [
    { season: 2, competition: 'PREMIER LEAGUE', home: 'Club A', away: 'Other A', homeGoals: draw ? 0 : Number(sourceWins), awayGoals: draw ? 0 : Number(!sourceWins) },
    { season: 2, competition: 'SERIE A', home: 'Club B', away: 'Other B', homeGoals: draw ? 0 : Number(!sourceWins), awayGoals: draw ? 0 : Number(sourceWins) },
  ];
  const candidates = [{ id: 'A:A 10', competitions: { 'PREMIER LEAGUE': { appearances: 1, ratingSum: rating, goals: 0, assists: 0, saves: 0 } } }];
  const options = { season: 2, matchday: 23, window: 'winter', leagues, results, candidates, rosterByTeam: rosterByTeam(career) };
  return { career, options };
}

test('a completed cross-league transfer changes both squads and survives reload', () => {
  const { career, options } = scenario();
  assert.equal(resolveTransferRumors(career, options).length, 1);
  assert.equal(career.transferRumors[0].confirmed, true);
  const saved = JSON.parse(JSON.stringify(career));
  const source = rosterByTeam(saved)('A');
  const destination = rosterByTeam(saved)('B');
  assert.equal(source.starters.length, 11);
  assert.ok(![...source.starters, ...source.bench].some((player) => player.rosterId === 'A:A 10'));
  assert.equal([...destination.starters, ...destination.bench].filter((player) => player.rosterId === 'A:A 10').length, 1);
  assert.equal(new Set([...destination.starters, ...destination.bench].map((player) => player.number)).size, destination.starters.length + destination.bench.length);
  assert.deepEqual(resolveTransferRumors(career, options), []);
  assert.equal(career.playerTransfers.length, 1);
});

test('team results and player performance independently affect transfer decisions', () => {
  const weakTeam = scenario({ rating: 7, sourceWins: false });
  const strongTeam = scenario({ rating: 7, sourceWins: true });
  assert.equal(resolveTransferRumors(weakTeam.career, weakTeam.options).length, 1);
  assert.equal(resolveTransferRumors(strongTeam.career, strongTeam.options).length, 0);
  const strongPlayer = scenario({ rating: 10, draw: true });
  const weakPlayer = scenario({ rating: 4, draw: true });
  assert.equal(resolveTransferRumors(strongPlayer.career, strongPlayer.options).length, 1);
  assert.equal(resolveTransferRumors(weakPlayer.career, weakPlayer.options).length, 0);
});

test('missing match data does not fabricate a transfer', () => {
  const { career, options } = scenario();
  options.results = [];
  assert.deepEqual(resolveTransferRumors(career, options), []);
  assert.equal(career.transferRumors[0].resolution, 'insufficient-data');
  const invalid = scenario();
  invalid.options.candidates[0].competitions['PREMIER LEAGUE'].ratingSum = undefined;
  assert.deepEqual(resolveTransferRumors(invalid.career, invalid.options), []);
  assert.equal(invalid.career.transferRumors[0].resolution, 'insufficient-data');
});

test('summer rumors resolve only during the summer window', () => {
  const { career, options } = scenario();
  career.transferRumors[0].window = 'summer';
  assert.deepEqual(resolveTransferRumors(career, options), []);
  assert.equal(career.transferRumors[0].resolved, undefined);
  assert.equal(resolveTransferRumors(career, { ...options, window: 'summer', matchday: 46 }).length, 1);
});

test('a club cannot transfer away its last goalkeeper', () => {
  const { career, options } = scenario();
  Object.assign(career.transferRumors[0], { playerId: 'A:A 0', player: 'A 0' });
  options.candidates[0].id = 'A:A 0';
  const originalRoster = options.rosterByTeam;
  options.rosterByTeam = (code) => {
    const squad = originalRoster(code);
    if (code === 'A') squad.bench = squad.bench.filter((player) => player.position !== 'GK');
    return squad;
  };
  assert.deepEqual(resolveTransferRumors(career, options), []);
  assert.equal(career.transferRumors[0].resolution, 'squad-unavailable');
});

test('legacy careers use their saved league results for transfer decisions', () => {
  const { career, options } = scenario();
  options.legacyCompetition = 'LEAGUE';
  options.results = [{ season: 2, competition: 'LEAGUE', home: 'Club A', away: 'Club B', homeGoals: 0, awayGoals: 3 }];
  options.candidates[0].competitions = { LEAGUE: options.candidates[0].competitions['PREMIER LEAGUE'] };
  assert.equal(resolveTransferRumors(career, options).length, 1);
});

test('a returning player is not duplicated and an incoming keeper can replace a departing one', () => {
  const career = { playerTransfers: [
    { playerId: 'A:A 10', player: base.A[10], fromCode: 'A', toCode: 'B' },
    { playerId: 'A:A 10', player: base.A[10], fromCode: 'B', toCode: 'A' },
    { playerId: 'A:A 11', player: base.A[11], fromCode: 'A', toCode: 'B' },
    { playerId: 'B:B 0', player: base.B[0], fromCode: 'B', toCode: 'A' },
    { playerId: 'A:A 0', player: base.A[0], fromCode: 'A', toCode: 'B' },
  ] };
  const squad = rosterByTeam(career)('A');
  assert.equal(squad.starters[0].rosterId, 'B:B 0');
  assert.equal([...squad.starters, ...squad.bench].filter((player) => player.rosterId === 'A:A 10').length, 1);
});

test('a promoted reserve changes ownership when transferred', () => {
  const { career, options } = scenario();
  career.reservePlayers = [{ id: 'reserve-1', name: 'Prospect', teamCode: 'A', team: 'Club A', league: 'PREMIER LEAGUE', position: 'ST', number: 30, rating: 85, status: 'first-team' }];
  Object.assign(career.transferRumors[0], { playerId: 'A:Prospect', player: 'Prospect' });
  options.candidates[0].id = 'A:Prospect';
  assert.equal(resolveTransferRumors(career, options).length, 1);
  assert.equal(career.reservePlayers[0].teamCode, 'B');
  assert.equal(rosterByTeam(career)('B').starters.filter((player) => player.rosterId === 'A:Prospect').length, 1);
  assert.ok(![...rosterByTeam(career)('A').starters, ...rosterByTeam(career)('A').bench].some((player) => player.name === 'Prospect'));
});
