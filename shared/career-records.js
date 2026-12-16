import { createStatLine, MATCH_STAT_KEYS } from './match-stats.js';
import { DOMESTIC_LEAGUES, SECOND_DIVISIONS } from './league-schedule.js';

function sumStats(records, key) {
  const total = createStatLine();
  for (const record of records) {
    for (const stat of MATCH_STAT_KEYS) total[stat] += record[key]?.[stat] || 0;
  }
  return total;
}

export function playerTotals(records) {
  const appearances = records.filter((record) => record.player);
  const ratings = appearances.map((record) => record.rating).filter((rating) => rating != null);
  return {
    ...sumStats(appearances, 'player'),
    appearances: appearances.length,
    rating: ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null,
  };
}

export function teamTotals(records) {
  const teams = new Map();
  for (const record of records) {
    if (!teams.has(record.home)) {
      teams.set(record.home, { name: record.home, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, ...createStatLine() });
    }
    const team = teams.get(record.home);
    team.played++;
    team.goalsFor += record.homeGoals;
    team.goalsAgainst += record.awayGoals;
    if (record.homeGoals > record.awayGoals || (record.homeGoals === record.awayGoals && record.shootout === 'home')) team.wins++;
    else if (record.homeGoals < record.awayGoals || record.shootout === 'away') team.losses++;
    else team.draws++;
    for (const stat of MATCH_STAT_KEYS) team[stat] += record.team[stat];
  }
  return [...teams.values()];
}

export function standings(records, clubs = []) {
  const groups = new Map();
  for (const club of clubs) {
    if (!club.league || (!DOMESTIC_LEAGUES.includes(club.league) && !SECOND_DIVISIONS.includes(club.league))) continue;
    if (!groups.has(club.league)) groups.set(club.league, new Map());
    const table = groups.get(club.league);
    if (!table.has(club.name)) table.set(club.name, { name: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, points: 0 });
  }
  for (const record of records) {
    if (record.competition !== 'LEAGUE' && record.competition !== 'ACADEMY LEAGUE' && record.competition !== 'WORLD CUP QUALIFIER' && !DOMESTIC_LEAGUES.includes(record.competition) && !SECOND_DIVISIONS.includes(record.competition)) continue;
    if (!groups.has(record.competition)) groups.set(record.competition, new Map());
    const table = groups.get(record.competition);
    for (const [name, goalsFor, goalsAgainst] of [[record.home, record.homeGoals, record.awayGoals], [record.away, record.awayGoals, record.homeGoals]]) {
      if (!table.has(name)) table.set(name, { name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, points: 0 });
      const row = table.get(name);
      row.played++;
      row.goalsFor += goalsFor;
      row.goalsAgainst += goalsAgainst;
      if (goalsFor > goalsAgainst) { row.wins++; row.points += 3; }
      else if (goalsFor === goalsAgainst) { row.draws++; row.points++; }
      else row.losses++;
    }
  }
  return [...groups].map(([competition, table]) => ({
    competition,
    rows: [...table.values()].sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst) || b.goalsFor - a.goalsFor || a.name.localeCompare(b.name)),
  }));
}

export function awardHistory(records, currentSeason) {
  const seasons = [...new Set(records.map((record) => record.season))].filter((season) => season < currentSeason).sort((a, b) => b - a);
  return seasons.flatMap((season) => {
    const totals = playerTotals(records.filter((record) => record.season === season));
    const awards = [];
    if (totals.goals >= 5) awards.push({ season, name: 'GOAL MACHINE', detail: `${totals.goals} player goals · 5 required` });
    if (totals.assists >= 3) awards.push({ season, name: 'PLAYMAKER', detail: `${totals.assists} assists · 3 required` });
    if (totals.appearances >= 3 && totals.rating >= 7.5) awards.push({ season, name: 'CONSISTENT PERFORMER', detail: `${totals.rating.toFixed(1)} average rating · 3 appearances and 7.5 required` });
    return awards;
  });
}
