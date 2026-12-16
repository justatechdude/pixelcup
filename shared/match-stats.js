export const MATCH_STAT_KEYS = Object.freeze([
  'shots',
  'passes',
  'saves',
  'goals',
  'assists',
  'interceptions',
  'takeaways',
  'corners',
  'fouls',
  'yellowCards',
  'redCards',
  'offsides',
]);

export function createStatLine() {
  return Object.fromEntries(MATCH_STAT_KEYS.map((key) => [key, 0]));
}

export function recordStat(teamStats, player, stat) {
  if (!MATCH_STAT_KEYS.includes(stat)) {
    throw new RangeError(`Unsupported match statistic: ${stat}`);
  }

  teamStats[stat]++;
  if (player?.matchStats) player.matchStats[stat]++;
}

export function resolveGoalScorer(scoringSideIsHome, shotBy, passBy, possessionPlayer) {
  if (shotBy?.own === scoringSideIsHome) return { player: shotBy, needsShotStat: false };
  if (passBy?.own === scoringSideIsHome) return { player: passBy, needsShotStat: true };
  if (possessionPlayer?.own === scoringSideIsHome) return { player: possessionPlayer, needsShotStat: true };
  return { player: null, needsShotStat: false };
}

export function resolveGoalAssist(scoringSideIsHome, scorer, passBy) {
  if (!scorer || !passBy || scorer === passBy || passBy.own !== scoringSideIsHome) return null;
  return passBy;
}

export function calculatePerformanceRating(stats, minutesPlayed) {
  if (minutesPlayed <= 0) return null;

  const missedShots = Math.max(0, stats.shots - stats.goals);
  const rating = 6
    + stats.goals * 1.25
    + stats.assists * 0.75
    + stats.saves * 0.4
    + stats.passes * 0.025
    + stats.interceptions * 0.28
    + stats.takeaways * 0.18
    + stats.corners * 0.12
    - missedShots * 0.08;

  return Math.round(Math.max(4, Math.min(10, rating)) * 10) / 10;
}
