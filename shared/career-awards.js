import { calculatePerformanceRating, createStatLine, MATCH_STAT_KEYS } from './match-stats.js';
import { careerHash as hash, LEAGUE_MATCHDAYS } from './career-fixtures.js';
import { standings } from './career-records.js';
import { DOMESTIC_LEAGUES, SECOND_DIVISIONS, FULL_SEASON_BREAKS, leagueRound, leagueSchedule } from './league-schedule.js';

const EUROPE = new Set(['CHAMPIONS LEAGUE', 'EUROPA LEAGUE', 'CONFERENCE LEAGUE']);
const SEASON_LEAGUES = [...DOMESTIC_LEAGUES, ...SECOND_DIVISIONS];
const LEAGUES = new Set(['LEAGUE', 'ACADEMY LEAGUE', ...SEASON_LEAGUES]);
const CUPS = new Set(['EMIRATES CUP', 'TAÇA DE PORTUGAL', 'COPA DEL REY', 'DFB POKAL', 'COUPE DE FRANCE', 'COPPA ITALIA', 'PIXEL CUP']);

function simulatedMatch(candidate, season, matchday) {
  const roll = (key) => hash(`${candidate.id}:${season}:${matchday}:${key}`) / 4294967296;
  const keeper = candidate.role === 'goalkeeper';
  const attacker = candidate.role === 'attacker';
  const stats = createStatLine();
  stats.goals = keeper ? 0 : Number(roll('goal') < (attacker ? .34 : .13)) + Number(roll('brace') < (attacker ? .08 : .02));
  stats.assists = keeper ? 0 : Number(roll('assist') < (attacker ? .18 : .23));
  stats.saves = keeper ? Math.floor(roll('saves') * 5) : 0;
  stats.passes = 4 + Math.floor(roll('passes') * 16);
  stats.shots = stats.goals + Math.floor(roll('shots') * (attacker ? 3 : 2));
  stats.interceptions = Math.floor(roll('interceptions') * 3);
  stats.takeaways = Math.floor(roll('takeaways') * 3);
  return {
    stats,
    rating: calculatePerformanceRating(stats, 90),
    bestGoalDistance: stats.goals ? 8 + Math.round(roll('distance') * 25) : 0,
  };
}

function addAppearance(candidate, competition, appearance) {
  const entry = candidate.competitions[competition] ||= { ...createStatLine(), appearances: 0, ratingSum: 0, bestGoalDistance: 0 };
  entry.appearances++;
  entry.ratingSum += appearance.rating;
  entry.bestGoalDistance = Math.max(entry.bestGoalDistance, appearance.bestGoalDistance || 0);
  for (const key of MATCH_STAT_KEYS) entry[key] += appearance.stats[key];
}

function totals(candidate, filter = () => true) {
  const entries = Object.entries(candidate.competitions).filter(([competition]) => filter(competition)).map(([, entry]) => entry);
  const aggregate = { ...createStatLine(), appearances: 0, ratingSum: 0, bestGoalDistance: 0 };
  for (const entry of entries) {
    aggregate.appearances += entry.appearances;
    aggregate.ratingSum += entry.ratingSum;
    aggregate.bestGoalDistance = Math.max(aggregate.bestGoalDistance, entry.bestGoalDistance);
    for (const key of MATCH_STAT_KEYS) aggregate[key] += entry[key];
  }
  aggregate.rating = aggregate.appearances ? aggregate.ratingSum / aggregate.appearances : 0;
  return aggregate;
}

