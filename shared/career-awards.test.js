import assert from 'node:assert/strict';
import test from 'node:test';
import { availableAwardCeremonies, awardScene, ballonCountdown, buildAwardCandidates, competitionStage, decideLeagueChampion, decideSeasonAwards, teamTrophyForMatch } from './career-awards.js';
import { createStatLine } from './match-stats.js';
import { generateMatchdayResults } from './career-fixtures.js';
import { standings } from './career-records.js';

const rival = { id: 'B:Star', teamCode: 'B', team: 'Rivals', name: 'Star', role: 'attacker' };
const keeper = { id: 'C:Keeper', teamCode: 'C', team: 'Keepers', name: 'Keeper', role: 'goalkeeper' };
const stats = (values = {}) => ({ ...createStatLine(), ...values });
const match = (matchday, overrides = {}) => ({
  season: 1, matchday, competition: 'LEAGUE', home: 'Club', away: 'Rivals',
  homeGoals: 1, awayGoals: 0, shootout: null, player: stats(), rating: 6,
  playerRole: 'attacker', bestGoalDistance: 0, rivalTeams: ['A', 'B'], rivals: [],
  ...overrides,
});
const options = (records) => ({ season: 1, records, rivals: [rival, keeper], playerName: 'Player', playerTeam: 'Club', playerRole: 'attacker' });

test('real AI match stats override simulation and absent players do not receive simulated appearances', () => {
  const records = [
    match(1, { rivals: [{ id: rival.id, stats: stats({ goals: 4 }), rating: 10, bestGoalDistance: 30 }] }),
    match(2),
  ];
  const [star, simulated, player] = buildAwardCandidates(options(records));
  assert.equal(star.competitions.LEAGUE.appearances, 1);
  assert.equal(star.competitions.LEAGUE.goals, 4);
  assert.equal(simulated.competitions.LEAGUE.appearances, 2);
  assert.equal(player.competitions.LEAGUE.appearances, 2);
  assert.deepEqual(buildAwardCandidates(options(records)), buildAwardCandidates(options(records)));
});

test('major awards compare recorded player performances against rivals and respect age and positions', () => {
  const records = [1, 2, 3, 4].map((day) => match(day, {
    player: stats({ goals: 4, assists: 2 }), rating: 10, bestGoalDistance: 45,
    rivals: [{ id: rival.id, stats: stats({ goals: 1 }), rating: 7, bestGoalDistance: 14 }],
  }));
  const awards = decideSeasonAwards(options(records));
  for (const id of ['ballon-dor', 'fifa-best', 'golden-boot', 'kopa', 'golden-boy', 'puskas']) {
    assert.equal(awards.find((award) => award.id === id).winner.isPlayer, true, id);
  }
  assert.equal(awards.find((award) => award.id === 'puskas').winner.score, 45);
  assert.equal(awards.find((award) => award.id === 'yashin').winner.name, 'Keeper');
  assert.ok(awards.some((award) => award.name === 'FIFPRO WORLD 11' && award.winner.isPlayer));
  assert.ok(awards.find((award) => award.id === 'ballon-dor').finalists.some((entry) => !entry.isPlayer));
  const older = decideSeasonAwards({ ...options(records.map((record) => ({ ...record, season: 4 }))), season: 4 });
  assert.notEqual(older.find((award) => award.id === 'kopa')?.winner.isPlayer, true);
});

test('AI rivals can win and absent player appearances do not qualify', () => {
  const records = [1, 2, 3].map((day) => match(day, {
    player: null, rating: null,
    rivals: [{ id: rival.id, stats: stats({ goals: 2 }), rating: 9, bestGoalDistance: 25 }],
  }));
  const awards = decideSeasonAwards(options(records));
  assert.equal(awards.find((award) => award.id === 'ballon-dor').winner.name, 'Star');
  assert.ok(!awards.some((award) => award.winner.isPlayer));
});

test('club and national rivals only compete in the corresponding fixtures', () => {
  const records = [match(1, { rivalTeams: ['X', 'Y'] }), match(5, { competition: 'WORLD CUP', international: true, rivalTeams: ['X', 'Y'] })];
  const rivals = [{ ...rival, international: false }, { ...keeper, international: true }];
  const [club, national] = buildAwardCandidates({ ...options(records), rivals });
  assert.ok(club.competitions.LEAGUE);
  assert.equal(club.competitions['WORLD CUP'], undefined);
  assert.ok(national.competitions['WORLD CUP']);
  assert.equal(national.competitions.LEAGUE, undefined);
});

