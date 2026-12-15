export function applyPlayerSubstitution(players, bench, outIndex, benchIndex) {
  const outgoing = players[outIndex];
  const incoming = bench[benchIndex];
  if (!outgoing || !incoming || incoming.subbedOut) return null;

  const replacement = {
    ...incoming,
    team: outgoing.team,
    index: outIndex,
    x: outgoing.x,
    y: outgoing.y,
    homeX: outgoing.homeX,
    homeY: outgoing.homeY,
    color: outgoing.color,
    accent: outgoing.accent,
    goalkeeperKit: outgoing.goalkeeperKit,
    own: outgoing.own,
    keeper: outgoing.keeper,
    position: outgoing.keeper ? 'GK' : incoming.position,
  };
  players[outIndex] = replacement;
  bench[benchIndex] = { ...outgoing, index: -1, subbedOut: true };
  return { outgoing, replacement };
}
