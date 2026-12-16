import { careerHash } from './career-fixtures.js';
import { leagueSchedule, SECOND_DIVISIONS } from './league-schedule.js';

export function recordSecondDivisionMatchday(career, record, clubs, backfilled = false) {
  if (!Number.isInteger(record.matchday) || record.matchday < 1 || record.matchday > 46) {
    throw new Error('Invalid second-division matchday');
  }
  career.secondDivisionSeasons ??= {};
  const season = career.secondDivisionSeasons[record.season] ??= {};
  let added = 0;
  for (const league of SECOND_DIVISIONS) {
    const movementCodes = career.leagueMovement?.[record.season]?.[league];
    const allClubs = new Map(clubs.map((club) => [club.code, club]));
    const seasonClubs = movementCodes
      ? movementCodes.map((code) => allClubs.get(code)).filter(Boolean)
      : clubs.filter((club) => club.league === league);
    const division = season[league] ??= {
      teams: seasonClubs.map(({ name, code }) => ({ name, code })),
      days: {},
    };
    if (division.days[record.matchday]) continue;
    const schedule = leagueSchedule(division.teams);
    if (record.matchday > schedule.length) continue;
    const scores = schedule[record.matchday - 1].map(({ home, away }) => {
      const homeGoals = careerHash(`${record.season}:${record.matchday}:${league}:${home.code}:home`) % 4;
      const awayGoals = careerHash(`${record.season}:${record.matchday}:${league}:${away.code}:away`) % 4;
      return (homeGoals * 4 + awayGoals).toString(16);
    }).join('');
    division.days[record.matchday] = { scores, ...(backfilled ? { backfilled: true } : {}) };
    added++;
  }
  return added;
}

export function backfillSecondDivisionMatchdays(career, clubs) {
  let added = 0;
  for (const record of career.records) {
    if (record.season === career.season && record.scheduleVersion === 2 && record.matchday < career.matchday) {
      added += recordSecondDivisionMatchday(career, record, clubs, true);
    }
  }
  return added;
}

export function secondDivisionResults(career, seasonNumber) {
  const season = career.secondDivisionSeasons?.[seasonNumber];
  if (!season) return [];
  return Object.entries(season).flatMap(([competition, division]) => {
    const schedule = leagueSchedule(division.teams);
    return Object.entries(division.days).flatMap(([day, result]) => {
      const matchday = Number(day);
      const fixtures = schedule[matchday - 1];
      if (!fixtures || typeof result.scores !== 'string' || result.scores.length !== fixtures.length || !/^[0-9a-f]+$/.test(result.scores)) {
        throw new Error(`Invalid saved ${competition} results for matchday ${day}`);
      }
      return fixtures.map(({ home, away }, index) => {
        const score = parseInt(result.scores[index], 16);
        return {
          season: seasonNumber, matchday, competition, home: home.name, away: away.name,
          homeGoals: Math.floor(score / 4), awayGoals: score % 4,
          ...(result.backfilled ? { backfilled: true } : {}),
        };
      });
    });
  });
}
