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
