import { awardHistory, playerTotals, standings, teamTotals } from '../shared/career-records.js';
import { availableAwardCeremonies, decideSeasonAwards } from '../shared/career-awards.js';
import { escapeHtml } from './match-intro.js';
import { secondDivisionResults } from '../shared/second-division-season.js';
import { worldCupStandings } from '../shared/world-cup.js';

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

function recentForm(results, competition, name) {
  return results.filter((match) => match.competition === competition && (match.home === name || match.away === name))
    .map((match, index) => ({ match, index }))
    .sort((a, b) => (a.match.matchday ?? 0) - (b.match.matchday ?? 0) || a.index - b.index)
    .slice(-5)
    .map(({ match }) => {
      const goalsFor = match.home === name ? match.homeGoals : match.awayGoals;
      const goalsAgainst = match.home === name ? match.awayGoals : match.homeGoals;
      return goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D';
    });
}

function formIndicators(form) {
  const labels = { W: 'Win', D: 'Draw', L: 'Loss' };
  return form.length ? `<span class="records-form">${form.map((result, index) =>
    `<span class="records-form-result records-form-${result.toLowerCase()}${index === form.length - 1 ? ' records-form-latest' : ''}" aria-label="${labels[result]}${index === form.length - 1 ? ', most recent' : ''}" title="${labels[result]}">${result === 'W' ? '✓' : result === 'L' ? '×' : '−'}</span>`).join('')}</span>` : '—';
}

const referenceZones = {
  'PREMIER LEAGUE': { size: 20, champions: 4, europa: [5], conference: [], relegation: 3 },
  'SERIE A': { size: 20, champions: 4, europa: [5], conference: [6], relegation: 3 },
  'LA LIGA': { size: 20, champions: 4, europa: [5], conference: [6], relegation: 3 },
  'BUNDESLIGA': { size: 18, champions: 4, europa: [5], conference: [6], relegation: 3 },
  'LIGUE 1': { size: 18, champions: 3, europa: [5], conference: [6], relegation: 3 },
  'LIGA PORTUGAL': { size: 18, champions: 2, europa: [4], conference: [5], relegation: 3 },
  'EFL CHAMPIONSHIP': { size: 24, promoted: 3 },
  'SERIE B': { size: 20, promoted: 3 },
  'SEGUNDA DIVISIÓN': { size: 22, promoted: 3 },
  '2. BUNDESLIGA': { size: 18, promoted: 3 },
  'LIGUE 2': { size: 18, promoted: 3 },
  'LIGA PORTUGAL 2': { size: 18, promoted: 3 },
};

function referenceZone(competition, position, rowCount) {
  const zones = referenceZones[competition];
  if (!zones || rowCount !== zones.size) return '';
  if (zones.promoted && position <= zones.promoted) return 'promoted';
  if (position <= zones.champions) return 'champions';
  if (zones.europa?.includes(position)) return 'europa';
  if (zones.conference?.includes(position)) return 'conference';
  if (position > zones.size - zones.relegation) return 'relegation';
  return '';
}

