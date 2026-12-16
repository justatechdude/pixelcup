import { DOMESTIC_LEAGUES, FULL_SEASON_BREAKS, leagueRound, leagueSchedule } from './league-schedule.js';

export const LEAGUE_MATCHDAYS = [1, 2, 4, 6];
const QUALIFIER_MATCHDAYS = [2, 3, 6];

export function careerHash(value) {
  let result = 2166136261;
  for (const char of value) result = Math.imul(result ^ char.charCodeAt(0), 16777619);
  return result >>> 0;
}

export function generateMatchdayResults(record, existing, clubs, countries) {
  const { season, matchday } = record;
  const competitions = [];
  if (LEAGUE_MATCHDAYS.includes(matchday)) {
    competitions.push({ name: season === 1 ? 'ACADEMY LEAGUE' : 'LEAGUE', teams: clubs, seed: '' });
  }
  if (QUALIFIER_MATCHDAYS.includes(matchday)) {
    competitions.push({ name: 'WORLD CUP QUALIFIER', teams: countries, seed: ':qualifier' });
  }
  return competitions.flatMap(({ name, teams, seed }) => {
    if (existing.some((result) => result.season === season && result.matchday === matchday && result.competition === name)) return [];
    if (new Set(teams.map((team) => team.name)).size !== teams.length || teams.length < 2) {
      throw new Error(`Invalid teams for ${name}`);
    }
    const actual = record.competition === name ? record : null;
    const remaining = teams.filter((team) => !actual || (team.name !== actual.home && team.name !== actual.away))
      .sort((a, b) => careerHash(`${season}:${matchday}${seed}:${a.code}`) - careerHash(`${season}:${matchday}${seed}:${b.code}`) || a.name.localeCompare(b.name));
    const results = [];
    for (let i = 0; i + 1 < remaining.length; i += 2) {
      const home = remaining[i], away = remaining[i + 1];
      results.push({
        season, matchday, competition: name, home: home.name, away: away.name,
        homeGoals: careerHash(`${season}:${matchday}${seed}:${home.code}:home`) % 4,
        awayGoals: careerHash(`${season}:${matchday}${seed}:${away.code}:away`) % 4,
      });
    }
    return results;
  });
}

export function completeRecordedMatchdays(career, clubs, countries) {
  let added = 0;
  for (const record of career.records) {
    if (record.season !== career.season || !Number.isInteger(record.matchday) || record.matchday > career.matchday) continue;
    const results = generateMatchdayResults(record, career.simulatedFixtures, clubs, countries);
    if (record.matchday < career.matchday) results.forEach((result) => { result.backfilled = true; });
    career.simulatedFixtures.push(...results);
    added += results.length;
  }
  return added;
}

export function generateDomesticMatchday(record, existing, clubs, countries) {
  const { season, matchday } = record;
  const round = leagueRound(matchday);
  const results = [];
  for (const league of DOMESTIC_LEAGUES) {
    const members = clubs.filter((club) => club.league === league);
    if (!round || round > 2 * (members.length - 1)) continue;
    if (existing.some((match) => match.season === season && match.matchday === matchday && match.competition === league)) continue;
    const fixtures = leagueSchedule(members)[round - 1];
    const played = record.competition === league
      ? fixtures.find(({ home, away }) => [home.name, away.name].includes(record.home) && [home.name, away.name].includes(record.away))
      : null;
    if (record.competition === league && !played) throw new Error(`Played fixture does not match ${league} schedule`);
    for (const { home, away } of fixtures) {
      if (played && home.name === played.home.name && away.name === played.away.name) continue;
      results.push({
        season, matchday, competition: league, home: home.name, away: away.name,
        homeGoals: careerHash(`${season}:${matchday}:${league}:${home.code}:home`) % 4,
        awayGoals: careerHash(`${season}:${matchday}:${league}:${away.code}:away`) % 4,
      });
    }
  }
  const qualifierDays = [FULL_SEASON_BREAKS[1], FULL_SEASON_BREAKS[2], FULL_SEASON_BREAKS[5]];
  if (qualifierDays.includes(matchday) && !existing.some((match) => match.season === season && match.matchday === matchday && match.competition === 'WORLD CUP QUALIFIER')) {
    const actual = record.competition === 'WORLD CUP QUALIFIER' ? record : null;
    const remaining = countries.filter((team) => !actual || (team.name !== actual.home && team.name !== actual.away))
      .sort((a, b) => careerHash(`${season}:${matchday}:qualifier:${a.code}`) - careerHash(`${season}:${matchday}:qualifier:${b.code}`) || a.name.localeCompare(b.name));
    for (let i = 0; i + 1 < remaining.length; i += 2) {
      const home = remaining[i], away = remaining[i + 1];
      results.push({
        season, matchday, competition: 'WORLD CUP QUALIFIER', home: home.name, away: away.name,
        homeGoals: careerHash(`${season}:${matchday}:qualifier:${home.code}:home`) % 4,
        awayGoals: careerHash(`${season}:${matchday}:qualifier:${away.code}:away`) % 4,
      });
    }
  }
  return results;
}
