const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function getSetPieceTarget(kind, ball, attackDirection) {
  if (kind === 'CORNER') {
    const goalX = attackDirection > 0 ? 952 : 8;
    return {
      x: goalX - attackDirection * 100,
      y: ball.y < 240 ? 160 : 320,
    };
  }

  if (kind === 'THROW-IN') {
    return {
      x: clamp(ball.x + attackDirection * 90, 50, 910),
      y: ball.y < 240 ? 85 : 395,
    };
  }

  return null;
}
