const rounds = ['ROUND OF 32', 'ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];
const groupLetter = (index) => String.fromCharCode(65 + index);
const confederation = Object.fromEntries([
  ['AFC','AUS IRN IRQ JOR KOR JPN QAT KSA UZB'],['CAF','ALG CPV COD CIV EGY GHA MAR SEN RSA TUN'],
  ['CONCACAF','USA MEX CAN CUW HAI PAN'],['CONMEBOL','ARG BRA COL ECU PAR URU'],['OFC','NZL'],
  ['UEFA','AUT BIH BEL CRO CZE ENG FRA GER NED NOR PRT SCO ESP SWE SUI TUR'],
].flatMap(([region, codes]) => codes.split(' ').map((code) => [code, region])));

function randomIndex(max) {
  if (globalThis.crypto?.getRandomValues) {
    const value = new Uint32Array(1);
    globalThis.crypto.getRandomValues(value);
    return value[0] % max;
  }
  return Math.floor(Math.random() * max);
}
function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomIndex(index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function roundRobin(group) {
  const teams = [...group];
  const matches = [];
  for (let round = 0; round < 3; round++) {
    matches.push([[teams[0], teams[3]], [teams[1], teams[2]]]);
    teams.splice(1, 0, teams.pop());
  }
  return matches;
}

export function ensureWorldCup(career, season, participants) {
  career.worldCups ??= {};
  const key = String(season);
  if (career.worldCups[key]) return career.worldCups[key];
  if (participants.length !== 48) throw new Error(`World Cup requires 48 participants, received ${participants.length}`);
  const seeded = [...participants].sort((a, b) => b.stars - a.stars || a.code.localeCompare(b.code));
  const groups = Array.from({ length: 12 }, () => []);
  // Four balanced pots, keeping one team per non-UEFA confederation and no
  // more than two UEFA teams in any group.
  for (let pot = 0; pot < 4; pot++) {
    const teams = shuffled(seeded.slice(pot * 12, pot * 12 + 12));
    for (let index = 0; index < teams.length; index++) {
      const team = teams[index], region = confederation[team.code];
      const candidates = shuffled(Array.from({ length: 12 }, (_, groupIndex) => groupIndex))
        .sort((a, b) => groups[a].length - groups[b].length);
      const selected = candidates.find((groupIndex) => {
        const regions = groups[groupIndex].map((code) => confederation[code]);
        return region === 'UEFA' ? regions.filter((item) => item === 'UEFA').length < 2 : !regions.includes(region);
      }) ?? candidates[0];
      groups[selected].push(team.code);
    }
  }
  career.worldCups[key] = { season, groups, results: {}, eliminated: false, champion: null, bronze: null };
  return career.worldCups[key];
}

function deterministicScore(key, firstStars = 3, secondStars = 3) {
  const hash = [...key].reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, 5381);
  const skill = Math.max(-1, Math.min(1, firstStars - secondStars));
  return [((hash % 4) + (skill > 0 ? 1 : 0)) % 4, (((hash >>> 8) % 4) + (skill < 0 ? 1 : 0)) % 4];
}
function winner(match, results, teams) {
  const result = results[match.id];
  if (result) return result.winnerCode;
  const first = teams.find((team) => team.code === match.home);
  const second = teams.find((team) => team.code === match.away);
  const [homeGoals, awayGoals] = deterministicScore(match.id, first?.stars || 3, second?.stars || 3);
  return homeGoals === awayGoals ? (first?.stars || 3) >= (second?.stars || 3) ? match.home : match.away : homeGoals > awayGoals ? match.home : match.away;
}
function groupMatches(data, roundIndex) {
  return data.groups.flatMap((group, index) => roundRobin(group)[roundIndex].map(([home, away], gameIndex) => ({ id: `G${groupLetter(index)}-${roundIndex + 1}-${gameIndex + 1}`, round: `GROUP ${groupLetter(index)}`, home, away, knockout: false })));
}
function groupTable(data, groupIndex, teams) {
  const rows = data.groups[groupIndex].map((code) => ({ code, played: 0, wins: 0, draws: 0, losses: 0, points: 0, gf: 0, ga: 0, gd: 0, stars: teams.find((team) => team.code === code)?.stars || 3 }));
  for (let round = 0; round < 3; round++) for (const match of groupMatches(data, round).filter((item) => data.groups[groupIndex].includes(item.home))) {
    const result = data.results[match.id];
    if (!result) continue;
    const home = rows.find((row) => row.code === result.home), away = rows.find((row) => row.code === result.away);
    home.played++; away.played++;
    home.gf += result.homeGoals; home.ga += result.awayGoals;
    away.gf += result.awayGoals; away.ga += result.homeGoals;
    if (result.homeGoals > result.awayGoals) { home.points += 3; home.wins++; away.losses++; }
    else if (result.awayGoals > result.homeGoals) { away.points += 3; away.wins++; home.losses++; }
    else { home.points++; away.points++; home.draws++; away.draws++; }
  }
  rows.forEach((row) => { row.gd = row.gf - row.ga; });
  return rows.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || b.stars - a.stars || a.code.localeCompare(b.code));
}
function qualifiedCodes(data, teams) {
  const tables = data.groups.map((_, index) => groupTable(data, index, teams));
  const direct = tables.flatMap((rows) => rows.slice(0, 2));
  const thirds = tables.map((rows) => rows[2]).sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || a.code.localeCompare(b.code)).slice(0, 8);
  return [...direct, ...thirds].map((row) => row.code);
}
function knockoutMatches(data, stage, teams) {
  const stageIndex = rounds.indexOf(stage);
  if (stageIndex === 0) {
    const tables = data.groups.map((_, index) => groupTable(data, index, teams));
    const thirds = tables.map((rows, group) => ({ ...rows[2], group })).sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || a.code.localeCompare(b.code)).slice(0, 8);
    const runners = tables.map((rows, group) => ({ ...rows[1], group }));
    const seeded = [...tables.map((rows, group) => ({ ...rows[0], group })), ...[...runners].sort((a,b)=>b.points-a.points||b.gd-a.gd||b.gf-a.gf).slice(0,4)];
    const seededCodes = new Set(seeded.map((row) => row.code));
    const opponents = [...runners.filter((row) => !seededCodes.has(row.code)), ...thirds];
    return seeded.map((row, index) => {
      const opponentIndex = opponents.findIndex((candidate) => candidate.group !== row.group);
      const [opponent] = opponents.splice(opponentIndex, 1);
      return { id: `R32-${index + 1}`, round: stage, home: row.code, away: opponent.code, knockout: true };
    });
  }
  const previous = knockoutMatches(data, rounds[stageIndex - 1], teams);
  const winners = previous.map((match) => winner(match, data.results, teams));
  return Array.from({ length: winners.length / 2 }, (_, index) => ({ id: `${stage.replaceAll(' ','')}-${index + 1}`, round: stage, home: winners[index * 2], away: winners[index * 2 + 1], knockout: true }));
}
function simulateMatch(data, match, teams, exceptCode = null) {
  if (data.results[match.id] || match.home === exceptCode || match.away === exceptCode) return;
  const first = teams.find((team) => team.code === match.home), second = teams.find((team) => team.code === match.away);
  const [homeGoals, awayGoals] = deterministicScore(match.id, first?.stars || 3, second?.stars || 3);
  data.results[match.id] = { home: match.home, away: match.away, homeGoals, awayGoals, winnerCode: homeGoals === awayGoals ? (first?.stars || 3) >= (second?.stars || 3) ? match.home : match.away : homeGoals > awayGoals ? match.home : match.away };
}
function finishPodium(data, teams) {
  const final = knockoutMatches(data, 'FINAL', teams)[0];
  simulateMatch(data, final, teams);
  const semiFinals = knockoutMatches(data, 'SEMI-FINAL', teams);
  const bronzeTeams = semiFinals.map((match) => {
    const winnerCode = winner(match, data.results, teams);
    return winnerCode === match.home ? match.away : match.home;
  });
  const [home, away] = bronzeTeams;
  const first = teams.find((team) => team.code === home), second = teams.find((team) => team.code === away);
  const [homeGoals, awayGoals] = deterministicScore('BRONZE', first?.stars || 3, second?.stars || 3);
  data.bronze = homeGoals === awayGoals ? (first?.stars || 3) >= (second?.stars || 3) ? home : away : homeGoals > awayGoals ? home : away;
  data.results.BRONZE = { home, away, homeGoals, awayGoals, winnerCode: data.bronze };
  data.champion = data.results[final.id]?.winnerCode || winner(final, data.results, teams);
}

