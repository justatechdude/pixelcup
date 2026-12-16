const ROLE_WEIGHTS = Object.freeze({
  attacker: { goals: 24, assists: 12, shots: 2, passes: 0.1, takeaways: 1, interceptions: 1, saves: 0 },
  midfielder: { goals: 16, assists: 16, shots: 1, passes: 0.35, takeaways: 3, interceptions: 3, saves: 0 },
  defender: { goals: 18, assists: 10, shots: 0.5, passes: 0.15, takeaways: 6, interceptions: 6, saves: 0 },
  goalkeeper: { goals: 20, assists: 10, shots: 0, passes: 0.2, takeaways: 1, interceptions: 2, saves: 7 },
});
const CLEAN_SHEET_BONUS = { attacker: 0, midfielder: 8, defender: 22, goalkeeper: 28 };
const ROLE_CAP = { attacker: 70, midfielder: 70, defender: 70, goalkeeper: 70 };

export function calculateMatchXp({ role = 'attacker', stats = {}, won = false, drew = false, goalsConceded = 0, redCard = false }) {
  const weights = ROLE_WEIGHTS[role] || ROLE_WEIGHTS.attacker;
  let performance = 0;
  for (const [key, weight] of Object.entries(weights)) performance += (stats[key] || 0) * weight;
  if (goalsConceded === 0) performance += CLEAN_SHEET_BONUS[role] ?? 0;
  if (role === 'goalkeeper') performance -= goalsConceded * 4;
  performance = Math.max(0, Math.min(ROLE_CAP[role] ?? 70, performance));
  const result = won ? 20 : drew ? 8 : 0;
  const penalty = redCard ? 15 : 0;
  return Math.max(8, Math.round(12 + result + performance - penalty));
}
