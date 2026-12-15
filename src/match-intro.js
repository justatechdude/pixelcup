export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

const positionGroups = [
  { label: 'GOALKEEPER', positions: ['GK'] },
  { label: 'DEFENDERS', positions: ['RB', 'LB', 'CB', 'RWB', 'LWB'] },
  { label: 'MIDFIELDERS', positions: ['DM', 'CDM', 'CM', 'AM', 'CAM', 'LM', 'RM'] },
  { label: 'ATTACKERS', positions: ['RW', 'LW', 'ST', 'CF'] },
];

export function groupStartingLineup(players) {
  const groups = positionGroups.map(({ label, positions }) => ({
    label,
    players: players.filter((player) => positions.includes(player.position)),
  }));
  if (groups.reduce((count, group) => count + group.players.length, 0) !== players.length) {
    throw new Error('Unrecognized position in starting lineup');
  }
  return groups;
}

export function renderStartingLineup(team, groups, coach) {
  return `<section class="intro-lineup" aria-label="${escapeHtml(team.name)} starting lineup">
    <div class="intro-lineup-heading"><small>STARTING XI</small><h3>${escapeHtml(team.name)}</h3></div>
    <div class="intro-lineup-groups">${groups.map((group) => `<section class="intro-position-group" hidden>
      <h4>${escapeHtml(group.label)}</h4><ol>${group.players.map((player) => `<li class="intro-player" hidden><b>${escapeHtml(player.number)}</b><span>${escapeHtml(player.name)}</span><small>${escapeHtml(player.position)}</small></li>`).join('')}</ol>
    </section>`).join('')}</div>
    <div class="intro-coach" hidden><canvas class="intro-coach-icon" width="32" height="40" aria-hidden="true"></canvas><div><small>HEAD COACH</small><strong>${escapeHtml(coach)}</strong></div></div>
  </section>`;
}
