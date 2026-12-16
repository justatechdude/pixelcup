import assert from 'node:assert/strict';
import test from 'node:test';
import { leagueSchedule } from './league-schedule.js';

for (const size of [18, 20]) {
  test(`${size}-team leagues play every opponent home and away`, () => {
    const clubs = Array.from({ length: size }, (_, i) => ({ name: `Club ${i}` }));
    const schedule = leagueSchedule(clubs);
    assert.equal(schedule.length, 2 * (size - 1));
    const fixtures = schedule.flat();
    for (const round of schedule) {
      assert.equal(round.length, size / 2);
      assert.equal(new Set(round.flatMap(({ home, away }) => [home.name, away.name])).size, size);
    }
    for (const club of clubs) {
      const home = fixtures.filter((fixture) => fixture.home === club);
      const away = fixtures.filter((fixture) => fixture.away === club);
      assert.equal(home.length, size - 1);
      assert.equal(away.length, size - 1);
      assert.equal(new Set(home.map((fixture) => fixture.away)).size, size - 1);
      assert.equal(new Set(away.map((fixture) => fixture.home)).size, size - 1);
    }
    assert.deepEqual(clubs.map(({ name }) => name), Array.from({ length: size }, (_, i) => `Club ${i}`));
  });
}

test('invalid league participants are rejected', () => {
  assert.throws(() => leagueSchedule([]), /even number/);
  assert.throws(() => leagueSchedule([{ name: 'A' }, { name: 'A' }]), /distinct/);
  assert.throws(() => leagueSchedule([{ name: 'A' }, { name: 'B' }, { name: 'C' }]), /even number/);
  assert.throws(() => leagueSchedule([{ name: '' }, { name: 'B' }]), /named/);
});
