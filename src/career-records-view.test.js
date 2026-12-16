import assert from 'node:assert/strict';
import test from 'node:test';
import { renderCareerRecords } from './career-records-view.js';
import { createStatLine } from '../shared/match-stats.js';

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
