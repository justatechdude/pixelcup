import { standings } from './career-records.js';
import { DOMESTIC_LEAGUES, SECOND_DIVISIONS } from './league-schedule.js';

const PROMOTION_SPOTS = Object.freeze({
  'PREMIER LEAGUE': 3,
  'SERIE A': 3,
  'LA LIGA': 3,
  BUNDESLIGA: 3,
  'LIGUE 1': 3,
  'LIGA PORTUGAL': 3,
});
const RELEGATION_SPOTS = Object.freeze({
  'PREMIER LEAGUE': 3,
  'SERIE A': 3,
  'LA LIGA': 3,
  BUNDESLIGA: 3,
  'LIGUE 1': 3,
  'LIGA PORTUGAL': 3,
});

function seed(key) {
  let value = 2166136261;
  for (const char of key) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

const CUP_ROUNDS = ['PRELIMINARY ROUND', 'ROUND OF 32', 'ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];

function cupWinner(pair, round, season, competition, records) {
  const actual = records.find((record) => record.season === season && record.competition === competition && record.round === round &&
    [record.home, record.away].includes(pair[0].name) && [record.home, record.away].includes(pair[1].name));
  if (actual) {
    const homeWon = actual.homeGoals > actual.awayGoals || (actual.homeGoals === actual.awayGoals && actual.shootout === 'home');
    return pair.find((team) => team.name === (homeWon ? actual.home : actual.away));
  }
  const homeGoals = seed(`${season}:${competition}:${round}:${pair[0].code}:home`) % 4;
  const awayGoals = seed(`${season}:${competition}:${round}:${pair[1].code}:away`) % 4;
  return homeGoals === awayGoals || homeGoals > awayGoals ? pair[0] : pair[1];
}

function playCupRound(entrants, round, season, competition, records) {
  const ordered = [...entrants].sort((a, b) => seed(`${season}:${competition}:${round}:${a.code}`) - seed(`${season}:${competition}:${round}:${b.code}`));
  const winners = [];
  for (let index = 0; index < ordered.length; index += 2) {
    const pair = ordered.slice(index, index + 2);
    if (pair.length === 1) winners.push(pair[0]);
    else winners.push(cupWinner(pair, round, season, competition, records));
  }
  return winners;
}

export function domesticCupOpponent({ clubs, clubCode, round, season, competition, records = [] }) {
  const club = clubs.find((team) => team.code === clubCode);
  if (!club) return null;
  const league = club.league || club.parentLeague;
  if (!league) return null;
  const top = clubs.filter((team) => team.league === league);
  const lower = clubs.filter((team) => team.league !== league && team.parentLeague === league);
  const preliminary = lower;
  let participants;
  if (round === 'PRELIMINARY ROUND') participants = preliminary;
  else participants = [...top, ...playCupRound(preliminary, CUP_ROUNDS[0], season, competition, records)];
  for (const stage of CUP_ROUNDS.slice(round === 'PRELIMINARY ROUND' ? 0 : 1)) {
    if (stage === round) {
      const ordered = [...participants].sort((a, b) => seed(`${season}:${competition}:${stage}:${a.code}`) - seed(`${season}:${competition}:${stage}:${b.code}`));
      for (let index = 0; index + 1 < ordered.length; index += 2) {
        if (ordered[index].code === clubCode) return ordered[index + 1];
        if (ordered[index + 1].code === clubCode) return ordered[index];
      }
      return null;
    }
    participants = playCupRound(participants, stage, season, competition, records);
  }
  return null;
}

export function seasonLeagueClubs(career, season, firstDivisionClubs, secondDivisionClubs) {
  const movement = career.leagueMovement?.[season];
  if (!movement) return [...firstDivisionClubs, ...secondDivisionClubs];
  const all = new Map([...firstDivisionClubs, ...secondDivisionClubs].map((team) => [team.code, team]));
  const movedLeagues = new Set(Object.keys(movement));
  const unchanged = [...firstDivisionClubs, ...secondDivisionClubs].filter((team) => !movedLeagues.has(team.league));
  const changed = Object.entries(movement).flatMap(([league, codes]) => codes.map((code) => {
    const team = all.get(code);
    if (!team) throw new Error(`Unknown saved club code in ${league}: ${code}`);
    return { ...team, league };
  }));
  return [...unchanged, ...changed];
}

function completeTable(matches, league, expectedTeams) {
  const table = standings(matches.filter((match) => match.competition === league))
    .find((entry) => entry.competition === league)?.rows ?? [];
  if (table.length !== expectedTeams.length || table.some((row) => row.played < 2 * (expectedTeams.length - 1))) return null;
  return table;
}

export function decideSeasonMovement({ career, season, firstDivisionClubs, secondDivisionClubs, firstDivisionResults, secondDivisionResults }) {
  const allResults = [...firstDivisionResults, ...secondDivisionResults];
  const movement = {};
  const details = [];
  for (let index = 0; index < DOMESTIC_LEAGUES.length; index++) {
    const league = DOMESTIC_LEAGUES[index];
    const division = SECOND_DIVISIONS[index];
    const upper = firstDivisionClubs.filter((team) => team.league === league);
    const lower = secondDivisionClubs.filter((team) => team.league === division);
    const upperTable = completeTable(allResults, league, upper);
    const lowerTable = completeTable(allResults, division, lower);
    if (!upperTable || !lowerTable) continue;
    const spots = Math.min(PROMOTION_SPOTS[league], lower.length, upper.length);
    const eligible = new Set(lower.filter((team) => !team.reserve).map((team) => team.name));
    const promoted = lowerTable.filter((row) => eligible.has(row.name)).slice(0, spots).map((row) => row.name);
    const movementSpots = promoted.length;
    const relegatedRows = upperTable.slice(-Math.min(RELEGATION_SPOTS[league], upper.length)).reverse();
    const relegated = relegatedRows.map((row) => row.name);
    const upperNames = new Set(upper.map((team) => team.name));
    const lowerNames = new Set(lower.map((team) => team.name));
    const upperCodes = upper.filter((team) => !relegated.includes(team.name)).map((team) => team.code);
    const lowerCodes = lower.filter((team) => !promoted.includes(team.name)).map((team) => team.code);
    for (const team of lower.filter((item) => promoted.includes(item.name))) upperCodes.push(team.code);
    for (const team of upper.filter((item) => relegated.includes(item.name))) lowerCodes.push(team.code);
    if (upperCodes.length !== upper.length || lowerCodes.length !== lower.length || promoted.length !== relegated.length ||
        promoted.some((name) => !lowerNames.has(name)) || relegated.some((name) => !upperNames.has(name))) continue;
    movement[league] = upperCodes;
    movement[division] = lowerCodes;
    details.push({ league, division, promoted, relegated, spots: movementSpots });
  }
  if (!details.length) return null;
  career.leagueMovement ??= {};
  career.leagueMovement[season + 1] = movement;
  career.leagueTransitions ??= {};
  career.leagueTransitions[season] = details;
  return { season, nextSeason: season + 1, leagues: details };
}

export function europeanPlaces(table, league) {
  if (!Array.isArray(table) || !table.length) return [];
  const counts = league === 'PREMIER LEAGUE' ? [4, 1, 0]
    : league === 'LIGUE 1' ? [3, 1, 1]
      : league === 'LIGA PORTUGAL' ? [2, 1, 1] : [4, 1, 1];
  const places = [];
  table.forEach((row, index) => {
    const place = index + 1;
    const competition = place <= counts[0] ? 'CHAMPIONS LEAGUE'
      : place <= counts[0] + counts[1] ? 'EUROPA LEAGUE'
        : place <= counts[0] + counts[1] + counts[2] ? 'CONFERENCE LEAGUE' : null;
    if (competition) places.push({ team: row.name, place, competition });
  });
  return places;
}

export function domesticCupRound({ matchday, season, seedSize = 24, entryTier = 'top' }) {
  const rounds = [
    { matchday: 5, name: 'PRELIMINARY ROUND', entrants: seedSize, ties: Math.floor(seedSize / 2), byes: 0 },
    { matchday: 17, name: 'ROUND OF 32', entrants: 32, ties: 16, byes: 0 },
    { matchday: 29, name: 'ROUND OF 16', entrants: 16, ties: 8, byes: 0 },
    { matchday: 35, name: 'QUARTER-FINAL', entrants: 8, ties: 4, byes: 0 },
    { matchday: 41, name: 'SEMI-FINAL', entrants: 4, ties: 2, byes: 0 },
    { matchday: 46, name: 'FINAL', entrants: 2, ties: 1, byes: 0 },
  ];
  const round = rounds.find((item) => item.matchday === matchday);
  if (round?.name === 'PRELIMINARY ROUND' && entryTier === 'top') return null;
  return round ? { ...round, season } : null;
}
