// Roster indexes follow the match formation: 0 is the goalkeeper and 9 is the controlled player.
// kickoff scenarios use formation positions; others place players explicitly or via a dead ball.
export const trainingScenarios = [
  { id: 'dribbling', label: 'DRIBBLING', blurb: 'Weave through the cones, then finish past the keeper.', home: [9], away: [0], solo: true, resetAfterMs: null },
  { id: 'defending', label: 'DEFENDING', blurb: '3 attackers against you and your back line. Win the ball.', home: [0, 2, 3, 9], away: [0, 8, 9, 10], resetAfterMs: 25000,
    place: { ball: [500, 240], home: { 2: [250, 160], 3: [250, 320], 9: [340, 240] }, away: { 8: [560, 170], 9: [560, 310], 10: [510, 240] }, possession: 'away', carrier: 10 } },
  { id: 'corner', label: 'CORNER KICK', blurb: 'Whip the corner in and find a teammate in the box.', home: [0, 9, 10, 8, 7], away: [0, 1, 2, 3, 4], resetAfterMs: 9000,
    deadBall: { kind: 'CORNER', side: 'home', x: 932, y: 28 } },
  { id: 'penalty', label: 'PENALTY KICK', blurb: 'One shot against the keeper from the spot.', home: [9], away: [0], solo: true, resetAfterMs: 4500,
    deadBall: { kind: 'PENALTY', side: 'home' } },
  { id: 'throw-in', label: 'THROW-INS', blurb: 'Take the throw and keep possession.', home: [0, 9, 10, 8, 7], away: [0, 2, 3, 4, 5], resetAfterMs: 9000,
    deadBall: { kind: 'THROW-IN', side: 'home', x: 560, y: 26 } },
  { id: 'free-kick', label: 'FREE KICK', blurb: 'Beat the wall, shoot or pass.', home: [0, 9, 10, 8], away: [0, 1, 2, 3, 4, 5], resetAfterMs: 9000,
    deadBall: { kind: 'FREE KICK', side: 'home', x: 690, y: 300 } },
  { id: '11v11', label: 'NORMAL 11 v 11', blurb: 'A full-sized match with no clock.', home: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], away: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], kickoff: true, resetAfterMs: null },
  { id: '5v5', label: '5 v 5', blurb: 'Small-sided: a keeper and four outfielders each.', home: [0, 2, 4, 9, 10], away: [0, 2, 4, 9, 10], kickoff: true, resetAfterMs: null },
  { id: '7v7', label: '7 v 7', blurb: 'A keeper and six outfielders each.', home: [0, 2, 4, 6, 8, 9, 10], away: [0, 2, 4, 6, 8, 9, 10], kickoff: true, resetAfterMs: null },
  { id: '1v1', label: '1 v 1 + KEEPERS', blurb: 'One outfielder each with a keeper at both goals.', home: [0, 9], away: [0, 9], kickoff: true, resetAfterMs: null },
];

export function getTrainingScenario(id) {
  return trainingScenarios.find((scenario) => scenario.id === id) || trainingScenarios[0];
}

// Chooses a card for a foul; reckless challenges are punished harder.
export function decideFoulCard(severity, random = Math.random()) {
  const [yellowAt, redAt] = severity === 'reckless' ? [0.65, 0.98] : [0.85, 0.997];
  if (random < yellowAt) return 'none';
  return random < redAt ? 'yellow' : 'red';
}

export function isInPenaltyBox(x, y, defendsLeft, width = 960, height = 480) {
  const insideY = y >= height * 0.27 && y <= height * 0.73;
  return insideY && (defendsLeft ? x <= 140 : x >= width - 140);
}
