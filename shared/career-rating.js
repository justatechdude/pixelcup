// Stat order matches careerBuilds[role].stats. Offsets calibrate rookies to roughly 75-80 overall.
const WEIGHTS = {
  attacker: [0.18, 0.32, 0.18, 0.22, 0.1],
  midfielder: [0.15, 0.25, 0.25, 0.2, 0.15],
  defender: [0.2, 0.3, 0.15, 0.15, 0.2],
  goalkeeper: [0.3, 0.25, 0.1, 0.2, 0.15],
};
const OFFSETS = { attacker: -4, midfielder: -7, defender: -7, goalkeeper: -12 };

export function overallRating(role, values) {
  const weights = WEIGHTS[role] || WEIGHTS.attacker;
  const weighted = weights.reduce((sum, weight, index) => sum + weight * (values[index] ?? 0), 0);
  return Math.max(1, Math.min(99, Math.round(weighted + (OFFSETS[role] ?? 0))));
}
