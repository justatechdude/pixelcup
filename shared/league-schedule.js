export const DOMESTIC_LEAGUES = ['PREMIER LEAGUE', 'SERIE A', 'LA LIGA', 'BUNDESLIGA', 'LIGUE 1', 'LIGA PORTUGAL'];
export const SECOND_DIVISIONS = ['EFL CHAMPIONSHIP', 'SERIE B', 'SEGUNDA DIVISIÓN', '2. BUNDESLIGA', 'LIGUE 2', 'LIGA PORTUGAL 2'];
export const FULL_SEASON_MATCHDAYS = 46;
export const FULL_SEASON_BREAKS = [5, 11, 17, 23, 29, 35, 41, 46];

export function leagueRound(matchday) {
  if (!Number.isInteger(matchday) || matchday < 1 || matchday > FULL_SEASON_MATCHDAYS || FULL_SEASON_BREAKS.includes(matchday)) return null;
  return matchday - FULL_SEASON_BREAKS.filter((day) => day < matchday).length;
}

export function leagueSchedule(teams) {
  if (teams.length < 2 || teams.length % 2 !== 0 ||
      teams.some((team) => typeof team.name !== 'string' || !team.name.trim()) ||
      new Set(teams.map((team) => team.name)).size !== teams.length) {
    throw new Error('League schedule requires an even number of distinct named teams');
  }

  const rotation = [...teams];
  const firstHalf = [];
  for (let round = 0; round < teams.length - 1; round++) {
    const fixtures = [];
    for (let i = 0; i < teams.length / 2; i++) {
      const first = rotation[i];
      const second = rotation[teams.length - 1 - i];
      fixtures.push((round + i) % 2 === 0
        ? { home: first, away: second }
        : { home: second, away: first });
    }
    firstHalf.push(fixtures);
    rotation.splice(1, 0, rotation.pop());
  }
  return [...firstHalf, ...firstHalf.map((fixtures) =>
    fixtures.map(({ home, away }) => ({ home: away, away: home })))];
}

export function scheduledLeagueFixture(clubs, team, matchday) {
  const round = leagueRound(matchday);
  if (!round || round > 2 * (clubs.length - 1)) return null;
  const fixture = leagueSchedule(clubs)[round - 1].find(({ home, away }) => home.name === team.name || away.name === team.name);
  if (!fixture) throw new Error(`Missing league fixture for ${team.name}`);
  return fixture;
}
