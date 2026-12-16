const firstNames = ['Luca','Elias','Mateo','Noah','Milan','Adam','Theo','Jamal','Nico','Rayan','Leo','Finn','Arda','Dario','Ibrahim','Tomas','Aiden','Kai','Oscar','Samir','Marco','Hugo','Daniel','Amir','Ruben','Kieran','Yusuf','Mika','Felix','Ethan','Victor','Santiago','Enzo','Jayden','Jonas','Alex','Gabriel','Matteo','Omar','Callum'];
const lastNames = ['Silva','Martin','Kovac','Diallo','Rossi','Novak','Bennett','Costa','Meyer','Santos','Petrov','Duran','Hansen','Fischer','Moreau','Reyes','Mancini','Kim','Garcia','Murphy','Larsen','Keller','Fernandez','Carter','Alves','Bouchard','Sato','Moussa','Walker','Conti','Nakamura','Pereira','Berg','Rahman','Lopez','Bauer','Foster','Jensen','Ibrahim','Evans'];
const positions = ['GK','RB','CB','LB','DM','CM','RW','LW','AM','ST'];
const skinTones = ['#f0cfb0','#dfb393','#c99573','#a87555','#81583f','#5d3f31'];
const hairColors = ['#211815','#34261e','#573a2d','#8b6343','#bd9561'];
const hairStyles = ['short','fade','curls','braids','long','buzz-cut','ponytail','shaved','twists'];
const facialHair = ['clean-shaven','stubble','light-stubble','short-beard','full-beard','goatee','mustache','chevron','handlebar','van-dyke','chin-strap'];
const hash = (value) => { let result = 2166136261; for (const character of String(value)) { result ^= character.charCodeAt(0); result = Math.imul(result, 16777619); } return result >>> 0; };
const roll = (key, max) => hash(key) % max;

export function developCareerReserves(career, completedSeason) {
  career.reservePlayers ??= [];
  for (const player of career.reservePlayers) {
    if (player.joinedSeason > completedSeason || player.lastProgressedSeason >= completedSeason) continue;
    const gain = 1 + roll(`${player.id}:${completedSeason}:development`, 4) + (player.potential - player.rating >= 15 ? 1 : 0);
    player.rating = Math.min(player.potential, player.rating + gain);
    player.age++;
    player.lastProgressedSeason = completedSeason;
    player.status = player.rating >= 78 ? 'first-team' : player.rating >= 66 ? 'bench' : 'reserve';
  }
}

export function generateReserveIntake(career, season, leagues, existingNames = []) {
  career.reservePlayers ??= [];
  career.reserveIntakeSeasons ??= [];
  if (career.reserveIntakeSeasons.includes(season)) return [];
  const incoming = [];
  const names = new Set([...existingNames, ...career.reservePlayers.map((player) => player.name)]);
  for (const { league, teams } of leagues) {
    if (!teams.length) continue;
    const shuffledTeams = [...teams].sort((a,b)=>hash(`${season}:${league}:${a.code}`)-hash(`${season}:${league}:${b.code}`));
    for (let index = 0; index < 20; index++) {
      const id = `R${season}-${hash(league).toString(36)}-${String(index + 1).padStart(2,'0')}`;
      const seed = `${id}:${career.name || 'career'}`;
      const team = shuffledTeams[index % shuffledTeams.length];
      const combinations = firstNames.length * lastNames.length;
      const start = roll(`${seed}:first`, firstNames.length) * lastNames.length + (roll(`${seed}:last`, lastNames.length) + index) % lastNames.length;
      let name;
      for (let offset = 0; ; offset++) {
        const combination = (start + offset) % combinations;
        const cycle = Math.floor(offset / combinations);
        const middle = cycle ? ` ${String.fromCharCode(65 + (cycle - 1) % 26)}${cycle > 26 ? cycle : ''}.` : '';
        name = `${firstNames[Math.floor(combination / lastNames.length)]}${middle} ${lastNames[combination % lastNames.length]}`;
        if (!names.has(name)) break;
      }
      names.add(name);
      const position = positions[roll(`${seed}:position`, positions.length)];
      const rating = 50 + roll(`${seed}:rating`, 16);
      const potential = Math.min(92, Math.max(78, rating + 12 + roll(`${seed}:potential`, 26)));
      const player = {
        id, name, league, team: team.name, teamCode: team.code, position,
        number: 40 + roll(`${seed}:number`, 50), age: 16 + roll(`${seed}:age`, 5), rating, potential,
        joinedSeason: season, lastProgressedSeason: season - 1, status: 'reserve',
        appearance: {
          skinTone: skinTones[roll(`${seed}:skin`, skinTones.length)],
          hairColor: hairColors[roll(`${seed}:hair`, hairColors.length)],
          hairStyle: hairStyles[roll(`${seed}:style`, hairStyles.length)],
          facialHair: facialHair[roll(`${seed}:facial`, facialHair.length)],
        },
      };
      incoming.push(player);
    }
  }
  career.reservePlayers.push(...incoming);
  career.reserveIntakeSeasons.push(season);
  return incoming;
}

