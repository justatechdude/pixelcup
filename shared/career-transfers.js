import { careerHash } from './career-fixtures.js';
import { standings } from './career-records.js';

export function transferredSquad(career, team, squad, options = {}) {
  const starters = squad.starters.map((player) => ({ ...player, rosterId: player.rosterId || `${team.code}:${player.name}` }));
  const bench = squad.bench.map((player) => ({ ...player, rosterId: player.rosterId || `${team.code}:${player.name}` }));
  const latest = new Map((career.playerTransfers || []).map((move) => [move.playerId, move]));

  for (let index = 0; index < bench.length; index++) {
    const move = latest.get(bench[index].rosterId);
    if (move && move.toCode !== team.code) bench.splice(index--, 1);
  }
  const incomingIds = [];
  for (const move of latest.values()) {
    if (move.toCode !== team.code || [...starters, ...bench].some((player) => player.rosterId === move.playerId)) continue;
    const incoming = { ...move.player, rosterId: move.playerId };
    const usedNumbers = new Set([...starters, ...bench].map((player) => Number(player.number)));
    if (options.protectedNumber != null) usedNumbers.add(Number(options.protectedNumber));
    if (usedNumbers.has(Number(incoming.number))) {
      incoming.number = Array.from({ length: 99 }, (_, index) => index + 1).find((number) => !usedNumbers.has(number));
      if (!incoming.number) throw new Error(`No available shirt number for ${incoming.name}`);
    }
    bench.push(incoming);
    incomingIds.push(move.playerId);
  }
  for (let index = 0; index < starters.length; index++) {
    const move = latest.get(starters[index].rosterId);
    if (!move || move.toCode === team.code) continue;
    const position = starters[index].position;
    let replacement = bench.findIndex((player) => player.position === position);
    if (replacement < 0 && position !== 'GK') replacement = bench.findIndex((player) => player.position !== 'GK');
    if (replacement < 0) throw new Error(`No replacement for transferred player at ${team.name}`);
    starters[index] = bench.splice(replacement, 1)[0];
  }

  for (const id of incomingIds) {
    const index = bench.findIndex((player) => player.rosterId === id);
    if (index < 0) continue;
    const incoming = bench[index];
    const slot = starters.findIndex((player, index) => index !== options.protectedStarterIndex && player.position === incoming.position);
    if (slot >= 0) {
      bench[index] = starters[slot];
      starters[slot] = incoming;
    }
  }
  return { starters, bench };
}

export function resolveTransferRumors(career, { season, matchday, window, leagues, results, candidates, rosterByTeam, legacyCompetition }) {
  const clubs = new Map(leagues.flatMap(({ league, teams }) => teams.map((team) => [team.code, { ...team, league }])));
  const tables = new Map(standings(results.filter((match) => match.season === season)).map((table) => [table.competition, table.rows]));
  const performances = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  const completed = [];
  for (const rumor of career.transferRumors || []) {
    if (rumor.season !== season || rumor.window !== window || rumor.resolved) continue;
    const source = clubs.get(rumor.fromCode);
    const target = clubs.get(rumor.toCode);
    const sourceRow = source && tables.get(legacyCompetition || source.league)?.find((row) => row.name === source.name);
    const targetRow = target && tables.get(legacyCompetition || target.league)?.find((row) => row.name === target.name);
    const squad = source && rosterByTeam(source.code);
    const player = squad && [...squad.starters, ...squad.bench].find((item) => rumor.playerId ? item.rosterId === rumor.playerId : item.name === rumor.player);
    if (player && !rumor.playerId) rumor.playerId = player.rosterId;
    const stats = performances.get(rumor.playerId)?.competitions?.[legacyCompetition || source?.league];
    if (!source || !target || !sourceRow?.played || !targetRow?.played || !stats?.appearances ||
        ![stats.ratingSum, stats.goals, stats.assists, stats.saves].every(Number.isFinite)) {
      rumor.resolved = true;
      rumor.resolution = 'insufficient-data';
      continue;
    }
    if (!player) {
      rumor.resolved = true;
      rumor.resolution = 'player-unavailable';
      continue;
    }
    const remaining = [...squad.starters, ...squad.bench].filter((item) => item.rosterId !== rumor.playerId);
    const destination = rosterByTeam(target.code);
    if (remaining.length < 11 || !remaining.some((item) => item.position === 'GK') || destination.starters.length + destination.bench.length >= 99 ||
        [...destination.starters, ...destination.bench].some((item) => item.name === player.name && item.rosterId !== player.rosterId)) {
      rumor.resolved = true;
      rumor.resolution = 'squad-unavailable';
      continue;
    }
    const rating = stats.ratingSum / stats.appearances;
    const contribution = (stats.goals + stats.assists + stats.saves * 0.1) / stats.appearances;
    const sourceForm = sourceRow.points / (3 * sourceRow.played);
    const targetForm = targetRow.points / (3 * targetRow.played);
    const chance = Math.max(0.1, Math.min(0.85, 0.32 + (rating - 6.5) * 0.09 + contribution * 0.08 + (0.5 - sourceForm) * 0.25 + (targetForm - sourceForm) * 0.15));
    rumor.resolved = true;
    if (careerHash(`${rumor.id}:decision`) / 4294967296 >= chance) {
      rumor.resolution = 'no-deal';
      continue;
    }
    const move = {
      playerId: rumor.playerId, player: { ...player }, season, matchday, window,
      fromCode: source.code, toCode: target.code, from: source.name, to: target.name,
      fromLeague: source.league, toLeague: target.league,
    };
    career.playerTransfers ??= [];
    career.playerTransfers.push(move);
    const reserve = (career.reservePlayers || []).find((item) => item.id === player.id);
    if (reserve) Object.assign(reserve, { rosterId: rumor.playerId, teamCode: target.code, team: target.name, league: target.league });
    rumor.confirmed = true;
    rumor.resolution = 'confirmed';
    rumor.toLeague = target.league;
    completed.push(move);
  }
  return completed;
}
