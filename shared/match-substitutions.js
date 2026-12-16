export function applyPlayerSubstitution(players, bench, outIndex, benchIndex) {
  const outgoing = players[outIndex];
  const incoming = bench[benchIndex];
  if (!outgoing || !incoming || incoming.subbedOut) return null;

  const replacement = {
    ...incoming,
    team: outgoing.team,
    index: outgoing.index,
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

const positionGroup = (position = '') => {
  if (/GK/.test(position)) return 'GK';
  if (/B$/.test(position)) return 'DEF';
  if (/M$/.test(position)) return 'MID';
  return 'ATT';
};

// Picks the weakest tired or underperforming outfield player and a like-for-like bench replacement.
export function chooseAutoSubstitution(players, bench, ratingOf, minutesOf, used, { maxSubs = 5 } = {}) {
  if (used >= maxSubs) return null;
  const candidates = players
    .map((player, index) => ({ player, index, rating: ratingOf(player), minutes: minutesOf(player) }))
    .filter(({ player, rating, minutes }) => !player.keeper && rating !== null
      && ((minutes >= 25 && rating < 5.8) || (minutes >= 60 && rating < 6.6)))
    .sort((a, b) => a.rating - b.rating);
  for (const { player, index } of candidates) {
    const options = bench
      .map((incoming, benchIndex) => ({ incoming, benchIndex }))
      .filter(({ incoming }) => !incoming.subbedOut && positionGroup(incoming.position) !== 'GK');
    const match = options.find(({ incoming }) => positionGroup(incoming.position) === positionGroup(player.position)) || options[0];
    if (match) return { outIndex: index, benchIndex: match.benchIndex };
  }
  return null;
}
