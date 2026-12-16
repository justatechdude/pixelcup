import { EXTRA_TIME_END, REGULATION_END, shootoutWinner } from './competitions.js';
import { recordStat } from './match-stats.js';

function choosePlayer(players, random) {
  const field = players.filter((player) => !player.keeper);
  const candidates = field.length ? field : players;
  return candidates[Math.floor(random() * candidates.length)];
}

export function simulateRemainingMatch(match, random = Math.random) {
  const log = (kind, text) => match.matchLog.push({ minute: Math.min(120, Math.floor(match.time / 60)), kind, text });
  const playUntil = (end) => {
    while (match.time < end) {
      const elapsed = Math.min(60, end - match.time);
      match.time += elapsed;
      for (const side of ['home', 'away']) {
        const players = match[side];
        players.forEach((player) => { player.minutesPlayed += elapsed / 60; });
        if (random() >= .016 * elapsed / 60) continue;
        const scorer = choosePlayer(players, random);
        const others = players.filter((player) => player !== scorer && !player.keeper);
        const assister = others.length && random() < .65 ? choosePlayer(others, random) : null;
        recordStat(match.matchFacts[side], scorer, 'shots');
        recordStat(match.matchFacts[side], scorer, 'goals');
        if (assister) recordStat(match.matchFacts[side], assister, 'assists');
        match.score[side === 'home' ? 0 : 1]++;
        log('goal', `GOAL ${match.score[0]}–${match.score[1]}: ${scorer?.name || match[`${side}Team`].name}${assister ? ` (assist ${assister.name})` : ''} · ${match[`${side}Team`].name}`);
      }
    }
  };

  if (match.time < REGULATION_END) playUntil(REGULATION_END);
  if (match.knockout && (match.matchEnd > REGULATION_END || match.time > REGULATION_END || match.score[0] === match.score[1])) {
    if (match.time <= REGULATION_END) log('time', 'Full time · extra time begins');
    playUntil(EXTRA_TIME_END);
    if (match.score[0] === match.score[1]) {
      const shootout = { goals: [0, 0], taken: [0, 0], kicks: [[], []], winner: null };
      match.shootout = shootout;
      log('time', 'Penalty shootout begins');
      while (!shootout.winner) {
        const index = (shootout.taken[0] + shootout.taken[1]) % 2;
        const side = index ? 'away' : 'home';
        const players = match[side].filter((player) => !player.keeper).reverse();
        const taker = players[shootout.taken[index] % players.length] || match[side][0];
        const scored = random() < .76;
        if (scored) shootout.goals[index]++;
        shootout.taken[index]++;
        shootout.kicks[index].push(scored ? '●' : '✕');
        log('pen', `Shootout (${match[`${side}Team`].code}): ${taker?.name || match[`${side}Team`].name} ${scored ? 'scores' : 'misses'} · ${shootout.goals[0]}–${shootout.goals[1]}`);
        shootout.winner = shootoutWinner(shootout.goals, shootout.taken);
      }
    }
  }
}
