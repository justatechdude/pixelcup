import { difficultyProfiles } from '../shared/difficulty.js';

const PITCH_WIDTH = 960;
const PITCH_HEIGHT = 480;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function isPlayer(value) {
  return value && Number.isFinite(value.x) && Number.isFinite(value.y)
    && value.x >= 0 && value.x <= PITCH_WIDTH
    && value.y >= 0 && value.y <= PITCH_HEIGHT;
}

export function isValidAgentSnapshot(value) {
  return Boolean(
    value
    && typeof value === 'object'
    && value.ball
    && Number.isFinite(value.ball.x) && value.ball.x >= 0 && value.ball.x <= PITCH_WIDTH
    && Number.isFinite(value.ball.y) && value.ball.y >= 0 && value.ball.y <= PITCH_HEIGHT
    && Number.isFinite(value.ball.vx) && Math.abs(value.ball.vx) <= 30
    && Number.isFinite(value.ball.vy) && Math.abs(value.ball.vy) <= 30
    && Array.isArray(value.home) && value.home.length === 11 && value.home.every(isPlayer)
    && Array.isArray(value.away) && value.away.length === 11 && value.away.every(isPlayer)
    && typeof value.attackRight === 'boolean'
    && Array.isArray(value.score) && value.score.length === 2
    && value.score.every((score) => Number.isInteger(score) && score >= 0 && score <= 99)
    && Number.isFinite(value.time) && value.time >= 0 && value.time <= 5400
    && ['rookie', 'pro', 'legend'].includes(value.difficulty),
  );
}

export function createAgentPlan(snapshot) {
  if (!isValidAgentSnapshot(snapshot)) {
    throw new TypeError('Invalid match snapshot');
  }

  const { ball, home, away, attackRight, difficulty } = snapshot;
  const attackDirection = attackRight ? -1 : 1;
  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  const nearest = (players) => players
    .map((player, index) => ({
      index,
      distance: Math.hypot(player.x - ball.x, player.y - ball.y),
    }))
    .filter(({ index }) => index !== 0)
    .sort((a, b) => a.distance - b.distance)[0];
  const chaser = nearest(away);
  const homeCarrier = nearest(home);
  const hasBall = chaser.distance <= 27 && ballSpeed < 3;
  const homeHasBall = homeCarrier.distance <= 34 && ballSpeed < 3;
  const goalX = attackDirection < 0 ? 8 : PITCH_WIDTH - 8;
  const goalDistance = Math.abs(goalX - ball.x);
  const power = difficultyProfiles[difficulty].shotPower;

  if (hasBall && goalDistance < 300) {
    const keeperY = home[0].y;
    return {
      action: 'shoot',
      chaserIndex: chaser.index,
      target: { x: ball.x, y: ball.y },
      aim: { x: goalX, y: keeperY < 240 ? 270 : 210 },
      power,
      message: 'SHOOTING CHANCE',
    };
  }

  if (hasBall) {
    if (homeCarrier.distance < 72) {
      const receiver = away
        .map((player, index) => ({
          player,
          index,
          distance: Math.hypot(player.x - ball.x, player.y - ball.y),
          progress: attackDirection * (player.x - ball.x),
          pressure: Math.min(...home.slice(1).map((opponent) => Math.hypot(opponent.x - player.x, opponent.y - player.y))),
        }))
        .filter((candidate) => candidate.index !== chaser.index
          && candidate.index !== 0
          && candidate.distance >= 65
          && candidate.distance <= 280
          && candidate.progress > 35
          && candidate.pressure > 48)
        .sort((a, b) => b.progress - a.progress)[0];

      if (receiver) {
        return {
          action: 'pass',
          chaserIndex: chaser.index,
          receiverIndex: receiver.index,
          target: { x: receiver.player.x, y: receiver.player.y },
          aim: null,
          power: Math.max(3, Math.min(7, receiver.distance * 0.014)),
          message: 'PASSING INTO SPACE',
        };
      }
    }

    return {
      action: 'attack',
      chaserIndex: chaser.index,
      target: {
        x: clamp(ball.x + attackDirection * 115, 32, PITCH_WIDTH - 32),
        y: clamp(ball.y + (240 - ball.y) * 0.2, 28, PITCH_HEIGHT - 28),
      },
      aim: null,
      power,
      message: 'BUILDING AN ATTACK',
    };
  }

  if (homeHasBall || ballSpeed > 2.5) {
    return {
      action: 'press',
      chaserIndex: chaser.index,
      target: { x: ball.x, y: ball.y },
      aim: null,
      power,
      message: 'PRESSING THE BALL',
    };
  }

  const compactX = clamp(away[chaser.index].homeX ?? away[chaser.index].x, 260, 700);
  return {
    action: 'recover',
    chaserIndex: chaser.index,
    target: {
      x: clamp((compactX + ball.x) / 2, 42, PITCH_WIDTH - 42),
      y: clamp((away[chaser.index].homeY ?? away[chaser.index].y) + (ball.y - 240) * 0.18, 30, PITCH_HEIGHT - 30),
    },
    aim: null,
    power,
    message: 'RESETTING SHAPE',
  };
}
