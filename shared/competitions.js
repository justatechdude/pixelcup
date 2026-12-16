const DOMESTIC_CUPS = {
  '🇬🇧': 'EMIRATES CUP',
  '🏴': 'EMIRATES CUP',
  '🇵🇹': 'TAÇA DE PORTUGAL',
  '🇪🇸': 'COPA DEL REY',
  '🇩🇪': 'DFB POKAL',
  '🇫🇷': 'COUPE DE FRANCE',
  '🇮🇹': 'COPPA ITALIA',
};
const EUROPEAN = ['CHAMPIONS LEAGUE', 'EUROPA LEAGUE', 'CONFERENCE LEAGUE'];

// Matchday slots within a career season. `knockout` fixtures must produce a winner.
const CLUB_SLOTS = ['league', 'league', 'cup', 'league', 'europe', 'league', 'europe', 'playoff'];
const NATIONAL_SLOTS = ['friendly', 'qualifier', 'qualifier', 'friendly', 'world-cup', 'qualifier', 'world-cup', 'world-cup'];

export function careerCompetition({ season, matchday, international, flag }) {
  const slots = international ? NATIONAL_SLOTS : CLUB_SLOTS;
  const slot = slots[(matchday - 1) % slots.length];
  if (slot === 'league') return { name: season === 1 ? 'ACADEMY LEAGUE' : 'LEAGUE', knockout: false };
  if (slot === 'friendly') return { name: 'FRIENDLY', knockout: false };
  if (slot === 'qualifier') return { name: 'WORLD CUP QUALIFIER', knockout: false };
  if (slot === 'world-cup') return { name: 'WORLD CUP', knockout: true };
  if (slot === 'cup') return { name: DOMESTIC_CUPS[flag] || 'PIXEL CUP', knockout: true };
  if (slot === 'playoff') return { name: 'SEASON PLAYOFF', knockout: true };
  const europeIndex = (season + (matchday > 5 ? 1 : 0)) % EUROPEAN.length;
  return { name: EUROPEAN[europeIndex], knockout: true };
}

export const EXTRA_TIME_END = 7200;
export const EXTRA_TIME_HALF = 6300;
export const REGULATION_END = 5400;

export function matchClockAdvance(realSeconds, matchEnd) {
  return realSeconds * (matchEnd > REGULATION_END ? 20 : 22.5);
}

// Returns who is ahead after a shootout kick, or null when it is still open.
export function shootoutWinner(goals, taken, kicksEach = 5) {
  const [homeGoals, awayGoals] = goals;
  const [homeTaken, awayTaken] = taken;
  const homeLeft = Math.max(0, kicksEach - homeTaken);
  const awayLeft = Math.max(0, kicksEach - awayTaken);
  if (homeTaken >= kicksEach && awayTaken >= kicksEach) {
    if (homeTaken !== awayTaken || homeGoals === awayGoals) return null;
    return homeGoals > awayGoals ? 'home' : 'away';
  }
  if (homeGoals > awayGoals + awayLeft) return 'home';
  if (awayGoals > homeGoals + homeLeft) return 'away';
  return null;
}
