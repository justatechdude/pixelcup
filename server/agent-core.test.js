import test from 'node:test';
import assert from 'node:assert/strict';
import { createAgentPlan, isValidAgentSnapshot } from './agent-core.js';
import { difficultyProfiles } from '../shared/difficulty.js';
import { chooseKeeperReceiver } from '../shared/keeper-pass.js';

function snapshot(overrides = {}) {
  const positions = Array.from({ length: 11 }, (_, index) => ({
    x: index === 0 ? 42 : 180 + (index % 5) * 100,
    y: index === 0 ? 240 : 70 + Math.floor(index / 5) * 120,
    homeX: index === 0 ? 42 : 180 + (index % 5) * 100,
    homeY: index === 0 ? 240 : 70 + Math.floor(index / 5) * 120,
  }));
  return {
    ball: { x: 480, y: 240, vx: 0, vy: 0 },
    home: positions.map((player) => ({ ...player })),
    away: positions.map((player) => ({ ...player, x: 960 - player.x, homeX: 960 - player.homeX })),
    attackRight: true,
    score: [0, 0],
    time: 0,
    difficulty: 'pro',
    ...overrides,
  };
}

test('agent snapshot validation rejects malformed and out-of-bounds state', () => {
  assert.equal(isValidAgentSnapshot(snapshot()), true);
  assert.equal(isValidAgentSnapshot({ ...snapshot(), ball: { x: 961, y: 240, vx: 0, vy: 0 } }), false);
  assert.equal(isValidAgentSnapshot({ ...snapshot(), away: [] }), false);
});

test('agent presses a home player in possession', () => {
  const state = snapshot({
    ball: { x: 480, y: 240, vx: 0, vy: 0 },
    home: snapshot().home.map((player, index) => index === 4 ? { ...player, x: 480, y: 240 } : player),
  });
  assert.equal(createAgentPlan(state).action, 'press');
});

test('agent carries the ball toward the correct goal and shoots in range', () => {
  const state = snapshot({
    ball: { x: 180, y: 240, vx: 0, vy: 0 },
    away: snapshot().away.map((player, index) => index === 5 ? { ...player, x: 180, y: 240 } : player),
  });
  const plan = createAgentPlan(state);
  assert.equal(plan.action, 'shoot');
  assert.equal(plan.aim.x, 8);
  assert.ok(plan.power > 0);
});

test('agent finds an open forward teammate when pressed', () => {
  const initial = snapshot();
  const state = snapshot({
    ball: { x: 400, y: 240, vx: 0, vy: 0 },
    away: initial.away.map((player, index) => index === 5
      ? { ...player, x: 400, y: 240 }
      : index === 6 ? { ...player, x: 250, y: 310 } : player),
  });
  const plan = createAgentPlan(state);
  assert.equal(plan.action, 'pass');
  assert.equal(plan.receiverIndex, 6);
});

test('higher difficulties improve team speed, pressure, and goalkeeper reach', () => {
  const { rookie, pro, legend } = difficultyProfiles;
  assert.ok(rookie.speed < pro.speed && pro.speed < legend.speed);
  assert.ok(rookie.press < pro.press && pro.press < legend.press);
  assert.ok(rookie.keeperReach < pro.keeperReach && pro.keeperReach < legend.keeperReach);
  assert.ok(rookie.keeperReaction < pro.keeperReaction && pro.keeperReaction < legend.keeperReaction);
  assert.ok(legend.keeperReach <= 22 && legend.keeperReaction < 1);
});

test('higher difficulties increase the opponent agent shot power', () => {
  const initial = snapshot();
  const match = {
    ball: { x: 180, y: 240, vx: 0, vy: 0 },
    away: initial.away.map((player, index) => index === 5 ? { ...player, x: 180, y: 240 } : player),
  };
  const powers = ['rookie', 'pro', 'legend'].map((difficulty) => (
    createAgentPlan(snapshot({ ...match, difficulty })).power
  ));
  assert.ok(powers[0] < powers[1] && powers[1] < powers[2]);
});

test('pro agent shoots with enough power to threaten from scoring range', () => {
  const initial = snapshot();
  const state = snapshot({
    ball: { x: 180, y: 240, vx: 0, vy: 0 },
    away: initial.away.map((player, index) => index === 5 ? { ...player, x: 180, y: 240 } : player),
    difficulty: 'pro',
  });
  const plan = createAgentPlan(state);
  assert.equal(plan.action, 'shoot');
  assert.ok(plan.power >= 9);
});

test('keeper distribution favors the user when open and finds another open outlet under pressure', () => {
  const keeper = { x: 42, y: 240, keeper: true };
  const user = { x: 220, y: 300 };
  const openTeammate = { x: 360, y: 140 };
  const opponents = [{ x: 220, y: 305 }, { x: 350, y: 155 }];

  assert.equal(chooseKeeperReceiver(keeper, [keeper, user, openTeammate], opponents, 1, user), openTeammate);
  assert.equal(chooseKeeperReceiver(keeper, [keeper, user, openTeammate], [{ x: 360, y: 140 }], 1, user), user);
});