export function generateTransferRumors(career, { season, matchday, window, leagues, rosterByTeam, excludedPlayer = () => false }) {
  career.transferRumors ??= [];
  const key = `${season}:${window}`;
  if (career.transferRumors.some((item) => item.windowKey === key)) return [];
  const rumors = [];
  const allTeams = leagues.flatMap(({ league, teams }) => teams.map((team) => ({ ...team, league })));
  const mentioned = new Set();
  for (const { league, teams } of leagues) {
    if (!teams.length || allTeams.length < 2) continue;
    for (let index = 0; index < 2; index++) {
      const seed = `${career.name}:${season}:${window}:${league}:${index}`;
      const ordered = [...teams].sort((a, b) => hash(`${seed}:${a.code}`) - hash(`${seed}:${b.code}`));
      let source, player;
      for (const team of ordered) {
        const squad = rosterByTeam(team.code);
        const available = [...squad.starters, ...squad.bench];
        const candidates = squad.starters.filter((item, slot) => !excludedPlayer(team, slot) && !mentioned.has(item.rosterId)
          && available.length > 11 && (item.position !== 'GK' || available.filter((other) => other.position === 'GK').length > 1));
        if (candidates.length) {
          source = team;
          player = candidates[roll(`${seed}:player`, candidates.length)];
          break;
        }
      }
      if (!player) {
        console.warn(`No eligible players available for transfer rumors in ${league}`);
        break;
      }
      const destinations = allTeams.filter((team) => team.code !== source.code);
      const target = destinations[roll(`${seed}:target`, destinations.length)];
      mentioned.add(player.rosterId);
      rumors.push({ id: `rumor-${key}-${hash(league).toString(36)}-${index}`, windowKey: key, season, matchday, window, league, player: player.name, playerId: player.rosterId, position: player.position, from: source.name, to: target.name, fromCode: source.code, toCode: target.code, toLeague: target.league, confirmed: false });
    }
  }
  career.transferRumors.push(...rumors);
  return rumors;
}

export function careerSquad(career, team, baseStarters, baseBench, { protectedStarterIndex = -1, protectedNumber = null } = {}) {
  const starters = [...baseStarters];
  const bench = [...baseBench];
  const promoted = (career.reservePlayers || []).filter((player) => player.teamCode === team.code && player.status !== 'reserve').sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
  const selected = new Set();
  const replacement = (player, outgoing) => {
    const numbers = new Set([...starters, ...bench].filter((candidate) => candidate !== outgoing).map((candidate) => Number(candidate.number)));
    if (protectedNumber !== null) numbers.add(Number(protectedNumber));
    let number = Number(player.number);
    if (!Number.isInteger(number) || number < 1 || number > 99 || numbers.has(number)) {
      number = Array.from({ length: 99 }, (_, index) => index + 1).find((candidate) => !numbers.has(candidate));
    }
    if (!number) throw new Error(`No available shirt number for ${player.name}`);
    selected.add(player.id);
    return { ...player, number, isReserve: true };
  };
  for (const player of promoted.filter((candidate) => candidate.status === 'first-team')) {
    const index = starters.findIndex((candidate, slot) => slot !== protectedStarterIndex && candidate.position === player.position && !candidate.isCareer && !candidate.isReserve);
    if (index >= 0) starters[index] = replacement(player, starters[index]);
  }
  for (const player of promoted.filter((candidate) => !selected.has(candidate.id))) {
    let index = bench.findIndex((candidate) => candidate.position === player.position && !candidate.isReserve);
    if (index < 0) index = bench.findIndex((candidate) => candidate.position !== 'GK' && !candidate.isReserve);
    if (index >= 0) bench[index] = replacement(player, bench[index]);
  }
  return transferredSquad(career, team, { starters, bench }, { protectedStarterIndex, protectedNumber });
}
import { transferredSquad } from './career-transfers.js';
