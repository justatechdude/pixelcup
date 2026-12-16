import { awardHistory, playerTotals, standings, teamTotals } from '../shared/career-records.js';
import { escapeHtml } from './match-intro.js';

function playerCard(title, records) {
  const stats = playerTotals(records);
  const values = [
    ['APPS', stats.appearances], ['GOALS', stats.goals], ['ASSISTS', stats.assists],
    ['SHOTS', stats.shots], ['PASSES', stats.passes], ['SAVES', stats.saves],
    ['INTERCEPTIONS', stats.interceptions], ['TAKEAWAYS', stats.takeaways],
    ['AVG RATING', stats.rating == null ? '—' : stats.rating.toFixed(1)],
  ];
  return `<article class="records-card"><h3>${title}</h3><div class="records-values">${values.map(([label, value]) => `<div><b>${value}</b><span>${label}</span></div>`).join('')}</div></article>`;
}

export function renderCareerRecords(career, selectedSeason) {
  const records = career.records;
  const seasons = [...new Set([career.season, ...records.map((record) => record.season)])].sort((a, b) => b - a);
  const season = seasons.includes(selectedSeason) ? selectedSeason : career.season;
  const current = records.filter((record) => record.season === season);
  const tables = standings(current);
  const teams = teamTotals(current);
  const awards = awardHistory(records, career.season);
  return `<details class="career-records" aria-label="Career records">
    <summary><span><span class="eyebrow">YOUR CAREER IN NUMBERS</span><strong>RECORD BOOK.</strong></span><span>STANDINGS · STATS · AWARDS</span></summary>
    <div class="builder-heading">
      <label class="records-season">SEASON <select data-records-season>${seasons.map((item) => `<option value="${item}" ${item === season ? 'selected' : ''}>${item}</option>`).join('')}</select></label>
    </div>
    <p class="records-note">Recorded career matches only. Earlier matches from existing saves cannot be reconstructed. Tables exclude unplayed fixtures; shootouts do not change league scores.</p>
    <div class="records-grid">
      ${playerCard(`SEASON ${season} · PLAYER STATS`, current)}
      ${playerCard('CAREER · PLAYER STATS', records)}
      <article class="records-card records-wide"><h3>STANDINGS · SEASON ${season}</h3><p class="records-note">Only recorded league and qualifier matches are included; teams may have played different numbers of matches.</p>
        ${tables.length ? tables.map(({ competition, rows }) => `<h4>${escapeHtml(competition)}</h4><div class="records-table-wrap"><table><thead><tr><th scope="col">TEAM</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">GD</th><th scope="col">PTS</th></tr></thead><tbody>${rows.map((row) => `<tr><th scope="row">${escapeHtml(row.name)}</th><td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td><td>${row.goalsFor - row.goalsAgainst}</td><td>${row.points}</td></tr>`).join('')}</tbody></table></div>`).join('') : '<p class="records-empty">No recorded league or qualifier matches this season.</p>'}
      </article>
      <article class="records-card records-wide"><h3>TEAM STATS · SEASON ${season}</h3><p class="records-note">All recorded competitions, for teams you played with or managed. Knockout shootout results count as wins or losses.</p>
        ${teams.length ? `<div class="records-table-wrap"><table><thead><tr><th scope="col">TEAM</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">SHOTS</th><th scope="col">PASSES</th><th scope="col">SAVES</th></tr></thead><tbody>${teams.map((team) => `<tr><th scope="row">${escapeHtml(team.name)}</th><td>${team.played}</td><td>${team.wins}</td><td>${team.draws}</td><td>${team.losses}</td><td>${team.goalsFor}</td><td>${team.goalsAgainst}</td><td>${team.shots}</td><td>${team.passes}</td><td>${team.saves}</td></tr>`).join('')}</tbody></table></div>` : '<p class="records-empty">No recorded matches this season.</p>'}
      </article>
      <article class="records-card records-wide"><h3>AWARD HISTORY</h3><p class="records-note">Season achievements are awarded at season end: 5 player goals, 3 assists, or a 7.5 average rating across at least 3 appearances.</p>
        ${awards.length ? `<ul class="records-awards">${awards.map((award) => `<li><b>★ ${award.name}</b><span>SEASON ${award.season} · ${award.detail}</span></li>`).join('')}</ul>` : '<p class="records-empty">No season awards earned yet.</p>'}
      </article>
    </div>
  </details>`;
}