export function buildAwardCandidates({ season, records, rivals, playerName, playerTeam, playerRole }) {
  const candidates = rivals.map((rival) => ({
    ...rival, age: rival.age ?? (18 + hash(rival.id) % 8 + season - 1), isPlayer: false, competitions: {},
  }));
  const player = { id: 'career-player', name: playerName, team: playerTeam, role: playerRole, age: 18 + season - 1, isPlayer: true, competitions: {} };
  for (const record of records.filter((entry) => entry.season === season)) {
    const international = record.international ?? ['WORLD CUP', 'WORLD CUP QUALIFIER', 'FRIENDLY'].includes(record.competition);
    if (record.player) {
      if (record.playerRole) player.role = record.playerRole;
      player.team = record.home;
      addAppearance(player, record.competition, { stats: record.player, rating: record.rating, bestGoalDistance: record.bestGoalDistance });
    }
    for (const candidate of candidates) {
      let teamCode = candidate.teamCode, league = candidate.league;
      for (const move of [...(candidate.transferHistory || [])].reverse()) {
        if (move.season > record.season || (move.season === record.season && move.matchday >= record.matchday)) {
          teamCode = move.fromCode;
          league = move.fromLeague;
        }
      }
      const leagueSize = candidate.leagueSizes?.[league] ?? candidate.leagueSize;
      const observed = record.rivals?.find((rival) => rival.id === candidate.id || rival.id === `${teamCode}:${candidate.name}`);
      if (record.scheduleVersion === 2 && !candidate.international && league && leagueSize) {
        const round = SECOND_DIVISIONS.includes(league) ? record.matchday : leagueRound(record.matchday);
        if (round) {
          if (round <= 2 * (leagueSize - 1)) {
            if (record.competition === league && record.rivalTeams?.includes(teamCode)) {
              if (observed) addAppearance(candidate, league, observed);
            } else {
              addAppearance(candidate, league, simulatedMatch(candidate, season, record.matchday));
            }
          } else if (record.competition === 'FRIENDLY' && record.rivalTeams?.includes(teamCode)) {
            if (observed) addAppearance(candidate, record.competition, observed);
          }
          continue;
        }
      }
      if (candidate.international !== undefined && candidate.international !== international) continue;
      if (record.rivalTeams?.includes(teamCode)) {
        if (observed) addAppearance(candidate, record.competition, observed);
      } else {
        addAppearance(candidate, record.competition, simulatedMatch(candidate, season, record.matchday));
      }
    }
  }
  return [...candidates, player];
}

