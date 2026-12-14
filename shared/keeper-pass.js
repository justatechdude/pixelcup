export function chooseKeeperReceiver(keeper, teammates, opponents, direction, preferredReceiver = null) {
  const fieldOpponents = opponents.filter((player) => !player.keeper);
  const candidates = teammates
    .filter((player) => !player.keeper)
    .map((player) => ({
      player,
      distance: Math.hypot(player.x - keeper.x, player.y - keeper.y),
      pressure: Math.min(...fieldOpponents.map((opponent) => (
        Math.hypot(player.x - opponent.x, player.y - opponent.y)
      ))),
      progress: direction * (player.x - keeper.x),
    }))
    .filter((candidate) => candidate.distance >= 40 && candidate.distance <= 560);

  const preferred = candidates.find((candidate) => (
    candidate.player === preferredReceiver && candidate.pressure >= 60
  ));
  if (preferred) return preferred.player;

  return candidates
    .sort((a, b) => (
      (b.pressure - a.pressure)
      + (b.progress - a.progress) * 0.18
      + (a.distance - b.distance) * 0.04
    ))[0]?.player ?? null;
}