export function worldCupFixture(career, season, matchday, playerCode, teams) {
  const tournament = ensureWorldCup(career, season, teams);
  const day = matchday - 1;
  for (let priorRound = 0; priorRound < Math.min(day, 3); priorRound++) {
    groupMatches(tournament, priorRound).forEach((match) => simulateMatch(tournament, match, teams));
  }
  if (day < 3) {
    const matches = groupMatches(tournament, day);
    const own = matches.find((match) => match.home === playerCode || match.away === playerCode);
    matches.forEach((match) => simulateMatch(tournament, match, teams, playerCode));
    if (!own) return null;
    return { ...own, home: playerCode, away: own.home === playerCode ? own.away : own.home };
  }
  const stage = rounds[day - 3];
  if (!stage) return null;
  if (Object.keys(tournament.results).filter((id) => id.startsWith('G')).length < 72) return null;
  for (let priorStage = 0; priorStage < day - 3; priorStage++) {
    const matches = knockoutMatches(tournament, rounds[priorStage], teams);
    matches.forEach((match) => simulateMatch(tournament, match, teams));
    const playerMatch = matches.find((match) => match.home === playerCode || match.away === playerCode);
    if (playerMatch && tournament.results[playerMatch.id]?.winnerCode !== playerCode) tournament.eliminated = true;
  }
  if (tournament.eliminated) return null;
  const matches = knockoutMatches(tournament, stage, teams);
  const own = matches.find((match) => match.home === playerCode || match.away === playerCode);
  matches.forEach((match) => simulateMatch(tournament, match, teams, playerCode));
  if (stage === 'FINAL' && !own) finishPodium(tournament, teams);
  if (!own) return null;
  return { ...own, home: playerCode, away: own.home === playerCode ? own.away : own.home };
}