const AWARDS = [
  { id: 'ballon-dor', name: "BALLON D'OR", score: (s) => s.rating * 2 + s.goals * .7 + s.assists * .6 + s.saves * .12, unit: 'points', minApps: 3 },
  { id: 'fifa-best', name: 'THE BEST FIFA PLAYER', score: (s) => s.rating * 2 + s.goals * .5 + s.assists * .7 + s.saves * .16 + s.interceptions * .12, unit: 'points', minApps: 3 },
  { id: 'uefa-player', name: 'UEFA PLAYER OF THE SEASON', filter: (c) => EUROPE.has(c), score: (s) => s.rating * 2 + s.goals + s.assists + s.saves * .2, unit: 'points' },
  { id: 'league-player', name: 'LEAGUE PLAYER OF THE SEASON', filter: (c) => LEAGUES.has(c), score: (s) => s.rating * 2 + s.goals + s.assists + s.saves * .2, unit: 'points' },
  { id: 'golden-boot', name: 'LEAGUE GOLDEN BOOT', filter: (c) => LEAGUES.has(c), score: (s) => s.goals, unit: 'goals', positive: true },
  { id: 'european-boot', name: 'EUROPEAN GOLDEN SHOE', filter: (c) => LEAGUES.has(c), score: (s) => s.goals, unit: 'goals', positive: true },
  { id: 'playmaker', name: 'PLAYMAKER OF THE SEASON', score: (s) => s.assists, unit: 'assists', positive: true },
  { id: 'iffhs-playmaker', name: "IFFHS WORLD'S BEST PLAYMAKER", score: (s) => s.assists * 1.5 + s.passes * .05 + s.rating, unit: 'points', minApps: 3 },
  { id: 'yashin', name: 'YASHIN TROPHY', eligible: (c) => c.role === 'goalkeeper', score: (s) => s.rating + s.saves * .4, unit: 'points', minApps: 2 },
  { id: 'fifa-keeper', name: 'THE BEST FIFA GOALKEEPER', eligible: (c) => c.role === 'goalkeeper', score: (s) => s.rating * 2 + s.saves * .3, unit: 'points', minApps: 2 },
  { id: 'iffhs-keeper', name: "IFFHS WORLD'S BEST GOALKEEPER", eligible: (c) => c.role === 'goalkeeper', score: (s) => s.rating + s.saves * .35, unit: 'points', minApps: 2 },
  { id: 'golden-glove', name: 'LEAGUE GOLDEN GLOVE', filter: (c) => LEAGUES.has(c), eligible: (c) => c.role === 'goalkeeper', score: (s) => s.saves, unit: 'saves', positive: true },
  { id: 'defender', name: 'DEFENDER OF THE SEASON', eligible: (c) => c.role === 'defender', score: (s) => s.rating + s.interceptions * .3 + s.takeaways * .2, unit: 'points', minApps: 2 },
  { id: 'midfielder', name: 'MIDFIELDER OF THE SEASON', eligible: (c) => c.role === 'midfielder', score: (s) => s.rating + s.assists * .8 + s.interceptions * .2, unit: 'points', minApps: 2 },
  { id: 'forward', name: 'FORWARD OF THE SEASON', eligible: (c) => c.role === 'attacker', score: (s) => s.rating + s.goals + s.assists * .5, unit: 'points', minApps: 2 },
  { id: 'europe-scorer', name: 'EUROPEAN COMPETITION TOP SCORER', filter: (c) => EUROPE.has(c), score: (s) => s.goals, unit: 'goals', positive: true },
  { id: 'kopa', name: 'KOPA TROPHY', eligible: (c) => c.age < 21, score: (s) => s.rating * 2 + s.goals * .7 + s.assists * .6 + s.saves * .12, unit: 'points', minApps: 2 },
  { id: 'golden-boy', name: 'GOLDEN BOY', eligible: (c) => c.age < 21, score: (s) => s.rating + s.goals + s.assists + s.saves * .2, unit: 'points', minApps: 2 },
  { id: 'puskas', name: 'PUSKÁS AWARD', score: (s) => s.bestGoalDistance, unit: 'm', positive: true },
  { id: 'world-cup-ball', name: 'WORLD CUP GOLDEN BALL', filter: (c) => c === 'WORLD CUP', score: (s) => s.rating * 2 + s.goals + s.assists + s.saves * .2, unit: 'points' },
  { id: 'world-cup-boot', name: 'WORLD CUP GOLDEN BOOT', filter: (c) => c === 'WORLD CUP', score: (s) => s.goals, unit: 'goals', positive: true },
  { id: 'world-cup-glove', name: 'WORLD CUP GOLDEN GLOVE', filter: (c) => c === 'WORLD CUP', eligible: (c) => c.role === 'goalkeeper', score: (s) => s.saves, unit: 'saves', positive: true },
  { id: 'world-cup-young', name: 'WORLD CUP BEST YOUNG PLAYER', filter: (c) => c === 'WORLD CUP', eligible: (c) => c.age < 21, score: (s) => s.rating * 2 + s.goals + s.assists + s.saves * .2, unit: 'points' },
];