test('full-season award rivals compete in their own leagues, including shorter seasons', () => {
  const rivals = [
    { ...rival, league: 'PREMIER LEAGUE', leagueSize: 20, international: false },
    { ...keeper, league: 'BUNDESLIGA', leagueSize: 18, international: false },
  ];
  const records = [
    match(1, { scheduleVersion: 2, competition: 'PREMIER LEAGUE', rivalTeams: ['X', 'Y'] }),
    match(42, { scheduleVersion: 2, competition: 'FRIENDLY', rivalTeams: ['X', 'Y'] }),
  ];
  const [english, german] = buildAwardCandidates({ ...options(records), rivals });
  assert.equal(english.competitions['PREMIER LEAGUE'].appearances, 2);
  assert.equal(german.competitions.BUNDESLIGA.appearances, 1);
  assert.equal(german.competitions['PREMIER LEAGUE'], undefined);
});

test('news award races use the selected league, including lower division tournament breaks', () => {
  const rivals = [
    { ...rival, league: 'PREMIER LEAGUE', leagueSize: 20, international: false },
    { ...keeper, league: 'EFL CHAMPIONSHIP', leagueSize: 24, international: false },
  ];
  const records = [match(5, { scheduleVersion: 2, competition: 'WORLD CUP', international: true, rivalTeams: ['X', 'Y'] })];
  const candidates = buildAwardCandidates({ ...options(records), rivals });
  assert.equal(candidates[1].competitions['EFL CHAMPIONSHIP'].appearances, 1);
  const awards = decideSeasonAwards({ ...options(records), rivals, domesticLeague: 'EFL CHAMPIONSHIP' });
  const leagueAward = awards.find((award) => award.id === 'league-player');
  assert.ok(leagueAward);
  assert.ok(leagueAward.finalists.every((entry) => entry.team === 'Keepers'));
});

test('transferred players retain their performances for both clubs and leagues', () => {
  const moved = {
    ...rival, id: 'B:Star', teamCode: 'C', team: 'New Club', league: 'SERIE A', leagueSize: 20, international: false,
    leagueSizes: { 'PREMIER LEAGUE': 20, 'SERIE A': 20 },
    transferHistory: [{ season: 1, matchday: 23, fromCode: 'B', fromLeague: 'PREMIER LEAGUE' }],
  };
  const records = [
    match(1, { scheduleVersion: 2, competition: 'PREMIER LEAGUE', rivalTeams: ['A', 'B'], rivals: [{ id: 'B:Star', stats: stats({ goals: 1 }), rating: 7 }] }),
    match(24, { scheduleVersion: 2, competition: 'SERIE A', rivalTeams: ['A', 'C'], rivals: [{ id: 'B:Star', stats: stats({ goals: 2 }), rating: 8 }] }),
  ];
  const [candidate] = buildAwardCandidates({ ...options(records), rivals: [moved] });
  assert.equal(candidate.competitions['PREMIER LEAGUE'].goals, 1);
  assert.equal(candidate.competitions['SERIE A'].goals, 2);
});

test('legacy league awards remain available when rivals have domestic league metadata', () => {
  const records = [match(1, { competition: 'ACADEMY LEAGUE', player: stats({ goals: 3 }), rating: 10 })];
  const awards = decideSeasonAwards({ ...options(records), rivals: [{ ...rival, league: 'PREMIER LEAGUE', team: 'Club' }] });
  assert.ok(awards.some((award) => award.id === 'golden-boot' && award.winner.isPlayer));
});

test('team trophies require a win and the World Cup requires both earlier rounds', () => {
  const cup = match(3, { competition: 'COPA DEL REY', homeGoals: 1, awayGoals: 1, shootout: 'home' });
  assert.equal(competitionStage(cup, []), 'SINGLE-MATCH FINAL');
  assert.equal(teamTrophyForMatch(cup, []).name, 'COPA DEL REY');
  assert.deepEqual(teamTrophyForMatch({ ...cup, shootout: 'away' }, []).winner, { name: 'Rivals', team: 'Rivals', isPlayer: false });
  const first = match(5, { competition: 'WORLD CUP' });
  const second = match(7, { competition: 'WORLD CUP' });
  const final = match(8, { competition: 'WORLD CUP' });
  assert.equal(competitionStage(final, [first]), 'PLACEMENT MATCH');
  assert.equal(teamTrophyForMatch(final, [first]), null);
  assert.equal(competitionStage(final, [first, second]), 'FINAL');
  assert.equal(teamTrophyForMatch(final, [first, second]).name, 'WORLD CUP');
});

