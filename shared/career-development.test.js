import test from 'node:test';
import assert from 'node:assert/strict';
import { careerSquad, developCareerReserves, generateReserveIntake, generateTransferRumors } from './career-development.js';
import { secondDivisionClubs } from '../src/second-division-clubs.js';

const leagues = [...new Set(secondDivisionClubs.map((team) => team.league))].map((league) => ({
  league, teams: secondDivisionClubs.filter((team) => team.league === league),
}));

test('each division gets twenty unique prospects across clubs once per season', () => {
  const career = { name: 'Rookie' };
  const intake = generateReserveIntake(career, 2, leagues);
  assert.equal(intake.length, leagues.length * 20);
  assert.equal(new Set(intake.map((player) => player.id)).size, intake.length);
  assert.equal(new Set(intake.map((player) => player.name)).size, intake.length);
  for (const { league, teams } of leagues) {
    const players = intake.filter((player) => player.league === league);
    assert.equal(players.length, 20);
    assert.equal(new Set(players.map((player) => player.teamCode)).size, Math.min(20, teams.length));
    assert.ok(players.every((player) => player.status === 'reserve' && player.rating < player.potential && player.potential >= 78));
  }
  assert.deepEqual(generateReserveIntake(career, 2, leagues), []);
  const saved = JSON.parse(JSON.stringify(career));
  const next = generateReserveIntake(saved, 3, leagues, intake.map((player) => player.name));
  assert.equal(new Set([...intake, ...next].map((player) => player.name)).size, intake.length + next.length);
});

test('prospects age and develop once per completed season up to their potential', () => {
  const career = { reservePlayers: [{ id: 'prospect', joinedSeason: 2, lastProgressedSeason: 1, age: 18, rating: 65, potential: 82, status: 'reserve' }] };
  developCareerReserves(career, 2);
  assert.equal(career.reservePlayers[0].age, 19);
  assert.equal(career.reservePlayers[0].status, 'bench');
  const saved = structuredClone(career);
  developCareerReserves(career, 2);
  assert.deepEqual(career, saved);
  for (let season = 3; season <= 12; season++) developCareerReserves(career, season);
  assert.equal(career.reservePlayers[0].rating, 82);
  assert.equal(career.reservePlayers[0].status, 'first-team');
});

test('promoted prospects occupy distinct squad places with unique numbers', () => {
  const starters = ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'CM', 'RW', 'LW', 'ST'].map((position, index) => ({ name: `Starter ${index}`, position, number: index + 1 }));
  const bench = ['GK', 'CB', 'LB', 'CM', 'RW', 'ST', 'ST'].map((position, index) => ({ name: `Bench ${index}`, position, number: index + 12 }));
  const reservePlayers = [
    { id: 'one', name: 'One', teamCode: 'A', league: 'old division', position: 'ST', number: 10, rating: 85, status: 'first-team' },
    { id: 'two', name: 'Two', teamCode: 'A', league: 'old division', position: 'ST', number: 10, rating: 82, status: 'first-team' },
    { id: 'three', name: 'Three', teamCode: 'A', league: 'old division', position: 'CM', number: 10, rating: 70, status: 'bench' },
    { id: 'four', name: 'Four', teamCode: 'A', position: 'CM', number: 20, rating: 60, status: 'reserve' },
  ];
  const squad = careerSquad({ reservePlayers }, { code: 'A', league: 'new division' }, starters, bench);
  const all = [...squad.starters, ...squad.bench];
  assert.equal(squad.starters.find((player) => player.position === 'ST').name, 'One');
  assert.deepEqual(all.filter((player) => player.isReserve).map((player) => player.name).sort(), ['One', 'Three', 'Two']);
  assert.equal(new Set(all.map((player) => player.number)).size, all.length);
  assert.equal(starters[10].name, 'Starter 10');
  const protectedSquad = careerSquad({ reservePlayers }, { code: 'A' }, starters, bench, { protectedStarterIndex: 10, protectedNumber: 10 });
  assert.equal(protectedSquad.starters[10].name, 'Starter 10');
  assert.ok(protectedSquad.bench.some((player) => player.name === 'One'));
  assert.ok([...protectedSquad.starters, ...protectedSquad.bench].filter((player) => player.isReserve).every((player) => player.number !== 10));
});

test('window rumors use real squad players and do not duplicate on reload', () => {
  const league = { league: 'TEST', teams: [{ name: 'Club A', code: 'A' }, { name: 'Club B', code: 'B' }] };
  const rosterByTeam = (code) => ({
    starters: Array.from({ length: 11 }, (_, index) => ({ name: `${code} Player ${index}`, rosterId: `${code}:${index}`, position: index ? 'ST' : 'GK' })),
    bench: [{ name: `${code} Backup`, rosterId: `${code}:backup`, position: 'GK' }],
  });
  const career = { name: 'Rookie' };
  const options = { season: 2, matchday: 23, window: 'winter', leagues: [league], rosterByTeam };
  const rumors = generateTransferRumors(career, options);
  assert.equal(rumors.length, 2);
  assert.ok(rumors.every((rumor) => rumor.player.startsWith(`${rumor.fromCode} Player`) && rumor.fromCode !== rumor.toCode && !rumor.confirmed));
  assert.deepEqual(generateTransferRumors(JSON.parse(JSON.stringify(career)), options), []);
});