function standingsTable(competition, rows, results, transitions = []) {
  const zoneData = referenceZones[competition];
  const hasZones = zoneData?.size === rows.length;
  const hasEuropeanZones = hasZones && Number.isInteger(zoneData.champions);
  const hasPromotionZones = hasZones && Number.isInteger(zoneData.promoted);
  const movement = transitions.find((entry) => entry.league === competition || entry.division === competition);
  const labels = { champions: 'Champions League reference place', europa: 'Europa League reference place', conference: 'Conference League reference place', relegation: 'Relegation reference place', promoted: 'Promotion place' };
  return `<h4>${escapeHtml(competition)}</h4><div class="records-table-wrap"><table class="records-standings"><thead><tr><th scope="col">CLUB</th><th scope="col">MP</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">GD</th><th scope="col">PTS</th><th scope="col">LAST 5</th></tr></thead><tbody>${rows.map((row, index) => {
    const zone = referenceZone(competition, index + 1, rows.length);
    const movementZone = movement?.promoted.includes(row.name) ? 'promoted' : movement?.relegated.includes(row.name) ? 'relegated' : '';
    const classes = [zone && `records-zone-${zone}`, movementZone && `records-zone-${movementZone}`].filter(Boolean).join(' ');
    return `<tr${classes ? ` class="${classes}"` : ''}><th scope="row"><span class="records-position" aria-label="Position ${index + 1}${zone ? `, ${labels[zone]}` : ''}">${index + 1}</span> ${escapeHtml(row.name)}</th><td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td><td>${row.goalsFor - row.goalsAgainst}</td><td><b>${row.points}</b></td><td>${formIndicators(recentForm(results, competition, row.name))}</td></tr>`;
  }).join('')}</tbody></table></div>${hasEuropeanZones ? '<div class="records-zone-legend"><b>EUROPEAN PLACES</b><span><i class="records-zone-key records-zone-champions"></i> Champions League</span><span><i class="records-zone-key records-zone-europa"></i> Europa League</span><span><i class="records-zone-key records-zone-conference"></i> Conference League</span><span><i class="records-zone-key records-zone-relegation"></i> Relegation</span><p>European places follow the final league table. Promotions and relegations show completed saved season outcomes.</p></div>' : ''}${hasPromotionZones ? '<div class="records-zone-legend"><b>PROMOTION PLACES</b><span><i class="records-zone-key records-zone-promoted"></i> Promotion</span><p>The top three eligible clubs are promoted at season end.</p></div>' : ''}${movement ? `<div class="records-zone-legend"><b>SEASON MOVEMENT</b><span><i class="records-zone-key records-zone-promoted"></i> Promoted</span><span><i class="records-zone-key records-zone-relegated"></i> Relegated</span><p>${escapeHtml(movement.league)} ↔ ${escapeHtml(movement.division)} · ${movement.spots} teams move each way.</p></div>` : ''}`;
}