export function recordWorldCupResult(career, season, matchday, playerCode, homeCode, awayCode, homeGoals, awayGoals, shootoutWinnerCode, teams) {
  const tournament = ensureWorldCup(career, season, teams);
  const day = matchday - 1;
  let match;
  if (day < 3) match = groupMatches(tournament, day).find((item) => item.home === playerCode || item.away === playerCode);
  else match = knockoutMatches(tournament, rounds[day - 3], teams).find((item) => item.home === playerCode || item.away === playerCode);
  if (!match) return null;
  const asHome = match.home === playerCode;
  const h = asHome ? homeGoals : awayGoals, a = asHome ? awayGoals : homeGoals;
  const winnerCode = h === a ? shootoutWinnerCode || playerCode : h > a ? match.home : match.away;
  tournament.results[match.id] = { home: match.home, away: match.away, homeGoals: h, awayGoals: a, winnerCode };
  const sameRound = day < 3 ? groupMatches(tournament, day) : knockoutMatches(tournament, rounds[day - 3], teams);
  sameRound.forEach((item) => simulateMatch(tournament, item, teams));
  if (day >= 3 && winnerCode !== playerCode) tournament.eliminated = true;
  if (day === 7) finishPodium(tournament, teams);
  return { round: day < 3 ? `GROUP ${groupLetter(tournament.groups.findIndex((group) => group.includes(playerCode)))}` : rounds[day - 3], winnerCode, eliminated: tournament.eliminated };
}

export function worldCupStandings(career, season, teams) {
  const data = career.worldCups?.[String(season)];
  if (!data) return [];
  return data.groups.map((group, index) => ({ group: groupLetter(index), rows: groupTable(data, index, teams) }));
}
