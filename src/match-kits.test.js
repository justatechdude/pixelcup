import test from 'node:test';
import assert from 'node:assert/strict';
import { availableKits, kitDistance, selectMatchKits } from './match-kits.js';
import { clubLeagueByCode } from './league-clubs.js';

const arsenal = { code: 'ARS', color: '#e53542', accent: '#ffffff' };
const manUnited = { code: 'MAN', color: '#d52e35', accent: '#ffffff' };
const unknown = { code: 'UNKNOWN', color: '#e53542', accent: '#ffffff' };

test('every domestic club has sourced home and away color choices', () => {
  for (const code of Object.keys(clubLeagueByCode)) {
    const kits = availableKits({ code });
    assert.ok(kits.some((kit) => kit.id === 'home'), `${code} has no home kit`);
    assert.ok(kits.some((kit) => kit.id === 'away'), `${code} has no away kit`);
    for (const kit of kits) {
      assert.match(kit.color, /^#[0-9a-f]{6}$/i);
      assert.match(kit.accent, /^#[0-9a-f]{6}$/i);
    }
  }
});

test('automatic selection avoids a clash using an available away kit', () => {
  const kits = selectMatchKits(arsenal, manUnited);
  assert.equal(kits.home.id, 'home');
  assert.equal(kits.away.id, 'away');
  assert.equal(kits.clash, false);
  assert.notEqual(kits.home.color, kits.away.color);
});

test('manual selection is respected and the other team adjusts', () => {
  const kits = selectMatchKits(arsenal, manUnited, { home: 'away' });
  assert.equal(kits.home.id, 'away');
  assert.equal(kits.away.id, 'home');
  assert.equal(kits.clash, false);
  assert.throws(() => selectMatchKits(arsenal, manUnited, { away: 'unknown' }), /Unknown kit/);
});

test('missing verified kits retain existing game colors and report clashes', () => {
  assert.deepEqual(availableKits(unknown), []);
  const kits = selectMatchKits(unknown, { ...unknown, code: 'OTHER' });
  assert.equal(kits.home.color, unknown.color);
  assert.equal(kits.away.color, unknown.color);
  assert.equal(kits.home.verified, false);
  assert.equal(kits.clash, true);
  assert.equal(kitDistance(kits.home.color, kits.away.color), 0);
});

test('automatic selection can change the home side when the away side has no alternative', () => {
  const kits = selectMatchKits(arsenal, unknown);
  assert.equal(kits.home.id, 'away');
  assert.equal(kits.away.verified, false);
  assert.equal(kits.clash, false);
});

test('a manually selected clash is reported rather than silently overridden', () => {
  const kits = selectMatchKits(arsenal, manUnited, { home: 'home', away: 'home' });
  assert.equal(kits.home.id, 'home');
  assert.equal(kits.away.id, 'home');
  assert.equal(kits.clash, true);
});