export function renderCareerRecords(career, selectedSeason, rivals = [], clubs = [], worldCupContext = null) {
  const records = career.records;
  const seasons = [...new Set([career.season, ...records.map((record) => record.season)])].sort((a, b) => b - a);
  const season = seasons.includes(selectedSeason) ? selectedSeason : career.season;
  const current = records.filter((record) => record.season === season);
  const simulated = [...(career.simulatedFixtures || []).filter((match) => match.season === season), ...secondDivisionResults(career, season)];
  const results = [...current.map((match) => ({ ...match, played: true })), ...simulated];
  const matchdays = [...new Set(results.map((match) => match.matchday).filter(Number.isInteger))].sort((a, b) => b - a);
  const tables = standings([...current, ...simulated], clubs);
  const transitions = career.leagueTransitions?.[season] || [];
  const cup = worldCupContext?.tournaments?.[String(season)];
  const cupGroups = cup ? worldCupStandings({ worldCups: { [String(season)]: cup } }, season, worldCupContext.teams) : [];
  const cupThirds = cupGroups.map((group) => group.rows[2]).sort((a,b)=>b.points-a.points||b.gd-a.gd||b.gf-a.gf||a.code.localeCompare(b.code));
  const cupComplete = cupGroups.length > 0 && cupGroups.every((group)=>group.rows.every((row)=>row.played===3));
  const cupQualified = new Set(cupGroups.flatMap((group)=>group.rows.every((row)=>row.played===3)?group.rows.slice(0,2).map((row)=>row.code):[]).concat(cupComplete?cupThirds.slice(0,8).map((row)=>row.code):[]));
  const cupTable = cupGroups.length ? `<article class="records-card records-wide records-world-cup"><h3>WORLD CUP · GROUP STANDINGS</h3><p class="records-note">Top two from each group and the eight best third-place teams advance to the Round of 32.</p><div class="world-cup-groups">${cupGroups.map((group,groupIndex)=>`<section class="world-cup-group"><h4>GROUP ${group.group}</h4><div class="records-table-wrap"><table class="records-standings world-cup-standings"><thead><tr><th scope="col">TEAM</th><th scope="col">MP</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">GD</th><th scope="col">PTS</th><th scope="col">LAST 5</th></tr></thead><tbody>${group.rows.map((row,index)=>{const team=worldCupContext.teams.find((item)=>item.code===row.code);const form=Object.entries(cup.results).filter(([id,result])=>id.startsWith(`G${String.fromCharCode(65+groupIndex)}-`)&&(result.home===row.code||result.away===row.code)).sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true})).map(([,result])=>result.home===row.code?(result.homeGoals>result.awayGoals?'W':result.homeGoals<result.awayGoals?'L':'D'):(result.awayGoals>result.homeGoals?'W':result.awayGoals<result.homeGoals?'L':'D'));return `<tr class="${cupQualified.has(row.code)?'records-zone-champions':''}"><th scope="row"><span class="records-position">${index+1}</span><i class="records-team-flag">${team?.flag||'🏳️'}</i> ${escapeHtml(team?.name||row.code)}</th><td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.gf}</td><td>${row.ga}</td><td>${row.gd}</td><td><b>${row.points}</b></td><td>${formIndicators(form)}</td></tr>`}).join('')}</tbody></table></div></section>`).join('')}</div><div class="records-zone-legend"><b>QUALIFICATION</b><span><i class="records-zone-key records-zone-champions"></i> Knockout stage</span><p>Top two from every group and the eight best third-place teams advance.</p></div></article>` : '';
  const teams = teamTotals(current);
  const awards = awardHistory(records, career.season);
  const majorAwards = [...(career.awards || [])].reverse();
  const pending = availableAwardCeremonies(career).length;
  const race = season === career.season && current.length && rivals.length
    ? decideSeasonAwards({ season, records: current, rivals, playerName: career.name, playerTeam: career.club, playerRole: career.role })
      .filter((award) => ['ballon-dor', 'golden-boot', 'yashin', 'kopa', 'puskas'].includes(award.id))
    : [];
  return `<details class="career-records" aria-label="Career records">
    <summary><span><span class="eyebrow">YOUR CAREER IN NUMBERS</span><strong>RECORD BOOK.</strong></span><span>STANDINGS · STATS · AWARDS</span></summary>
    <div class="builder-heading">
      <label class="records-season">SEASON <select data-records-season>${seasons.map((item) => `<option value="${item}" ${item === season ? 'selected' : ''}>${item}</option>`).join('')}</select></label>
    </div>
    <p class="records-note">Player and team stats cover your recorded career matches. Standings include saved simulated results; unrecorded past matches cannot be reconstructed.</p>
    <div class="records-grid">
      ${playerCard(`SEASON ${season} · PLAYER STATS`, current)}
      ${playerCard('CAREER · PLAYER STATS', records)}
      <article class="records-card records-wide"><h3>STANDINGS · SEASON ${season}</h3><p class="records-note">League and qualifier results include your matches and saved simulations. Qualifier teams may have a bye.</p>
        ${tables.length ? tables.map(({ competition, rows }) => standingsTable(competition, rows, results, transitions)).join('') + '<div class="records-form-legend"><b>LAST 5 MATCHES</b><span><i class="records-form-result records-form-w" aria-hidden="true">✓</i> Win</span><span><i class="records-form-result records-form-d" aria-hidden="true">−</i> Draw</span><span><i class="records-form-result records-form-l" aria-hidden="true">×</i> Loss</span></div>' : '<p class="records-empty">No recorded league or qualifier matches this season.</p>'}
      </article>
      ${cupTable}
      <article class="records-card records-wide"><h3>MATCHDAY CALENDAR · SEASON ${season}</h3><p class="records-note">Results are saved when a matchday is completed. SIM marks other fixtures; BACKFILLED marks simulations generated for previously recorded matchdays.</p>
        ${matchdays.length ? matchdays.map((day, index) => {
          const matches = results.filter((match) => match.matchday === day);
          return `<details class="records-matchday" ${index === 0 ? 'open' : ''}><summary>MATCHDAY ${day} · ${matches.length} RESULTS</summary><div class="records-table-wrap"><table aria-label="Matchday ${day} results"><thead><tr><th scope="col">COMPETITION</th><th scope="col">HOME</th><th scope="col">SCORE</th><th scope="col">AWAY</th><th scope="col">RESULT</th></tr></thead><tbody>${matches.map((match) => {
            const reversed = match.fixtureHome === match.away;
            const home = reversed ? match.away : match.home, away = reversed ? match.home : match.away;
            const homeGoals = reversed ? match.awayGoals : match.homeGoals, awayGoals = reversed ? match.homeGoals : match.awayGoals;
            return `<tr><th scope="row">${escapeHtml(match.competition)}</th><td>${escapeHtml(home)}</td><td>${escapeHtml(homeGoals)} – ${escapeHtml(awayGoals)}${match.shootout ? ` (${escapeHtml(match.shootout === 'home' ? match.home : match.away)} won pens)` : ''}</td><td>${escapeHtml(away)}</td><td>${match.played ? 'YOUR MATCH' : match.backfilled ? 'SIM · BACKFILLED' : 'SIM'}</td></tr>`;
          }).join('')}</tbody></table></div></details>`;
        }).join('') : '<p class="records-empty">No matchday results this season.</p>'}
      </article>
      <article class="records-card records-wide"><h3>TEAM STATS · SEASON ${season}</h3><p class="records-note">All recorded competitions, for teams you played with or managed. Knockout shootout results count as wins or losses.</p>
        ${teams.length ? `<div class="records-table-wrap"><table><thead><tr><th scope="col">TEAM</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">SHOTS</th><th scope="col">PASSES</th><th scope="col">SAVES</th></tr></thead><tbody>${teams.map((team) => `<tr><th scope="row">${escapeHtml(team.name)}</th><td>${team.played}</td><td>${team.wins}</td><td>${team.draws}</td><td>${team.losses}</td><td>${team.goalsFor}</td><td>${team.goalsAgainst}</td><td>${team.shots}</td><td>${team.passes}</td><td>${team.saves}</td></tr>`).join('')}</tbody></table></div>` : '<p class="records-empty">No recorded matches this season.</p>'}
      </article>
      <article class="records-card records-wide"><h3>MAJOR AWARDS & TROPHIES</h3><p class="records-note">In-game awards compare recorded performances with simulated AI rivals. New league titles use the results in the calendar and standings; older titles remain unchanged. Age starts at 18 in season 1; Puskás uses the longest recorded goal distance. Domestic and European cups and the season playoff are single-match finals.</p>
        ${pending ? `<button type="button" class="save-btn" data-award-ceremony>WATCH ${pending === 1 ? 'CEREMONY' : `${pending} CEREMONIES`} ▶</button>` : ''}
        ${race.length ? `<h4>SEASON ${season} · PROVISIONAL AWARD RACES</h4><ul class="records-awards">${race.map((award) => `<li><div><b>${escapeHtml(award.name)}</b><small>${award.finalists.map((entry) => `${entry.isPlayer ? '★ ' : ''}${escapeHtml(entry.name)} (${escapeHtml(entry.team)}) ${escapeHtml(entry.score)}`).join(' · ')} ${escapeHtml(award.unit)}</small></div></li>`).join('')}</ul><h4>AWARD HISTORY</h4>` : ''}
        ${majorAwards.length ? `<ul class="records-awards">${majorAwards.map((award) => `<li><div><b>${award.winner.isPlayer ? '★ ' : ''}${escapeHtml(award.name)}</b><span> · SEASON ${escapeHtml(award.season)} · ${escapeHtml(award.winner.name)}${award.kind === 'individual' ? ` (${escapeHtml(award.winner.team)}) · ${escapeHtml(award.winner.score)} ${escapeHtml(award.unit)}` : ' · TEAM TROPHY'}</span>${award.finalists?.length > 1 ? `<small>${award.kind === 'team' ? 'TOP THREE' : 'SHORTLIST'}: ${award.finalists.map((entry) => `${escapeHtml(entry.name)}${award.kind === 'individual' ? ` (${escapeHtml(entry.team)})` : ''} ${escapeHtml(entry.score)}`).join(' · ')}</small>` : ''}</div></li>`).join('')}</ul>` : '<p class="records-empty">No major awards decided yet.</p>'}
      </article>
      <article class="records-card records-wide"><h3>SEASON ACHIEVEMENTS</h3><p class="records-note">Season achievements are awarded at season end: 5 player goals, 3 assists, or a 7.5 average rating across at least 3 appearances.</p>
        ${awards.length ? `<ul class="records-awards">${awards.map((award) => `<li><b>★ ${award.name}</b><span>SEASON ${award.season} · ${award.detail}</span></li>`).join('')}</ul>` : '<p class="records-empty">No season awards earned yet.</p>'}
      </article>
    </div>
  </details>`;
}