test('league champion uses the same saved results as the standings', () => {
  const clubs = ['Club', 'Rivals', 'Other', 'Fourth'].map((name, index) => ({ name, code: String(index) }));
  const records = [1, 2, 4, 6].map((day) => match(day, { competition: 'ACADEMY LEAGUE', homeGoals: 20, awayGoals: 0 }));
  const simulatedFixtures = records.flatMap((record) => generateMatchdayResults(record, [], clubs, [{ name: 'X', code: 'X' }, { name: 'Y', code: 'Y' }]));
  const champion = decideLeagueChampion({ season: 1, records, simulatedFixtures, clubs });
  assert.equal(champion.winner.name, 'Club');
  assert.equal(champion.winner.score, 12);
  assert.equal(champion.winner.isPlayer, true);
  const leader = standings([...records, ...simulatedFixtures]).find((table) => table.competition === 'ACADEMY LEAGUE').rows[0];
  assert.equal(champion.winner.name, leader.name);
  assert.equal(champion.winner.score, leader.points);
  assert.deepEqual(decideLeagueChampion({ season: 1, records, simulatedFixtures, clubs }), champion);
  assert.equal(decideLeagueChampion({ season: 1, records: records.slice(1), simulatedFixtures, clubs }), null);
  assert.throws(() => decideLeagueChampion({ season: 1, records, simulatedFixtures, clubs: clubs.slice(0, 3) }), /even number/);
});

test('ceremony script references each earned award, actual rival and winning team', () => {
  const awards = [
    { season: 1, name: "BALLON D'OR", kind: 'individual', unit: 'points', winner: { score: 30 }, finalists: [{}, { name: 'Rival', score: 20 }] },
    { season: 1, name: 'COPA DEL REY', kind: 'team', winner: { team: 'Club' } },
  ];
  const scene = awardScene(awards, 'Player');
  assert.equal(scene.scene, 'awards');
  assert.match(scene.lines[1].text, /BALLON D'OR.*Player.*Rival/);
  assert.match(scene.lines[2].text, /Club.*COPA DEL REY/);
  assert.match(awardScene([awards[1]], 'Player').lines[0].text, /Club, please come to the stage/);
});

test('ceremonies remain queued until their season ends, including mixed and older queues', () => {
  const prior = { season: 1, id: 'old' };
  const current = { season: 2, id: 'cup' };
  const later = { season: 3, id: 'future' };
  const career = { season: 2, awardCeremonies: [[current], [prior, current], [later]] };
  assert.deepEqual(availableAwardCeremonies(career), [{ index: 1, awards: [prior] }]);
  assert.deepEqual(career.awardCeremonies, [[current], [prior, current], [later]]);
  career.season = 3;
  assert.deepEqual(availableAwardCeremonies(career), [
    { index: 0, awards: [current] },
    { index: 1, awards: [prior, current] },
  ]);
});

test('Ballon d’Or stores ten unique real roster candidates in voting order and reveals them in reverse', () => {
  const look = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' };
  const rivals = Array.from({ length: 12 }, (_, index) => ({
    id: `T${index}:Player ${index}`, teamCode: `T${index}`, team: `Team ${index}`, name: `Player ${index}`,
    role: 'attacker', international: false, appearance: look,
  }));
  rivals.push({ ...rivals[0], id: 'OTHER:Player 0', team: 'Other Team', teamCode: 'OTHER' });
  const records = [1, 2, 4].map((day) => match(day, {
    player: stats({ goals: 20 }), rating: 10, rivalTeams: ['X', 'Y'],
  }));
  const award = decideSeasonAwards({ ...options(records), rivals }).find((item) => item.id === 'ballon-dor');
  assert.equal(award.winner.isPlayer, true);
  assert.equal(award.finalists.length, 10);
  assert.equal(new Set(award.finalists.map((entry) => entry.name)).size, 10);
  assert.ok(award.finalists.slice(1).every((entry) => rivals.some((rival) => rival.id === entry.rosterId)));
  const frames = ballonCountdown(award, rivals);
  assert.deepEqual(frames.map((frame) => frame.rank), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  assert.equal(frames[0].name, award.finalists[9].name);
  assert.deepEqual(frames[0].appearance, look);
  assert.equal(frames[9].isPlayer, true);
});

test('archived Ballon d’Or shortlists use only the real players they saved', () => {
  const appearance = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' };
  const award = { winner: { name: 'Player', team: 'Club', isPlayer: true }, finalists: [
    { name: 'Player', team: 'Club', isPlayer: true, score: 30 },
    { name: 'Star', team: 'Rivals', isPlayer: false, score: 25 },
  ] };
  const frames = ballonCountdown(award, [{ ...rival, appearance }]);
  assert.deepEqual(frames.map((frame) => frame.rank), [2, 1]);
  assert.equal(frames[0].name, 'Star');
});