export function decideSeasonAwards({ season, records, rivals, playerName, playerTeam, playerRole, domesticLeague }) {
  const candidates = buildAwardCandidates({ season, records, rivals, playerName, playerTeam, playerRole });
  const hasDomesticSeason = records.some((record) => record.season === season && record.scheduleVersion === 2 && SEASON_LEAGUES.includes(record.competition));
  const playerLeague = domesticLeague || (hasDomesticSeason ? rivals.find((rival) => rival.team === playerTeam && rival.league)?.league : null);
  const domesticAwards = new Set(['league-player', 'golden-boot', 'golden-glove']);
  const decided = AWARDS.flatMap((award) => {
    const finalists = candidates.filter((candidate) => !award.eligible || award.eligible(candidate)).flatMap((candidate) => {
      const filter = playerLeague && domesticAwards.has(award.id) ? (competition) => competition === playerLeague : award.filter;
      const stats = totals(candidate, filter);
      if (stats.appearances < (award.minApps || 1)) return [];
      const score = Math.round(award.score(stats) * 10) / 10;
      if (award.positive && score <= 0) return [];
      const entry = { name: candidate.name, team: candidate.team, isPlayer: candidate.isPlayer, score };
      if (award.id === 'ballon-dor' && !candidate.isPlayer) {
        entry.rosterId = candidate.id;
        entry.appearance = candidate.appearance;
      }
      return [entry];
    }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.team.localeCompare(b.team));
    if (!finalists.length) return [];
    const seen = new Set();
    const shortlist = award.id === 'ballon-dor' ? finalists.filter((candidate) => {
      if (candidate.isPlayer) return true;
      const key = candidate.name.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10) : finalists.slice(0, 3);
    return [{ season, id: award.id, name: award.name, kind: 'individual', unit: award.unit, winner: shortlist[0], finalists: shortlist }];
  });
  const ranked = candidates.flatMap((candidate) => {
    const stats = totals(candidate);
    if (stats.appearances < 3) return [];
    return [{ ...candidate, score: Math.round((stats.rating * 2 + stats.goals * .7 + stats.assists * .6 + stats.saves * .12 + stats.interceptions * .12) * 10) / 10 }];
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.team.localeCompare(b.team));
  const selected = [];
  for (const [role, count] of [['goalkeeper', 1], ['defender', 3], ['midfielder', 3], ['attacker', 3]]) {
    selected.push(...ranked.filter((candidate) => candidate.role === role).slice(0, count));
  }
  selected.push(...ranked.filter((candidate) => !selected.includes(candidate)).slice(0, Math.max(0, 11 - selected.length)));
  for (const candidate of selected) {
    decided.push({ season, id: `world-11-${candidate.id}`, name: 'FIFPRO WORLD 11', kind: 'individual', unit: 'points', winner: { name: candidate.name, team: candidate.team, isPlayer: candidate.isPlayer, score: candidate.score }, finalists: [] });
  }
  return decided;
}

export function competitionStage({ competition, season, matchday, scheduleVersion = 1, round }, records) {
  if (round) return round;
  if (CUPS.has(competition) || EUROPE.has(competition) || competition === 'SEASON PLAYOFF') return 'SINGLE-MATCH FINAL';
  if (competition !== 'WORLD CUP') return '';
  const [first, second, final] = scheduleVersion === 2 ? [FULL_SEASON_BREAKS[4], FULL_SEASON_BREAKS[6], FULL_SEASON_BREAKS[7]] : [5, 7, 8];
  if (matchday !== final) return 'KNOCKOUT ROUND';
  const rounds = records.filter((match) => match.season === season && match.competition === 'WORLD CUP' && [first, second].includes(match.matchday));
  const qualified = [first, second].every((day) => rounds.some((match) => match.matchday === day && (match.homeGoals > match.awayGoals || (match.homeGoals === match.awayGoals && match.shootout === 'home'))));
  return qualified ? 'FINAL' : 'PLACEMENT MATCH';
}

export function teamTrophyForMatch(record, seasonRecords) {
  const won = record.homeGoals > record.awayGoals || (record.homeGoals === record.awayGoals && record.shootout === 'home');
  const lost = record.homeGoals < record.awayGoals || (record.homeGoals === record.awayGoals && record.shootout === 'away');
  if (!won && !lost) return null;
  let name;
  if (record.round) {
    if (record.round === 'FINAL' && CUPS.has(record.competition)) name = record.competition;
    if (record.round === 'FINAL' && record.competition === 'WORLD CUP') name = 'WORLD CUP';
  } else if (CUPS.has(record.competition) || EUROPE.has(record.competition) || record.competition === 'SEASON PLAYOFF') name = record.competition;
  else if (record.competition === 'WORLD CUP' && competitionStage(record, seasonRecords) === 'FINAL') name = 'WORLD CUP';
  if (!name) return null;
  const team = won ? record.home : record.away;
  return { season: record.season, id: `team-${record.matchday}-${record.competition}`, name, kind: 'team', winner: { name: team, team, isPlayer: won }, finalists: [] };
}

export function decideLeagueChampion({ season, records, simulatedFixtures, clubs }) {
  if (clubs.length < 2 || clubs.length % 2 !== 0 || new Set(clubs.map((club) => club.name)).size !== clubs.length) {
    throw new Error('League simulation requires an even number of distinct clubs');
  }

  const clubNames = new Set(clubs.map((club) => club.name));
  const matches = [...records, ...simulatedFixtures].filter((record) => record.season === season && LEAGUES.has(record.competition));
  const competition = season === 1 ? 'ACADEMY LEAGUE' : 'LEAGUE';
  if (matches.some((match) => match.competition !== competition || !LEAGUE_MATCHDAYS.includes(match.matchday))) return null;
  for (const day of LEAGUE_MATCHDAYS) {
    const teams = matches.filter((match) => match.matchday === day).flatMap((match) => [match.home, match.away]);
    if (teams.length !== clubs.length || new Set(teams).size !== clubs.length || teams.some((name) => !clubNames.has(name))) return null;
  }
  const rows = standings(matches)[0].rows;
  const playedClubs = new Set(records.filter((record) => record.season === season && !record.international && clubNames.has(record.home)).map((record) => record.home));
  const finalists = rows.slice(0, 3).map((row) => ({ name: row.name, team: row.name, isPlayer: playedClubs.has(row.name), score: row.points }));
  return { season, id: 'league-champion', name: season === 1 ? 'ACADEMY LEAGUE CHAMPION' : 'LEAGUE CHAMPION', kind: 'team', unit: 'points', winner: finalists[0], finalists };
}

export function decideDomesticChampions({ season, records, simulatedFixtures, clubs }) {
  const allMatches = [...records, ...simulatedFixtures].filter((match) => match.season === season);
  return DOMESTIC_LEAGUES.flatMap((league) => {
    const members = clubs.filter((club) => club.league === league);
    const schedule = leagueSchedule(members);
    const matches = allMatches.filter((match) => match.competition === league);
    for (let index = 0; index < schedule.length; index++) {
      const actual = matches.filter((match) => leagueRound(match.matchday) === index + 1);
      if (actual.length !== schedule[index].length) return [];
      const pair = (a, b) => [a, b].sort().join('\0');
      const expectedPairs = new Set(schedule[index].map(({ home, away }) => pair(home.name, away.name)));
      const actualPairs = new Set(actual.map((match) => pair(match.home, match.away)));
      if (actualPairs.size !== expectedPairs.size || [...actualPairs].some((item) => !expectedPairs.has(item))) return [];
    }
    if (matches.length !== schedule.length * members.length / 2) return [];
    const rows = standings(matches)[0].rows;
    const playedClubs = new Set(records.filter((match) => match.season === season && match.competition === league && !match.international).map((match) => match.home));
    const finalists = rows.slice(0, 3).map((row) => ({ name: row.name, team: row.name, isPlayer: playedClubs.has(row.name), score: row.points }));
    return [{ season, id: `league-champion-${league}`, name: `${league} CHAMPION`, kind: 'team', unit: 'points', winner: finalists[0], finalists }];
  });
}

export function availableAwardCeremonies(career) {
  return (career.awardCeremonies || []).flatMap((group, index) => {
    const awards = group.filter((award) => award.season < career.season);
    return awards.length ? [{ index, awards }] : [];
  });
}

export function awardScene(awards, playerName) {
  const season = awards[0].season;
  const lines = [{ who: 'PRESENTER', text: awards[0].kind === 'team'
    ? `Season ${season}: ${awards[0].winner.team}, please come to the stage!`
    : `Season ${season}: ${playerName}, please come to the stage!` }];
  for (const award of awards) {
    if (award.kind === 'team') {
      lines.push({ who: 'CAPTAIN', text: `${award.winner.team} brought home ${award.name}. This belongs to the whole team!` });
    } else {
      lines.push({ who: 'PRESENTER', text: `${award.name} goes to ${playerName}! ${award.winner.score} ${award.unit}${award.finalists[1] ? `, ahead of ${award.finalists[1].name} (${award.finalists[1].score})` : ''}.` });
    }
  }
  lines.push({ who: playerName, text: 'Thank you to my teammates, coaches, and everyone who believed in me.' });
  return { title: awards.length === 1 ? awards[0].name : 'AWARDS CEREMONY', scene: 'awards', lines };
}

export function ballonCountdown(award, rivals) {
  const finalists = award.finalists?.length ? award.finalists.slice(0, 10) : [award.winner];
  return finalists.flatMap((finalist, index) => {
    if (index === 0 && finalist.isPlayer) return [{ rank: 1, ...finalist }];
    const rosterPlayer = rivals.find((rival) => rival.id === finalist.rosterId
      || (rival.name === finalist.name && rival.team === finalist.team));
    const appearance = finalist.rosterId && finalist.appearance ? finalist.appearance : rosterPlayer?.appearance;
    if (!appearance) {
      console.warn(`Ballon d'Or finalist ${finalist.name} could not be matched to a saved roster appearance.`);
      return [];
    }
    return [{ rank: index + 1, ...finalist, appearance }];
  }).reverse();
}
