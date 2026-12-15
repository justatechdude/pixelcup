import './style.css';
import { difficultyProfiles } from '../shared/difficulty.js';
import { chooseKeeperReceiver } from '../shared/keeper-pass.js';
import { calculatePerformanceRating, createStatLine, recordStat, resolveGoalAssist, resolveGoalScorer } from '../shared/match-stats.js';
import { applyPlayerSubstitution } from '../shared/match-substitutions.js';
import { getSetPieceTarget } from '../shared/set-pieces.js';
import { playerBenches, playerRosters } from './player-rosters.js';
import { digitalNumber } from './substitution-board.js';
import { careerHairStyles, drawPlayerSprite, selectGoalkeeperKits } from './player-sprite.js';
import { additionalClubs } from './european-clubs.js';
import { additionalInternationalTeams } from './international-teams.js';
import { escapeHtml, groupStartingLineup, renderStartingLineup } from './match-intro.js';
import { teamCoaches } from './team-coaches.js';
import { stadiumConditions, drawStadiumPitch, drawStadiumWeather } from './stadium-conditions.js';

const GOAL_TOP = 480 * .39;
const GOAL_BOTTOM = 480 * .61;

const teams = {
  international: [
    { name: 'USA', code: 'USA', color: '#e84b54', accent: '#f5f1e5', flag: '🇺🇸', stars: 4 },
    { name: 'Brazil', code: 'BRA', color: '#f3ce4d', accent: '#278552', flag: '🇧🇷', stars: 5 },
    { name: 'Japan', code: 'JPN', color: '#ef5260', accent: '#f4f0e7', flag: '🇯🇵', stars: 4 },
    { name: 'France', code: 'FRA', color: '#4167bd', accent: '#f3f0e5', flag: '🇫🇷', stars: 5 },
    { name: 'England', code: 'ENG', color: '#f0eee3', accent: '#d8484c', flag: '🏴', stars: 4 },
    { name: 'Mexico', code: 'MEX', color: '#2d9162', accent: '#f2f0df', flag: '🇲🇽', stars: 4 },
    { name: 'Nigeria', code: 'NGA', color: '#36a879', accent: '#f2f0e5', flag: '🇳🇬', stars: 3 },
    { name: 'Spain', code: 'ESP', color: '#dc5550', accent: '#e9c951', flag: '🇪🇸', stars: 5 },
    ...additionalInternationalTeams.international,
  ],
  women: [
    { name: 'USA W', code: 'USW', color: '#e84b54', accent: '#f5f1e5', flag: '🇺🇸', stars: 5 },
    { name: 'Brazil W', code: 'BRW', color: '#f3ce4d', accent: '#278552', flag: '🇧🇷', stars: 4 },
    { name: 'Japan W', code: 'JPW', color: '#ef5260', accent: '#f4f0e7', flag: '🇯🇵', stars: 4 },
    { name: 'France W', code: 'FRW', color: '#4167bd', accent: '#f3f0e5', flag: '🇫🇷', stars: 4 },
    { name: 'England W', code: 'ENW', color: '#f0eee3', accent: '#d8484c', flag: '🏴', stars: 5 },
    { name: 'Spain W', code: 'ESW', color: '#dc5550', accent: '#e9c951', flag: '🇪🇸', stars: 5 },
    { name: 'Canada W', code: 'CAW', color: '#df4d54', accent: '#f2f0e5', flag: '🇨🇦', stars: 4 },
    { name: 'Germany W', code: 'DEW', color: '#33383d', accent: '#ddc84d', flag: '🇩🇪', stars: 4 },
    ...additionalInternationalTeams.women,
  ],
  clubs: [
    { name: 'Manchester City', code: 'MCI', color: '#6cabdd', accent: '#f4f5f2', flag: '🇬🇧', stars: 5 },
    { name: 'Real Madrid', code: 'RMA', color: '#f4f1e8', accent: '#d6b844', flag: '🇪🇸', stars: 5 },
    { name: 'Barcelona', code: 'BAR', color: '#b7354c', accent: '#294886', flag: '🇪🇸', stars: 5 },
    { name: 'Paris Saint-Germain', code: 'PSG', color: '#203d82', accent: '#df3649', flag: '🇫🇷', stars: 5 },
    { name: 'Arsenal', code: 'ARS', color: '#e53542', accent: '#f4f1e8', flag: '🇬🇧', stars: 5 },
    { name: 'Bayern Munich', code: 'BAY', color: '#d92f43', accent: '#f4f1e8', flag: '🇩🇪', stars: 5 },
    ...additionalClubs,
  ],
};

const careerBuilds = {
  attacker: {
    label: 'ATTACKER', positions: ['LW', 'ST', 'CF', 'RW'],
    stats: ['PACE', 'FINISHING', 'PASSING', 'CONTROL', 'DEFENDING'],
    profiles: [
      { id: 'finisher', name: 'Clinical Finisher', tagline: 'Composed in the box. Built to finish.', values: [82, 95, 72, 88, 34], highlights: ['FIN 95', 'CTL 88', 'PAC 82'] },
      { id: 'creator', name: 'Chance Creator', tagline: 'Finds the clever pass and makes space.', values: [84, 82, 93, 91, 38], highlights: ['PAS 93', 'CTL 91', 'PAC 84'] },
      { id: 'runner', name: 'Direct Runner', tagline: 'Explosive pace with a fearless first touch.', values: [96, 84, 78, 89, 33], highlights: ['PAC 96', 'CTL 89', 'FIN 84'] },
    ],
  },
  midfielder: {
    label: 'MIDFIELDER', positions: ['LM', 'CM', 'CAM', 'CDM', 'RM'],
    stats: ['PACE', 'PASSING', 'VISION', 'STAMINA', 'DEFENDING'],
    profiles: [
      { id: 'creator', name: 'Field Conductor', tagline: 'Sets the tempo and unlocks tight defenses.', values: [78, 94, 95, 82, 62], highlights: ['VIS 95', 'PAS 94', 'PAC 78'] },
      { id: 'engine', name: 'Box-to-Box Engine', tagline: 'Covers every blade of grass, all match long.', values: [88, 82, 80, 96, 81], highlights: ['STA 96', 'PAC 88', 'DEF 81'] },
      { id: 'anchor', name: 'Ball-Winning Anchor', tagline: 'Reads danger early and starts the next move.', values: [70, 86, 84, 89, 94], highlights: ['DEF 94', 'STA 89', 'PAS 86'] },
    ],
  },
  defender: {
    label: 'DEFENDER', positions: ['LWB', 'LB', 'CB', 'RB', 'RWB'],
    stats: ['PACE', 'TACKLING', 'PASSING', 'AERIAL', 'POSITIONING'],
    profiles: [
      { id: 'stopper', name: 'Lockdown Stopper', tagline: 'Wins duels and protects the penalty area.', values: [76, 94, 68, 92, 95], highlights: ['POS 95', 'TCK 94', 'AIR 92'] },
      { id: 'ballplayer', name: 'Ball-Playing Defender', tagline: 'Calm under pressure and sharp on the ball.', values: [75, 84, 93, 83, 89], highlights: ['PAS 93', 'POS 89', 'TCK 84'] },
      { id: 'wingback', name: 'Attacking Wingback', tagline: 'A relentless wide runner on both sides of play.', values: [94, 82, 84, 77, 82], highlights: ['PAC 94', 'PAS 84', 'TCK 82'] },
    ],
  },
  goalkeeper: {
    label: 'GOALKEEPER', positions: ['GK'],
    stats: ['REFLEXES', 'HANDLING', 'KICKING', 'POSITIONING', '1 v 1'],
    profiles: [
      { id: 'reflex', name: 'Shot Stopper', tagline: 'Lightning reactions in the six-yard box.', values: [96, 91, 72, 89, 94], highlights: ['REF 96', '1v1 94', 'HAN 91'] },
      { id: 'sweeper', name: 'Sweeper Keeper', tagline: 'Reads through balls and starts high upfield.', values: [87, 83, 86, 89, 87], highlights: ['REF 87', 'KIC 86', 'POS 89'] },
      { id: 'distributor', name: 'Passing Keeper', tagline: 'Turns a save into a quick, accurate attack.', values: [84, 88, 96, 90, 86], highlights: ['KIC 96', 'POS 90', 'HAN 88'] },
    ],
  },
};

// Each position has its own three career archetypes, while sharing a tuned
// attribute template with its broader position group.
const positionStyles = {
  LW: ['Inside Forward','Touchline Creator','Explosive Winger'], ST: ['Poacher','Complete Striker','Pressing Forward'], CF: ['False Nine','Link-Up Forward','Second Striker'], RW: ['Inverted Winger','Wide Playmaker','Counter Runner'],
  LM: ['Wide Creator','Two-Way Winger','Touchline Runner'], CM: ['Tempo Setter','Box-to-Box Engine','Deep Distributor'], CAM: ['Final-Ball Artist','Shadow Striker','Roaming Playmaker'], CDM: ['Holding Screen','Ball-Winning Anchor','Deep-Lying Playmaker'], RM: ['Wide Creator','Two-Way Winger','Touchline Runner'],
  LWB: ['Overlapping Engine','Wide Lockdown','Crossing Specialist'], LB: ['Defensive Fullback','Inverted Fullback','Overlap Runner'], CB: ['Aerial Enforcer','Ball-Playing Stopper','Cover Defender'], RB: ['Defensive Fullback','Inverted Fullback','Overlap Runner'], RWB: ['Overlapping Engine','Wide Lockdown','Crossing Specialist'],
  GK: ['Reflex Guardian','Sweeper Keeper','Commanding Distributor'],
};
const positionBoosts = {
  LW: [[6,2,0,2,-2],[1,-1,7,4,-2],[10,1,0,4,-3]], ST: [[-2,9,-2,2,0],[0,4,3,3,0],[-1,3,1,0,4]], CF: [[0,0,7,5,-1],[-1,2,5,3,0],[1,5,1,3,-1]], RW: [[5,2,2,3,-2],[0,-1,8,4,-2],[9,1,0,2,-3]],
  LM: [[3,0,6,2,0],[3,0,1,5,3],[7,0,0,2,0]], CM: [[-1,0,6,1,0],[2,0,1,7,2],[-3,1,8,2,0]], CAM: [[0,1,7,3,-2],[1,5,1,1,-2],[-1,0,8,3,-1]], CDM: [[-2,0,2,2,5],[-1,0,1,3,8],[-2,0,8,2,2]], RM: [[3,0,6,2,0],[3,0,1,5,3],[7,0,0,2,0]],
  LWB: [[6,-1,1,0,1],[1,0,0,2,7],[4,0,3,-1,0]], LB: [[-2,1,2,1,5],[0,0,7,0,1],[6,0,0,0,1]], CB: [[-2,2,0,5,1],[-1,0,7,1,0],[1,-1,0,1,7]], RB: [[-2,1,2,1,5],[0,0,7,0,1],[6,0,0,0,1]], RWB: [[6,-1,1,0,1],[1,0,0,2,7],[4,0,3,-1,0]],
  GK: [[3,3,-2,2,4],[0,-1,2,4,0],[-1,2,8,2,0]],
};
function profilesForCareerPosition(position=state.career.position) {
  const role=Object.values(careerBuilds).find((build)=>build.positions.includes(position));
  if(!role)return [];
  return role.profiles.map((profile,index)=>({
    ...profile,id:`${position.toLowerCase()}-${index}`,
    name:positionStyles[position][index],
    tagline:`${position} specialist · ${profile.tagline}`,
    values:profile.values.map((value,statIndex)=>Math.max(25,Math.min(99,value+(positionBoosts[position]?.[index]?.[statIndex]||0)))),
  }));
}

const formations = [
  [0.5,0.94],[0.35,0.17],[0.35,0.39],[0.35,0.61],[0.35,0.83],[0.12,0.56],[0.34,0.58],[0.5,0.62],[0.66,0.58],[0.88,0.56],[0.5,0.34],
];
const defaultCareerAppearance = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' };
const defaultCareer = {
  name: 'Rookie', number: 10, appearance: defaultCareerAppearance, club: 'Manchester City', level: 1, xp: 20, goals: 0, role: 'attacker',
  position: 'ST', style: 'st-0', season: 1, matchday: 1, appearances: 0,
  international: false, internationalCaps: 0, storyBeat: 0,
  careerStats: { keyPasses: 0, clearances: 0, saves: 0 },
};
function normalizeCareerName(value) {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, 18) : '';
}
function loadCareer() {
  try {
    const raw = localStorage.getItem('ppc-career');
    const saved = raw ? JSON.parse(raw) : {};
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new TypeError('Invalid career save');
    const savedClub = typeof saved.club === 'string' && saved.club.trim() ? saved.club : defaultCareer.club;
    const club = savedClub === 'Harbor City' ? defaultCareer.club : savedClub === 'Club Brugge' ? 'Juventus' : savedClub;
    if (!teams.clubs.some((team) => team.name === club)) {
      console.warn(`Unknown saved career club "${club}"; using ${defaultCareer.club}.`);
    }
    const savedAppearance = saved.appearance && typeof saved.appearance === 'object' && !Array.isArray(saved.appearance)
      ? saved.appearance
      : {};
    const validColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
    return {
      ...defaultCareer,
      ...saved,
      name: normalizeCareerName(saved.name) || defaultCareer.name,
      number: Number.isInteger(saved.number) && saved.number >= 1 && saved.number <= 99 ? saved.number : defaultCareer.number,
      appearance: {
        skinTone: validColor(savedAppearance.skinTone) ? savedAppearance.skinTone : defaultCareerAppearance.skinTone,
        hairColor: validColor(savedAppearance.hairColor) ? savedAppearance.hairColor : defaultCareerAppearance.hairColor,
        hairStyle: careerHairStyles.includes(savedAppearance.hairStyle) ? savedAppearance.hairStyle : defaultCareerAppearance.hairStyle,
      },
      club: teams.clubs.some((team) => team.name === club) ? club : defaultCareer.club,
      careerStats: { ...defaultCareer.careerStats, ...saved.careerStats },
    };
  } catch (error) {
    console.warn('Career save could not be loaded; starting a new career.', error);
    return { ...defaultCareer, careerStats: { ...defaultCareer.careerStats } };
  }
}
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('ppc-settings') || '{}');
    return {
      difficulty: ['rookie', 'pro', 'legend'].includes(saved.difficulty) ? saved.difficulty : 'pro',
      sound: typeof saved.sound === 'boolean' ? saved.sound : true,
      stadium: Object.hasOwn(stadiumConditions, saved.stadium) ? saved.stadium : 'sunny',
    };
  } catch (error) {
    console.warn('Game settings could not be loaded; using defaults.', error);
    return { difficulty: 'pro', sound: true, stadium: 'sunny' };
  }
}
const savedSettings = loadSettings();
const state = {
  screen: 'home', mode: 'exhibition', category: 'international', homeTeam: teams.international[0], awayTeam: teams.international[1],
  exhibitionMode: 'player',
  practiceCategory: 'international', practiceTeam: 'USA', practicePlayer: 0,
  difficulty: savedSettings.difficulty, sound: savedSettings.sound, stadium: savedSettings.stadium, player: { x: 215, y: 270, vx: 0, vy: 0 }, ball: { x: 235, y: 273, vx: 0, vy: 0 },
  aim: { x: 810, y: 240 }, charge: 0, chargingAction: null, chargeStarted: 0, facing: { x: 1, y: 0 },
  home: [], away: [], bench: { home: [], away: [] }, matchFacts: { home: createStatLine(), away: createStatLine() },
  substitutionsUsed: { home: 0, away: 0 }, pendingSubs: { home: null, away: null },
  pauseTab: 'team', pauseSide: 'home', subSelection: { outIndex: null, benchIndex: null },
  possessionSide: null, possessionPlayer: null, lastShotBy: null, lastPassBy: null, lastAssistBy: null,
  score: [0, 0], time: 0, running: false, last: 0, input: {}, lastPass: 0, attackRight: true, halftimeReached: false, lastTouch: 'away',
  career: loadCareer(),
  toast: '', toastTimer: 0, lastShot: 0, practiceHits: 0, practiceGoals: 0, gameFrames: [null, null],
  agentPlan: null, agentPending: false, agentRequestedAt: 0, agentLastError: '', agentActionId: 0, keeperPossession: null, aiPressPausedUntil: 0,
  homeAgentPlan: null, homeAgentPending: false, homeAgentRequestedAt: 0, homeAgentLastError: '', homeAgentActionId: 0,
};

function isCpuVsCpu() {
  return state.mode === 'exhibition' && state.exhibitionMode === 'cpu-vs-cpu';
}

function recordMatchStat(side, player, stat) {
  recordStat(state.matchFacts[side], player, stat);
}

function registerPossession(side, player, ballSpeed) {
  if (state.possessionSide && state.possessionSide !== side) {
    recordMatchStat(side, player, ballSpeed > 2.5 ? 'interceptions' : 'takeaways');
    state.lastShotBy = null;
    state.lastPassBy = null;
    state.lastAssistBy = null;
  }
  if (state.lastPassBy && state.lastPassBy !== player) {
    state.lastAssistBy = state.lastPassBy;
    state.lastPassBy = null;
  }
  state.possessionSide = side;
  state.possessionPlayer = player;
}

function renderPauseHub(tab = state.pauseTab) {
  state.pauseTab = tab;
  const overlay = document.querySelector('#game-overlay');
  const card = overlay?.querySelector('.overlay-card');
  if (!overlay || !card) return;

  card.hidden = true;
  let hub = overlay.querySelector('.pause-hub');
  if (!hub) {
    hub = document.createElement('section');
    hub.className = 'pause-hub';
    hub.setAttribute('aria-label', 'Paused match options');
    overlay.append(hub);
  }

  const side = state.pauseSide;
  const team = state[side];
  const bench = state.bench[side];
  const availableBenchCount = bench.filter((player) => !player.subbedOut).length;
  const sideLabel = side === 'home' ? state.homeTeam.name : state.awayTeam.name;
  const sideCode = side === 'home' ? state.homeTeam.code : state.awayTeam.code;
  const selectedOut = state.subSelection.outIndex;
  const selectedBench = state.subSelection.benchIndex;
  const pendingSub = state.pendingSubs[side];
  const canSubstitute = selectedOut !== null
    && selectedBench !== null
    && !pendingSub
    && state.substitutionsUsed[side] < 5;

  let panel;
  if (tab === 'team') {
    panel = `<div class="pause-team-toolbar">
      <div class="pause-side-switch" role="group" aria-label="Team to manage">
        <button type="button" data-pause-side="home" aria-pressed="${side === 'home'}" class="${side === 'home' ? 'selected' : ''}">HOME · ${escapeHtml(state.homeTeam.code)}</button>
        <button type="button" data-pause-side="away" aria-pressed="${side === 'away'}" class="${side === 'away' ? 'selected' : ''}">AWAY · ${escapeHtml(state.awayTeam.code)}</button>
      </div>
      <span class="pause-sub-count">${state.substitutionsUsed[side]} / 5 SUBSTITUTIONS</span>
    </div>
    <p class="pause-help">Select a starter and replacement. Changes take effect at the next corner, throw-in, goal kick, kickoff, or half-time. Subbed-off players cannot return.</p>
    ${pendingSub ? '<p class="pause-sub-pending" role="status">SUBSTITUTION QUEUED · NEXT RESTART <button type="button" data-sub-cancel>CANCEL</button></p>' : ''}
    <div class="pause-squad-columns">
      <div class="pause-squad-list"><h3>STARTING XI · ${escapeHtml(sideLabel)}</h3>
        ${team.map((player, index) => `<button type="button" data-sub-out="${index}" aria-pressed="${selectedOut === index}" class="pause-player-choice ${selectedOut === index ? 'selected' : ''}" ${pendingSub ? 'disabled' : ''}>
          <span class="pause-shirt">#${escapeHtml(player.number)}</span><span class="pause-player-name">${escapeHtml(player.name)}</span><small>${escapeHtml(player.position)}</small>
        </button>`).join('')}
      </div>
      <div class="pause-squad-list"><h3>BENCH · ${availableBenchCount} AVAILABLE</h3>
        ${bench.map((player, index) => `<button type="button" data-sub-in="${index}" aria-pressed="${selectedBench === index}" class="pause-player-choice ${selectedBench === index ? 'selected' : ''} ${player.subbedOut ? 'subbed-out' : ''}" ${pendingSub || player.subbedOut ? 'disabled' : ''}>
          <span class="pause-shirt">#${escapeHtml(player.number)}</span><span class="pause-player-name">${escapeHtml(player.name)}</span><small>${player.subbedOut ? 'USED' : escapeHtml(player.position)}</small>
        </button>`).join('')}
      </div>
    </div>
    <p class="pause-bench-note">2026–27 squad snapshot · player likenesses are pixel-art estimates.</p>
    <button type="button" data-sub-confirm class="pixel-button pause-confirm" ${canSubstitute ? '' : 'disabled'}>QUEUE SUBSTITUTION <span>→</span></button>`;
  } else if (tab === 'facts') {
    const stats = ['shots', 'passes', 'saves', 'goals', 'assists', 'interceptions', 'takeaways', 'corners'];
    const labels = { shots: 'SHOTS', passes: 'PASSES', saves: 'SAVES', goals: 'GOALS', assists: 'ASSISTS', interceptions: 'INTERCEPTIONS', takeaways: 'TAKEAWAYS', corners: 'CORNERS' };
    panel = `<div class="pause-facts-table" role="table" aria-label="Match facts">
      <div class="pause-fact-row pause-fact-heading" role="row"><span>${escapeHtml(state.homeTeam.code)}</span><span>MATCH FACTS</span><span>${escapeHtml(state.awayTeam.code)}</span></div>
      ${stats.map((stat) => `<div class="pause-fact-row" role="row"><b>${state.matchFacts.home[stat]}</b><span>${labels[stat]}</span><b>${state.matchFacts.away[stat]}</b></div>`).join('')}
    </div>
    <p class="pause-help">Assists are credited to the teammate whose pass leads to a goal. Other match stats update as they happen.</p>`;
  } else {
    const players = [...team, ...bench]
      .map((player) => ({ player, rating: calculatePerformanceRating(player.matchStats, player.minutesPlayed) }))
      .sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
    panel = `<div class="pause-team-toolbar">
      <div class="pause-side-switch" role="group" aria-label="Team performance">
        <button type="button" data-pause-side="home" aria-pressed="${side === 'home'}" class="${side === 'home' ? 'selected' : ''}">HOME · ${escapeHtml(state.homeTeam.code)}</button>
        <button type="button" data-pause-side="away" aria-pressed="${side === 'away'}" class="${side === 'away' ? 'selected' : ''}">AWAY · ${escapeHtml(state.awayTeam.code)}</button>
      </div>
      <span class="pause-sub-count">${escapeHtml(sideLabel)} · PLAYER RATINGS</span>
    </div>
    <div class="pause-performance-list">
      ${players.map(({ player, rating }) => `<div class="pause-performance-row">
        <span class="pause-shirt">#${escapeHtml(player.number)}</span><span class="pause-player-name">${escapeHtml(player.name)}</span>
        <small>G ${player.matchStats.goals} · A ${player.matchStats.assists} · S ${player.matchStats.shots} · P ${player.matchStats.passes} · SV ${player.matchStats.saves}</small>
        <b>${rating === null ? 'DNP' : rating.toFixed(1)}</b>
      </div>`).join('')}
    </div>`;
  }

  hub.innerHTML = `<div class="pause-hub-heading">
    <div><small>PIXEL PARK · ${escapeHtml(sideCode)}</small><h2>MATCH PAUSED</h2></div>
    <span class="pause-score">${state.score[0]} <i>–</i> ${state.score[1]}</span>
  </div>
  <div class="pause-tabs" role="tablist" aria-label="Pause menu">
    <button type="button" role="tab" data-pause-tab="team" aria-selected="${tab === 'team'}" class="${tab === 'team' ? 'selected' : ''}">TEAM MANAGEMENT</button>
    <button type="button" role="tab" data-pause-tab="facts" aria-selected="${tab === 'facts'}" class="${tab === 'facts' ? 'selected' : ''}">MATCH FACTS</button>
    <button type="button" role="tab" data-pause-tab="performance" aria-selected="${tab === 'performance'}" class="${tab === 'performance' ? 'selected' : ''}">PERFORMANCE</button>
  </div>
  <div class="pause-panel">${panel}</div>
  <div class="pause-hub-footer">
    <button type="button" class="pixel-button" data-pause-resume>RESUME MATCH <span>→</span></button>
    <button type="button" class="exit-match" data-pause-exit>EXIT MATCH</button>
  </div>`;
}

function exitMatch() {
  state.running = false;
  stopStadiumAmbience();
  stopCommentary();
  stopMatchEffects();
  state.screen = state.mode === 'career' ? 'career' : state.mode === 'practice' ? 'practice' : 'home';
  renderScreen();
}

function applySubstitution(side, outIndex, benchIndex) {
  if (state.running || state.substitutionsUsed[side] >= 5) return false;
  const players = state[side];
  const bench = state.bench[side];
  const substitution = applyPlayerSubstitution(players, bench, outIndex, benchIndex);
  if (!substitution) return false;
  const { outgoing, replacement } = substitution;
  if (state.player === outgoing) state.player = replacement;
  if (state.keeperPossession?.keeper === outgoing) state.keeperPossession.keeper = replacement;
  if (state.possessionPlayer === outgoing) state.possessionPlayer = replacement;
  state.substitutionsUsed[side]++;
  state.subSelection = { outIndex: null, benchIndex: null };
  return substitution;
}

function queueSubstitution(side, outIndex, benchIndex) {
  if (state.running || state.pendingSubs[side] || state.substitutionsUsed[side] >= 5) return false;
  if (!state[side][outIndex] || !state.bench[side][benchIndex] || state.bench[side][benchIndex].subbedOut) return false;
  state.pendingSubs[side] = { outIndex, benchIndex };
  return true;
}

state.career.role = careerBuilds[state.career.role] ? state.career.role : 'attacker';
if (!state.career.position) state.career.position = 'ST';
if (!careerBuilds[state.career.role].positions.includes(state.career.position)) state.career.position = careerBuilds[state.career.role].positions[0];
if (!profilesForCareerPosition(state.career.position).some((profile) => profile.id === state.career.style)) state.career.style = profilesForCareerPosition(state.career.position)[0].id;
state.career.season ||= 1; state.career.matchday ||= 1; state.career.appearances ||= 0; state.career.internationalCaps ||= 0; state.career.storyBeat ||= 0;
state.career.careerStats = {keyPasses:0,clearances:0,saves:0,...(state.career.careerStats||{})};
function callupCriterion(){const criteria={attacker:{label:'GOALS',value:state.career.goals,required:2},midfielder:{label:'KEY PASSES',value:state.career.careerStats.keyPasses,required:8},defender:{label:'CLEARANCES',value:state.career.careerStats.clearances,required:5},goalkeeper:{label:'SAVES',value:state.career.careerStats.saves,required:4}};return criteria[state.career.role];}
function selectedCareerProfile() { const profiles=profilesForCareerPosition(state.career.position);return profiles.find((profile) => profile.id === state.career.style) || profiles[0]; }
function saveCareer() {
  try {
    localStorage.setItem('ppc-career', JSON.stringify(state.career));
  } catch (error) {
    console.warn('Career progress could not be saved in this browser.', error);
  }
}
function updateCareerIdentityPreview() {
  const name = state.career.name || defaultCareer.name;
  const initial = name.trim().charAt(0) || '?';
  const avatar = document.querySelector('.avatar');
  if (avatar) avatar.textContent = initial;
  const profileName = document.querySelector('.profile-name');
  if (profileName) profileName.innerHTML = `${escapeHtml(name)}<small>${escapeHtml(state.career.position)} · ${escapeHtml(selectedCareerProfile().name.toUpperCase())}</small>`;
  const previewName = document.querySelector('#career-player-preview-name');
  if (previewName) previewName.textContent = name.toUpperCase();
  const previewInitial = document.querySelector('#career-player-preview-initial');
  if (previewInitial) previewInitial.textContent = initial;
  const avatarPreview = document.querySelector('#career-player-preview');
  if (avatarPreview) {
    avatarPreview.style.setProperty('--career-skin', state.career.appearance.skinTone);
    avatarPreview.style.setProperty('--career-hair', state.career.appearance.hairColor);
    avatarPreview.dataset.hairStyle = state.career.appearance.hairStyle;
  }
  const numberPreview = document.querySelector('#career-shirt-preview');
  if (numberPreview) numberPreview.textContent = `#${state.career.number}`;
  const editorName = document.querySelector('#career-editor-name');
  if (editorName) editorName.textContent = name;
  const editorNumber = document.querySelector('#career-editor-number');
  if (editorNumber) editorNumber.textContent = `#${state.career.number} · ${state.career.position}`;
  drawCareerCharacterPreview();
  if (state.mode === 'career' && state.player) {
    state.player.name = name;
    state.player.number = String(state.career.number);
    state.player.appearance = { ...state.career.appearance };
  }
}
function drawCareerCharacterPreview() {
  const canvas = document.querySelector('#career-character-preview');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const team = state.career.international ? teams.international[0] : careerClub();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  drawPlayerSprite(ctx, {
    appearance: state.career.appearance,
    number: String(state.career.number),
    color: team.color,
    accent: team.accent,
    keeper: state.career.position === 'GK',
  }, 26, 25);
  const hairStyle = state.career.appearance.hairStyle.replaceAll('-', ' ');
  canvas.setAttribute('aria-label', `${state.career.name || defaultCareer.name}, number ${state.career.number}, ${state.career.position}, ${hairStyle === 'bald' ? 'bald' : `${hairStyle} hair`}`);
}
function careerClub() {
  const team = teams.clubs.find((club) => club.name === state.career.club);
  if (!team) throw new Error(`Unknown career club: ${state.career.club}`);
  return team;
}
function saveSettings() {
  try {
    localStorage.setItem('ppc-settings', JSON.stringify({ difficulty: state.difficulty, sound: state.sound, stadium: state.stadium }));
  } catch (error) {
    console.warn('Game settings could not be saved in this browser.', error);
  }
}
function careerAttribute(name, fallback=80) { const index=careerBuilds[state.career.role].stats.indexOf(name);return index<0?fallback:selectedCareerProfile().values[index]; }
function careerPlayerIndex() { return ({GK:0,LWB:1,LB:1,CB:2,RB:4,RWB:4,LM:5,CDM:6,CM:7,CAM:8,RM:8,LW:9,ST:10,CF:10,RW:9})[state.career.position]??9; }
function completeCareerMatch() {
  if(state.mode!=='career'||state.career.resultPending)return;
  state.career.resultPending=true;state.career.appearances++;
  const reward=18+state.score[0]*12+(state.score[0]>state.score[1]?20:0);
  state.career.xp+=reward;while(state.career.xp>=100){state.career.level++;state.career.xp-=100;}
  if(state.career.international)state.career.internationalCaps++;
  const criterion=callupCriterion();
  if(!state.career.international&&!state.career.internationalCalled&&state.career.appearances>=3&&state.career.level>=3&&criterion.value>=criterion.required){state.career.international=true;state.career.internationalCalled=true;state.career.storyBeat=1;toast('SCOUTED · NATIONAL TEAM CALL-UP!');}
  state.career.matchday++;
  if(state.career.matchday>8){state.career.matchday=1;state.career.season++;if(state.career.season===2&&state.career.level>=2)state.career.storyBeat=2;if(state.career.season>=3)state.career.storyBeat=3;}
  saveCareer();
}

const app = document.querySelector('#app');
app.innerHTML = `
  <div class="app-shell">
    <aside class="rail">
      <button class="brand-mark" data-nav="home" aria-label="Pixel Pitch home"><span>PP</span><i></i></button>
      <div class="rail-label">CLUB</div>
      <button class="rail-button active" data-nav="home" title="Home"><span>▦</span><small>HOME</small></button>
      <button class="rail-button" data-nav="career" title="My career"><span>♟</span><small>CAREER</small></button>
      <button class="rail-button" data-nav="practice" title="Practice"><span>◉</span><small>TRAIN</small></button>
      <div class="rail-bottom"><span class="online-dot"></span><small>SEASON<br>01 / 26</small><div class="tiny-ball">●</div></div>
    </aside>
    <main class="main-column">
      <header class="topbar"><div class="breadcrumb"><span>PIXEL PITCH CLUB</span><b>/</b><strong id="crumb">HOME</strong></div><div class="profile"><span class="profile-xp">LV ${state.career.level} <i>✦</i></span><div class="avatar">${escapeHtml(state.career.name.slice(0,1))}</div><span class="profile-name">${escapeHtml(state.career.name)}<small>${escapeHtml(state.career.position)} · ${escapeHtml(selectedCareerProfile().name.toUpperCase())}</small></span><button class="more-btn" aria-label="Profile menu">•••</button></div></header>
      <section id="view"></section>
      <footer><span>PIXEL PITCH CLUB</span><span>BUILT FOR THE LOVE OF THE GAME <b>♥</b></span><span>VER. 1.0.26</span></footer>
    </main>
  </div>
  <div id="toast" class="toast"></div>
  <dialog class="settings-dialog" id="settings-dialog" aria-labelledby="settings-title">
    <button class="settings-close" data-action="close-settings" aria-label="Close settings">×</button>
    <span class="eyebrow">YOUR GAME, YOUR RULES</span>
    <h2 id="settings-title">SETTINGS</h2>
    <label class="sound-setting"><span><b>GAME SOUNDS</b><small>Recorded crowd, chants, commentary, whistles, and effects</small></span><input id="sound-toggle" type="checkbox"></label>
    <p>MOVE <b>WASD / ARROWS</b> · SHOOT <b>HOLD SPACE</b> · PASS <b>HOLD X</b><br>AIM WITH THE POINTER OR TAP THE PITCH.</p>
    <button class="pixel-button" data-action="close-settings">DONE <span>→</span></button>
  </dialog>
`;

const view = document.querySelector('#view');
const crumb = document.querySelector('#crumb');
const toastEl = document.querySelector('#toast');
const settingsDialog = document.querySelector('#settings-dialog');
document.querySelector('.more-btn').addEventListener('click', () => {
  document.querySelector('#sound-toggle').checked = state.sound;
  settingsDialog.showModal();
});
document.querySelector('#sound-toggle').addEventListener('change', (event) => {
  state.sound = event.target.checked;
  saveSettings();
  if (state.sound) {
    playSound(660, 0.1);
    if (state.running) startStadiumAmbience();
  } else {
    stopIntroMusic();
    stopStadiumAmbience();
    stopCommentary();
    stopMatchEffects();
  }
});

function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300); }
let audioContext = null;
let stadiumAmbience = null;
let activeCommentaryPlayer = null;
let introMusic = null;
const matchEffectPlayers = new Set();
const matchAudioFiles = {
  homeCrowd: ['/audio/fm24/home-crowd-1.wav', '/audio/fm24/home-crowd-2.wav'],
  awayCrowd: ['/audio/fm24/away-crowd-1.wav', '/audio/fm24/away-crowd-2.wav'],
  terraceChant: '/audio/fm24/stadium-chant.wav',
  kickoffWhistle: '/audio/fm24/kickoff-whistle.wav',
  firstGoal: '/audio/fm24/first-goal-commentary.wav',
  halftimeWhistle: '/audio/fm24/halftime-whistle.wav',
  halftimeLead: '/audio/fm24/halftime-lead-commentary.wav',
  fullTimeDraw: '/audio/fm24/fulltime-draw-commentary.wav',
};
function getAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!audioContext) audioContext = new AudioContext();
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch((error) => console.warn('Game audio could not be resumed.', error));
  }
  return audioContext;
}
function createAudioPlayer(path, volume, loop = false) {
  const player = new Audio(path);
  player.preload = 'auto';
  player.volume = volume;
  player.loop = loop;
  player.addEventListener('error', () => console.warn(`Game audio failed to load: ${path}`, player.error), { once: true });
  return player;
}
function startAudioPlayer(player, onFailure) {
  const playback = player.play();
  if (playback) {
    playback.catch((error) => {
      if (error.name === 'AbortError') return;
      console.warn('Game audio could not be played.', error);
      onFailure?.(error);
    });
  }
}
function stopAudioPlayer(player) {
  player.pause();
  player.currentTime = 0;
}
function stopIntroMusic() {
  if (!introMusic) return;
  stopAudioPlayer(introMusic);
  introMusic = null;
}
function playMatchEffect(name, volume = 0.8) {
  if (!state.sound) return;
  const player = createAudioPlayer(matchAudioFiles[name], volume);
  matchEffectPlayers.add(player);
  player.addEventListener('ended', () => matchEffectPlayers.delete(player), { once: true });
  startAudioPlayer(player, () => matchEffectPlayers.delete(player));
}
function startStadiumAmbience() {
  if (!state.sound || !state.running || state.mode === 'practice' || stadiumAmbience) return;
  const homeCrowd = matchAudioFiles.homeCrowd[Math.floor(Math.random() * matchAudioFiles.homeCrowd.length)];
  const awayCrowd = matchAudioFiles.awayCrowd[Math.floor(Math.random() * matchAudioFiles.awayCrowd.length)];
  const ambience = {
    players: [createAudioPlayer(homeCrowd, 0.38, true), createAudioPlayer(awayCrowd, 0.24, true)],
    chants: new Set(),
    chantTimer: null,
  };
  stadiumAmbience = ambience;
  ambience.players.forEach((player) => startAudioPlayer(player));
  ambience.chantTimer = window.setInterval(() => {
    if (!state.running || stadiumAmbience !== ambience) return;
    const chant = createAudioPlayer(matchAudioFiles.terraceChant, 0.7);
    ambience.chants.add(chant);
    chant.addEventListener('ended', () => ambience.chants.delete(chant), { once: true });
    startAudioPlayer(chant, () => ambience.chants.delete(chant));
  }, 36000);
}
function stopStadiumAmbience() {
  if (!stadiumAmbience) return;
  const ambience = stadiumAmbience;
  stadiumAmbience = null;
  window.clearInterval(ambience.chantTimer);
  [...ambience.players, ...ambience.chants].forEach(stopAudioPlayer);
}
function playCommentaryClip(name) {
  if (!state.sound) return;
  stopCommentary();
  const player = createAudioPlayer(matchAudioFiles[name], 0.92);
  activeCommentaryPlayer = player;
  player.addEventListener('ended', () => {
    if (activeCommentaryPlayer === player) activeCommentaryPlayer = null;
  }, { once: true });
  startAudioPlayer(player, () => {
    if (activeCommentaryPlayer === player) activeCommentaryPlayer = null;
  });
}
function stopCommentary() {
  if (activeCommentaryPlayer) {
    stopAudioPlayer(activeCommentaryPlayer);
    activeCommentaryPlayer = null;
  }
}
function stopMatchEffects() {
  for (const player of matchEffectPlayers) stopAudioPlayer(player);
  matchEffectPlayers.clear();
}
function playSound(frequency, duration = 0.12, type = 'square') {
  if (!state.sound) return;
  const context = getAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.06, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration);
}
function launchBall(power, aimX, aimY) { const ball=state.ball;const angle=Math.atan2(aimY-ball.y,aimX-ball.x);ball.vx=Math.cos(angle)*power;ball.vy=Math.sin(angle)*power;state.lastShot=performance.now();state.lastTouch='home';playSound(220+power*18,0.08); }
function setAgentStatus(message, online = false) {
  const status = document.querySelector('#agent-status');
  if (!status) return;
  status.textContent = `${isCpuVsCpu() ? 'CPU AGENTS' : 'OPPONENT AGENT'} · ${message}`;
  status.classList.toggle('online', online);
  status.classList.toggle('offline', !online);
}
function toggleGamePause() {
  if (state.screen !== 'match' || state.time >= 5400) return;
  if (document.querySelector('#match-intro[open]')) return;
  if (document.querySelector('#substitution-screen:not([hidden])')) return;
  state.running = !state.running;
  if (state.running) {
    startStadiumAmbience();
    const overlay = document.querySelector('#game-overlay');
    overlay?.querySelector('.pause-hub')?.remove();
    overlay?.querySelector('.overlay-card')?.removeAttribute('hidden');
    overlay?.classList.add('hidden');
    const pauseButton = document.querySelector('#pause-game');
    if (pauseButton) {
      pauseButton.textContent = 'Ⅱ PAUSE';
      pauseButton.setAttribute('aria-label', 'Pause game');
    }
    return;
  }
  stopStadiumAmbience();
  stopCommentary();
  stopMatchEffects();
  state.input = {};
  state.chargingAction = null;
  state.charge = 0;
  const overlay = document.querySelector('#game-overlay');
  overlay?.classList.remove('hidden');
  const title = overlay?.querySelector('h2');
  if (title) title.textContent = state.mode === 'practice' ? 'SESSION PAUSED.' : 'MATCH PAUSED.';
  const copy = overlay?.querySelector('p');
  if (copy) copy.textContent = 'Take a breather. Your game is right where you left it.';
  const button = document.querySelector('#start-playing');
  if (button) button.innerHTML = `${state.mode === 'practice' ? 'RESUME TRAINING' : 'RESUME MATCH'} <span>→</span>`;
  if (state.mode !== 'practice') renderPauseHub('team');
  const pauseButton = document.querySelector('#pause-game');
  if (pauseButton) {
    pauseButton.textContent = '▶ RESUME';
    pauseButton.setAttribute('aria-label', 'Resume game');
  }
}
async function requestAgentPlan(now, side = 'away') {
  const homeSide = side === 'home';
  const pending = homeSide ? state.homeAgentPending : state.agentPending;
  const lastRequestedAt = homeSide ? state.homeAgentRequestedAt : state.agentRequestedAt;
  if (state.mode === 'practice' || !state.running || (homeSide && !isCpuVsCpu()) || pending || now - lastRequestedAt < 900) return;
  if (homeSide) {
    state.homeAgentPending = true;
    state.homeAgentRequestedAt = now;
  } else {
    state.agentPending = true;
    state.agentRequestedAt = now;
  }
  const requestTimestamp = now;
  const requestedDifficulty = state.difficulty;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const defendingTeam = homeSide ? state.away : state.home;
    const attackingTeam = homeSide ? state.home : state.away;
    const response = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        ball: { x: state.ball.x, y: state.ball.y, vx: state.ball.vx, vy: state.ball.vy },
        home: defendingTeam.map(({ x, y, homeX, homeY }) => ({ x, y, homeX, homeY })),
        away: attackingTeam.map(({ x, y, homeX, homeY }) => ({ x, y, homeX, homeY })),
        attackRight: homeSide ? !state.attackRight : state.attackRight,
        score: state.score,
        time: state.time,
        difficulty: requestedDifficulty,
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.plan || !['press', 'recover', 'attack', 'shoot', 'pass'].includes(result.plan.action)) {
      throw new Error(result.error || `Agent request failed (${response.status})`);
    }
    const activeRequestTimestamp = homeSide ? state.homeAgentRequestedAt : state.agentRequestedAt;
    if (requestedDifficulty !== state.difficulty || activeRequestTimestamp !== requestTimestamp) return;
    if (homeSide) {
      state.homeAgentPlan = result.plan;
      state.homeAgentLastError = '';
    } else {
      state.agentPlan = result.plan;
      state.agentLastError = '';
    }
    setAgentStatus(result.plan.message, true);
  } catch (error) {
    const activeRequestTimestamp = homeSide ? state.homeAgentRequestedAt : state.agentRequestedAt;
    if (activeRequestTimestamp !== requestTimestamp) return;
    if (homeSide) {
      state.homeAgentPlan = null;
    } else {
      state.agentPlan = null;
    }
    setAgentStatus('OFFLINE · LOCAL AI ACTIVE');
    const message = error instanceof Error ? error.message : String(error);
    const previousError = homeSide ? state.homeAgentLastError : state.agentLastError;
    if (message !== previousError) console.warn('Tactical agent unavailable; using local team logic.', error);
    if (homeSide) state.homeAgentLastError = message;
    else state.agentLastError = message;
  } finally {
    clearTimeout(timeout);
    if (homeSide) state.homeAgentPending = false;
    else state.agentPending = false;
  }
}
function teamCard(team, side) { return `<div class="team-badge ${side}" style="--kit:${team.color};--trim:${team.accent}"><span class="badge-symbol">${team.flag}</span><span class="badge-name">${team.code}</span></div>`; }
function stadiumSelect() {
  return `<label class="stadium-select">STADIUM CONDITIONS<select data-stadium>${Object.entries(stadiumConditions).map(([id, preset]) => `<option value="${id}" ${id === state.stadium ? 'selected' : ''}>${preset.label.toUpperCase()}</option>`).join('')}</select></label>`;
}
function updateStadiumDisplay() {
  const preset = stadiumConditions[state.stadium];
  const icon = view.querySelector('.weather-chip>span');
  const detail = view.querySelector('.weather-chip small');
  const matchWeather = view.querySelector('.match-weather');
  const matchTime = view.querySelector('.match-meta span:last-child b');
  if (icon) icon.textContent = preset.icon;
  if (detail) detail.textContent = preset.detail;
  if (matchWeather) matchWeather.textContent = `${preset.icon} ${preset.label.toUpperCase()}`;
  if (matchTime) matchTime.textContent = preset.label.toUpperCase();
}
function homeScreen() {
  crumb.textContent = 'HOME';
  view.innerHTML = `
    <div class="home-screen">
      <section class="welcome-row"><div><div class="eyebrow"><span class="live-pixel"></span> YOUR NEXT CHAPTER STARTS HERE</div><h1>THE BEAUTIFUL<br><span>PIXEL GAME.</span></h1><p>Big dreams. Little pixels. All heart.</p></div><div class="weather-chip"><span>☀</span><div>STADIUM WEATHER<small>GOLDEN HOUR · 18°C</small></div><b>◒</b></div></section>
      <div class="home-grid">
        <section class="feature-column">
          <div class="section-kicker"><span>01</span> PICK UP WHERE YOU LEFT OFF <i></i><span class="kicker-arrow">↗</span></div>
      <article class="career-card"><div class="career-sun"></div><div class="career-head"><span class="card-tag">MY CAREER <b>● SAVE ACTIVE</b></span><span class="season-tag">S${state.career.season} <i>·</i> MATCHDAY ${String(state.career.matchday).padStart(2,'0')}</span></div><div class="career-copy"><span class="club-line">${state.career.international?'NATIONAL TEAM CALL-UP':`${state.career.club.toUpperCase()} ${state.career.season===1?'ACADEMY':'FIRST TEAM'}`}</span><h2>${state.career.name}<br><em>RISING STAR.</em></h2><p>Every legend starts somewhere.</p></div><div class="career-stats"><div><b>${state.career.goals}</b><small>CAREER GOALS</small></div><div><b>${state.career.level}</b><small>PLAYER LEVEL</small></div><div class="xp-stat"><div class="xp-label"><small>XP TO NEXT LEVEL</small><b>${state.career.xp} <i>/ 100</i></b></div><div class="xp-track"><i style="width:${state.career.xp}%"></i></div></div></div><button class="pixel-button career-cta" data-action="career">CONTINUE CAREER <span>→</span></button><div class="career-pixel-person">⚽</div></article>
          <div class="mini-row"><button class="mini-card" data-action="practice"><span class="mini-icon">◉</span><span><small>GET YOUR TOUCH BACK</small><b>TRAINING GROUND</b></span><i>↗</i></button><button class="mini-card" data-action="quick"><span class="mini-icon trophy">♜</span><span><small>JUST ONE MORE MATCH</small><b>QUICK KICKOFF</b></span><i>↗</i></button></div>
        </section>
        <section class="kickoff-column"><div class="section-kicker"><span>02</span> SET UP A MATCH <i></i><span class="kicker-arrow">✳</span></div>
          <article class="match-card"><div class="match-card-top"><span class="card-tag">MATCHDAY <b>FRIENDLY</b></span><span class="match-weather">☀ 18°</span></div><div class="versus"><div class="side-team"><div id="home-badge">${teamCard(state.homeTeam,'home-kit')}</div><b id="home-name">${state.homeTeam.name}</b><small>HOME</small></div><div class="versus-mid"><span>VS</span><i></i><small>90 MIN</small></div><div class="side-team"><div id="away-badge">${teamCard(state.awayTeam,'away-kit')}</div><b id="away-name">${state.awayTeam.name}</b><small>AWAY</small></div></div><div class="match-meta"><span>🏟 <b>PIXEL PARK</b></span><span>👥 <b>11 v 11</b></span><span>⏱ <b>DAY</b></span></div>
            <div class="setup-row team-setup"><label>TEAM CATEGORY<select id="category"><option value="international">MEN'S INTERNATIONAL</option><option value="women">WOMEN'S INTERNATIONAL</option><option value="clubs">REAL CLUBS</option></select></label><label>HOME TEAM<select id="home-team"></select></label><label>AWAY TEAM<select id="away-team"></select></label></div>
            <div class="match-mode-row"><span>MATCH MODE</span><div class="match-mode-switch" role="group" aria-label="Friendly match mode"><button type="button" data-match-mode="player" aria-pressed="${state.exhibitionMode==='player'}" class="${state.exhibitionMode==='player'?'selected':''}">PLAYER VS CPU</button><button type="button" data-match-mode="cpu-vs-cpu" aria-pressed="${state.exhibitionMode==='cpu-vs-cpu'}" class="${state.exhibitionMode==='cpu-vs-cpu'?'selected':''}">CPU VS CPU</button></div></div>
            <div class="difficulty-row"><span>AI DIFFICULTY</span><div class="difficulty-switch">${['rookie','pro','legend'].map((d)=>`<button data-difficulty="${d}" class="${d===state.difficulty?'selected':''}">${d==='rookie'?'ROOKIE':d==='pro'?'PRO':'LEGEND'}</button>`).join('')}</div></div>
            <button class="pixel-button kickoff-button" data-action="kickoff">KICK OFF <span>→</span></button>
          </article><div class="mode-strip"><button data-action="practice"><span>◉</span><b>FREE PRACTICE</b><small>NO PRESSURE</small><i>↗</i></button><button data-action="career"><span>♟</span><b>MY CAREER</b><small>WRITE YOUR STORY</small><i>↗</i></button></div>
        </section>
      </div>
      <div class="ticker"><span>✳ NEXT UP</span><b>THE PIXEL CUP</b><i>—</i><span>GROUP STAGE</span><i>·</i><span>3 DAYS</span><b class="ticker-right">ALL TEAMS. ALL DREAMS. &nbsp; →</b></div>
    </div>`;
  view.querySelector('.team-setup').insertAdjacentHTML('afterend', stadiumSelect());
  updateStadiumDisplay();
  const category = document.querySelector('#category'); category.value = state.category;
  populateOpponents();
  category.addEventListener('change', (e) => { state.category = e.target.value; state.homeTeam = teams[state.category][0]; state.awayTeam = teams[state.category][1]; populateOpponents(); updateTeamDisplay(); });
  document.querySelector('#home-team').addEventListener('change', (e) => { const old=state.homeTeam;state.homeTeam=teams[state.category][Number(e.target.value)];if(state.homeTeam.code===state.awayTeam.code)state.awayTeam=old;populateOpponents();updateTeamDisplay(); });
  document.querySelector('#away-team').addEventListener('change', (e) => { const old=state.awayTeam;state.awayTeam=teams[state.category][Number(e.target.value)];if(state.awayTeam.code===state.homeTeam.code)state.homeTeam=old;populateOpponents();updateTeamDisplay(); });
}
function populateOpponents() {
  const home = document.querySelector('#home-team'), away = document.querySelector('#away-team'); if (!home || !away) return;
  const list = teams[state.category];
  if (!list.some(t=>t.code===state.homeTeam.code)) state.homeTeam = list[0];
  if (!list.some(t=>t.code===state.awayTeam.code) || state.homeTeam.code===state.awayTeam.code) state.awayTeam = list.find(t=>t.code!==state.homeTeam.code) || list[1];
  const options = (selected) => list.map((t,i)=>`<option value="${i}" ${t.code===selected.code?'selected':''}>${t.name.toUpperCase()}</option>`).join('');
  home.innerHTML = options(state.homeTeam); away.innerHTML = options(state.awayTeam);
}
function updateTeamDisplay() {
  document.querySelector('#home-badge').innerHTML = teamCard(state.homeTeam,'home-kit'); document.querySelector('#away-badge').innerHTML = teamCard(state.awayTeam,'away-kit');
  document.querySelector('#home-name').textContent = state.homeTeam.name; document.querySelector('#away-name').textContent = state.awayTeam.name;
}
function careerScreen() {
  crumb.textContent = 'MY CAREER';
  const role=careerBuilds[state.career.role], profiles=profilesForCareerPosition(state.career.position), profile=selectedCareerProfile(), criterion=callupCriterion();
  const stage=state.career.season===1?'ACADEMY TRIALS':state.career.season===2?`${escapeHtml(state.career.club.toUpperCase())} FIRST TEAM`:'PIXEL CUP & CONTINENTAL TOUR';
  const story=state.career.international?'The national team has noticed your rise. Keep performing to earn a place in the starting eleven.':state.career.level>=3||state.career.goals>=2?'The coach is impressed. Keep delivering and national team scouts may come calling.':`A local scout invited you to ${state.career.club}’s academy. Earn minutes, build your reputation, and climb toward the first team.`;
  const appearance=state.career.appearance;
  const careerName=escapeHtml(state.career.name);
  const careerInitial=escapeHtml(state.career.name.trim().charAt(0)||'?');
  const builder=`<section class="player-builder"><div class="builder-heading"><div><span class="eyebrow">BUILD YOUR PLAYER</span><h2>CHOOSE YOUR GAME.</h2></div><span class="builder-save">SAVED TO CAREER <i>●</i></span></div><div class="builder-label">POSITION GROUP</div><div class="builder-tabs">${Object.entries(careerBuilds).map(([id,item])=>`<button class="builder-tab ${id===state.career.role?'selected':''}" data-career-role="${id}">${item.label}</button>`).join('')}</div><div class="builder-label position-label">POSITION</div><div class="position-tabs">${role.positions.map(pos=>`<button class="position-tab ${pos===state.career.position?'selected':''}" data-career-position="${pos}">${pos}</button>`).join('')}</div><div class="builder-label style-label">${state.career.position} PLAYSTYLE PROFILES <small>THREE CAREER BUILDS FOR THIS POSITION</small></div><div class="profile-options">${profiles.map((item,index)=>`<button class="profile-option ${item.id===state.career.style?'selected':''}" data-career-style="${item.id}"><span class="profile-option-top"><small>STYLE 0${index+1}</small><i>${item.id===state.career.style?'SELECTED':'PICK STYLE'}</i></span><b>${item.name}</b><span class="profile-tagline">${item.tagline}</span><span class="profile-highlights">${role.stats.slice(0,3).map((stat,i)=>`<i>${stat.slice(0,3)} ${item.values[i]}</i>`).join('')}</span></button>`).join('')}</div></section>`;
  const customization=`<section class="career-customization" aria-label="Customize your player"><div class="builder-heading"><div><span class="eyebrow">PLAYER IDENTITY</span><h2>MAKE IT YOURS.</h2></div><span class="builder-save">SAVED TO CAREER <i>●</i></span></div><div class="career-custom-fields"><label>PLAYER NAME<input data-career-name type="text" maxlength="18" autocomplete="nickname" value="${careerName}"></label><label>SHIRT NUMBER<input data-career-number type="number" min="1" max="99" step="1" value="${state.career.number}"></label><label>SKIN TONE<input data-career-appearance="skinTone" type="color" aria-label="Skin tone" value="${appearance.skinTone}"></label><label>HAIR COLOR<input data-career-appearance="hairColor" type="color" aria-label="Hair color" value="${appearance.hairColor}"></label><label>HAIRSTYLE<select data-career-appearance="hairStyle">${careerHairStyles.map(style=>`<option value="${style}" ${appearance.hairStyle===style?'selected':''}>${style.replaceAll('-', ' ').toUpperCase()}</option>`).join('')}</select></label></div><p class="career-custom-note">Your name, number, and look appear on your player in career matches.</p></section>`;
  const reputation=Math.min(100,state.career.level*12+state.career.goals*8);
  view.innerHTML=`<div class="sub-screen career-screen"><div class="sub-heading"><div><div class="eyebrow">YOUR STORY, YOUR WAY</div><h1>ONE KICK AT A TIME.</h1><p>Season ${state.career.season} · Matchday ${state.career.matchday} · ${stage}</p></div><span class="sub-stamp">SZN<br><b>${String(state.career.season).padStart(2,'0')}</b></span></div>${builder}${customization}<div class="career-overview"><article class="player-card"><span class="card-tag">PLAYER PROFILE <b>ACTIVE</b></span><div id="career-player-preview" class="big-avatar" data-hair-style="${appearance.hairStyle}" style="--career-skin:${appearance.skinTone};--career-hair:${appearance.hairColor}"><span id="career-player-preview-initial">${careerInitial}</span></div><h2 id="career-player-preview-name">${careerName.toUpperCase()}</h2><span id="career-shirt-preview" class="career-shirt-number">#${state.career.number}</span><span class="player-position">${state.career.position} <i>·</i> ${profile.name.toUpperCase()}</span><span class="player-club">${state.career.international?'🇺🇸 NATIONAL TEAM · ':''}${escapeHtml(state.career.club.toUpperCase())}</span><div class="career-attributes">${role.stats.map((label,i)=>`<div class="career-attribute"><span>${label}</span><div class="attribute-meter"><i style="width:${profile.values[i]}%"></i></div><b>${profile.values[i]}</b></div>`).join('')}</div><div class="level-line"><span>LEVEL ${state.career.level}</span><span>${state.career.xp} / 100 XP</span></div><div class="xp-track"><i style="width:${state.career.xp}%"></i></div><p class="career-record">${state.career.appearances} APPS · ${state.career.goals} GOALS · ${state.career.internationalCaps} CAPS</p></article><div class="career-right"><article class="objective-card"><div class="objective-label"><span>✳ &nbsp; THE STORY SO FAR</span><span>${stage}</span></div><h2>${state.career.international?'A CALL FROM THE NATIONAL TEAM.':'A CITY, A CLUB, A DREAM.'}</h2><p>${story}</p><div class="objective-progress"><span>CALL-UP TARGET · ${criterion.label}</span><b>${Math.min(criterion.value,criterion.required)} <i>/ ${criterion.required}</i></b></div><div class="progress-track"><i style="width:${Math.min(100,criterion.value/criterion.required*100)}%"></i></div><div class="objective-progress"><span>LEVEL 3 · THREE APPEARANCES</span><b>LV ${state.career.level} <i>· ${state.career.appearances}/3 APP</i></b></div></article><article class="journey-card"><span class="card-tag">SEASON ${state.career.season} · ${escapeHtml(state.career.club.toUpperCase())}</span><div class="journey-stages"><div class="stage ${state.career.season===1?'active':''}"><b>01</b><span>ACADEMY</span><i>${state.career.season>1?'COMPLETE':'8 MATCHDAYS'}</i></div><div class="stage ${state.career.season===2?'active':''}"><b>02</b><span>FIRST TEAM</span><i>SEASON 2</i></div><div class="stage ${state.career.season>=3?'active':''}"><b>03</b><span>PIXEL CUP</span><i>SEASON 3</i></div><div class="stage ${state.career.international?'active':''}"><b>★</b><span>INTERNATIONAL</span><i>${state.career.international?'CALLED UP':`LV 3 + 3 APPS + ${criterion.required} ${criterion.label}`}</i></div></div></article><button class="pixel-button career-match-button" data-action="career-match">${state.career.international?'PLAY INTERNATIONAL MATCH':'PLAY CLUB MATCH'} <span>→</span></button></div></div></div>`;
  const builderElement = view.querySelector('.player-builder');
  const customizationElement = view.querySelector('.career-customization');
  builderElement.insertAdjacentHTML('beforebegin', `<div class="career-editor">
    <aside class="career-character-card" aria-label="Career player preview">
      <span class="career-character-kicker">YOUR PLAYER <b>LIVE PREVIEW</b></span>
      <div class="career-character-stage"><canvas id="career-character-preview" width="52" height="52" role="img"></canvas></div>
      <strong id="career-editor-name"></strong>
      <span id="career-editor-number"></span>
      <small>YOUR LOOK IN THE GAME</small>
    </aside>
    <div class="career-editor-fields"></div>
  </div>`);
  view.querySelector('.career-editor-fields').append(builderElement, customizationElement);
  customizationElement.querySelector('.career-custom-fields').insertAdjacentHTML('afterbegin', `<label>CAREER CLUB<select data-career-club>${teams.clubs.map((team) => `<option value="${escapeHtml(team.name)}" ${team.name === state.career.club ? 'selected' : ''}>${escapeHtml(team.name)}</option>`).join('')}</select></label>`);
  view.querySelector('.career-match-button').insertAdjacentHTML('beforebegin', stadiumSelect());
  updateCareerIdentityPreview();
}
function practiceScreen() {
  crumb.textContent = 'TRAINING GROUND';
  view.innerHTML = `<div class="sub-screen practice-intro"><div class="sub-heading"><div><div class="eyebrow">NO CROWD. NO PRESSURE.</div><h1>JUST YOU & THE BALL.</h1><p>Find your rhythm in the training ground. Move, pass, and take your shot.</p></div><span class="sub-stamp boot-stamp">✳<br><b>DRILL 01</b></span></div><div class="practice-card"><div class="practice-art"><div class="practice-ball">⚽</div><div class="practice-cone cone-one"></div><div class="practice-cone cone-two"></div><div class="practice-cone cone-three"></div><div class="practice-sun">☼</div></div><div class="practice-info"><span class="card-tag">FREE PLAY <b>READY</b></span><h2>FIRST TOUCH<br><em>FUNDAMENTALS.</em></h2><p>Get comfortable on the ball. There is no clock and no wrong way to play.</p><ul><li><b>01</b> Move through the cones</li><li><b>02</b> Work on your passing</li><li><b>03</b> Put a shot on target</li></ul><button class="pixel-button" data-action="practice-start">ENTER TRAINING <span>→</span></button></div></div></div>`;
  const team = teams[state.practiceCategory].find((item) => item.code === state.practiceTeam);
  if (!team) throw new Error(`Unknown training team: ${state.practiceTeam}`);
  const players = [...playerRosters[team.code], ...playerBenches[team.code]];
  view.querySelector('.practice-info button').insertAdjacentHTML('beforebegin', `<div class="practice-player-select">
    <label>TEAM CATEGORY<select data-practice-category>
      <option value="international" ${state.practiceCategory === 'international' ? 'selected' : ''}>MEN'S INTERNATIONAL</option>
      <option value="women" ${state.practiceCategory === 'women' ? 'selected' : ''}>WOMEN'S INTERNATIONAL</option>
      <option value="clubs" ${state.practiceCategory === 'clubs' ? 'selected' : ''}>REAL CLUBS</option>
    </select></label>
    <label>TEAM<select data-practice-team>${teams[state.practiceCategory].map((item) => `<option value="${escapeHtml(item.code)}" ${item.code === team.code ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select></label>
    <label>PLAYER<select data-practice-player>${players.map((player, index) => `<option value="${index}" ${index === state.practicePlayer ? 'selected' : ''}>#${escapeHtml(player.number)} ${escapeHtml(player.name)} · ${escapeHtml(player.position)}</option>`).join('')}<option value="career" ${state.practicePlayer === 'career' ? 'selected' : ''}>#${escapeHtml(state.career.number)} ${escapeHtml(state.career.name)} · CAREER PLAYER</option></select></label>
  </div>`);
  view.querySelector('.practice-info button').insertAdjacentHTML('beforebegin', stadiumSelect());
}
function matchScreen() {
  crumb.textContent = state.mode === 'practice' ? 'TRAINING GROUND' : state.mode === 'career' ? 'MY CAREER / MATCHDAY 04' : 'FRIENDLY / PIXEL PARK';
  const practice = state.mode === 'practice';
  const cpuVsCpu = isCpuVsCpu();
  const scoreboard = practice
    ? `<div class="training-banner"><span>TRAINING GROUND</span><b>FREE PRACTICE</b><div><strong id="practice-goals">${state.practiceGoals}</strong> GOALS <i>·</i> <strong id="practice-touches">${state.practiceHits}</strong> TOUCHES</div></div>`
    : `<div class="scoreboard"><div class="score-team left"><span class="score-dot" style="--kit:${state.homeTeam.color}"></span><span>${state.homeTeam.code}</span></div><div class="score-numbers"><b id="score-home">${state.score[0]}</b><i>:</i><b id="score-away">${state.score[1]}</b></div><div class="score-time"><span id="match-time">00:00</span><small>1ST HALF</small></div><div class="score-team right"><span>${state.awayTeam.code}</span><span class="score-dot" style="--kit:${state.awayTeam.color}"></span></div></div>`;
  view.innerHTML = `<div class="game-screen"><div class="game-heading"><div><div class="eyebrow"><span class="live-pixel"></span> ${practice?'TRAINING GROUND · FREE PLAY':state.mode==='career'?'MY CAREER · ACADEMY CUP':'FRIENDLY · PIXEL PARK'}</div><h1>${practice?'KEEP THE BALL MOVING.':'MATCHDAY.'}</h1></div><button class="exit-match" data-action="exit">✕ &nbsp; EXIT MATCH</button></div>${scoreboard}<div class="canvas-wrap"><canvas id="pitch" width="960" height="480" aria-label="Pixel art soccer field"></canvas><div class="game-overlay" id="game-overlay"><div class="overlay-card"><span class="overlay-whistle">✳</span><small>${practice?'TRAINING GROUND':'PIXEL PARK · DAYTIME'}</small><h2>${practice?'YOUR SESSION.':'READY, PLAYER?'}</h2><p>${practice?'Work on your touch. Take all the time you need.':'A big little match is waiting for you.'}</p><button class="pixel-button" id="start-playing">${practice?'START TRAINING':'START MATCH'} <span>→</span></button></div></div><div class="goal-flash" id="goal-flash">GOAL!!</div><div id="substitution-screen" class="substitution-screen" role="status" aria-live="polite" hidden></div></div><div class="controls-bar"><div class="control-hint"><span class="keycap">W</span><span class="keycap horizontal">A</span><span class="keycap">S</span><span class="keycap horizontal">D</span><small>MOVE</small></div><div class="control-hint"><span class="keycap wide">SPACE</span><small>HOLD · AIM · SHOOT</small></div><div class="control-hint"><span class="keycap">X</span><small>HOLD · AIM · PASS</small></div><div class="control-hint"><span class="keycap">TAB</span><small>SWITCH</small></div><span class="controls-note">${practice?'PRACTICE THE TOUCH · AIM WITH THE MOUSE':'AIM WITH YOUR MOUSE · LONGER HOLD = MORE POWER'}</span><button class="pause-button" id="pause-game">Ⅱ</button></div></div>`;
  document.querySelector('#pitch').setAttribute('aria-label', `Pixel art soccer field, ${stadiumConditions[state.stadium].label.toLowerCase()} conditions`);
  document.querySelector('.canvas-wrap').style.background = state.stadium === 'sunny' ? '#317d49' : stadiumConditions[state.stadium].base;
  document.querySelector('#game-overlay .overlay-card>small').textContent = `${practice ? 'TRAINING GROUND' : 'PIXEL PARK'} · ${stadiumConditions[state.stadium].label.toUpperCase()}`;
  const agentStatus = document.createElement('span');
  agentStatus.className = 'agent-status';
  agentStatus.id = 'agent-status';
  agentStatus.setAttribute('role', 'status');
  agentStatus.textContent = `${cpuVsCpu ? 'CPU AGENTS' : 'OPPONENT AGENT'} · READY`;
  const pauseButton = document.querySelector('#pause-game');
  pauseButton.textContent = 'Ⅱ PAUSE';
  pauseButton.setAttribute('aria-label', 'Pause game');
  pauseButton.title = 'Pause game';
  pauseButton.before(agentStatus);
  document.querySelector('.exit-match').before(pauseButton);
  if (!practice) {
    const difficultyButton = document.createElement('button');
    difficultyButton.className = 'difficulty-toggle';
    difficultyButton.id = 'difficulty-toggle';
    difficultyButton.dataset.action = 'cycle-difficulty';
    difficultyButton.textContent = `AI · ${state.difficulty.toUpperCase()} ↻`;
    difficultyButton.setAttribute('aria-label', `Cycle AI difficulty; currently ${state.difficulty}`);
    pauseButton.before(difficultyButton);
  }
  const touchControls = document.createElement('div');
  touchControls.className = 'touch-controls';
  touchControls.id = 'touch-controls';
  touchControls.setAttribute('aria-label', 'Touch game controls');
  touchControls.innerHTML = `<div class="touch-dpad"><button data-move="ArrowUp" aria-label="Move up">↑</button><button data-move="ArrowLeft" aria-label="Move left">←</button><button data-move="ArrowDown" aria-label="Move down">↓</button><button data-move="ArrowRight" aria-label="Move right">→</button></div><div class="touch-actions"><button data-touch-action="pass">PASS</button><button data-touch-action="shot">SHOOT</button></div>`;
  document.querySelector('.canvas-wrap').append(touchControls);
  if (cpuVsCpu) {
    document.querySelector('.game-heading .eyebrow').textContent = 'CPU VS CPU · PIXEL PARK';
    document.querySelector('.game-heading h1').textContent = 'AUTOPILOT MATCH.';
    document.querySelector('#game-overlay h2').textContent = 'AUTOPILOT READY.';
    document.querySelector('#game-overlay p').textContent = 'Watch both teams play. Pause or exit whenever you like.';
    document.querySelector('#start-playing').innerHTML = 'START CPU MATCH <span>→</span>';
    document.querySelectorAll('.controls-bar .control-hint').forEach((hint) => { hint.hidden = true; });
    document.querySelector('.controls-note').textContent = 'CPU VS CPU · SIT BACK AND WATCH';
    touchControls.hidden = true;
  }
  setupGame();
}
function renderScreen() {
  if (state.screen !== 'match') {
    stopIntroMusic();
    state.gameFrames.forEach((id, index) => {
      if (id !== null) cancelAnimationFrame(id);
      state.gameFrames[index] = null;
    });
  }
  document.querySelectorAll('.rail-button').forEach(el=>el.classList.toggle('active', el.dataset.nav===state.screen || (state.screen==='match'&&['career','practice'].includes(state.mode)&&el.dataset.nav===state.mode)));
  if (state.screen==='home') homeScreen(); else if (state.screen==='career') careerScreen(); else if (state.screen==='practice') practiceScreen(); else matchScreen();
}
function startGame(mode, exhibitionMode = 'player') {
  stopIntroMusic();
  stopStadiumAmbience();
  stopCommentary();
  stopMatchEffects();
  state.mode = mode;
  state.exhibitionMode = mode === 'exhibition' ? exhibitionMode : 'player';
  if (mode === 'career') {
    if (state.career.international) {
      state.homeTeam = teams.international[0];
      state.awayTeam = teams.international[(state.career.season + state.career.matchday) % teams.international.length];
    } else {
      state.homeTeam = careerClub();
      const opponents = teams.clubs.filter((team) => team.code !== state.homeTeam.code);
      state.awayTeam = opponents[state.career.matchday % opponents.length];
    }
  }
  state.screen = 'match';
  state.running = false;
  state.input = {};
  state.chargingAction = null;
  state.charge = 0;
  state.keeperPossession = null;
  state.aiPressPausedUntil = 0;
  state.matchFacts = { home: createStatLine(), away: createStatLine() };
  state.bench = { home: [], away: [] };
  state.substitutionsUsed = { home: 0, away: 0 };
  state.pendingSubs = { home: null, away: null };
  state.pauseTab = 'team';
  state.pauseSide = 'home';
  state.subSelection = { outIndex: null, benchIndex: null };
  state.possessionSide = null;
  state.possessionPlayer = null;
  state.lastShotBy = null;
  state.lastPassBy = null;
  state.lastAssistBy = null;
  state.score = [0, 0];
  state.time = 0;
  state.practiceHits = 0;
  state.practiceGoals = 0;
  state.attackRight = true;
  state.halftimeReached = false;
  state.lastTouch = 'away';
  state.agentPlan = null;
  state.agentPending = false;
  state.agentRequestedAt = 0;
  state.agentLastError = '';
  state.agentActionId = 0;
  state.homeAgentPlan = null;
  state.homeAgentPending = false;
  state.homeAgentRequestedAt = 0;
  state.homeAgentLastError = '';
  state.homeAgentActionId = 0;
  state.career.resultPending = false;
  renderScreen();
}
function showMatchIntro() {
  const dialog = document.createElement('dialog');
  dialog.id = 'match-intro';
  dialog.className = 'match-intro';
  dialog.setAttribute('aria-labelledby', 'match-intro-title');
  dialog.innerHTML = `<div class="match-intro-heading"><div><small>PIXEL PARK · MATCHDAY</small><h2 id="match-intro-title">HERE COME THE TEAMS.</h2></div></div>
    <div class="match-intro-stage"></div>
    <div class="match-intro-footer"><span class="intro-status" aria-live="polite">THE WALKOUT</span><button type="button" class="pixel-button intro-skip">SKIP TO MATCH <span>→</span></button></div>`;
  document.querySelector('.game-screen').append(dialog);
  const stage = dialog.querySelector('.match-intro-stage');
  const title = dialog.querySelector('#match-intro-title');
  const status = dialog.querySelector('.intro-status');
  const startButton = document.querySelector('#start-playing');
  let timer;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    stopIntroMusic();
    dialog.close();
    dialog.remove();
    startButton.click();
  };
  const schedule = (callback, delay) => {
    timer = window.setTimeout(() => {
      if (dialog.isConnected && !finished) callback();
    }, delay);
  };
  dialog.addEventListener('close', () => { clearTimeout(timer); dialog.remove(); });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finish();
    }
  });
  dialog.querySelector('.intro-skip').addEventListener('click', finish);
  stage.innerHTML = `<div class="intro-tunnel" data-stadium="${state.stadium}" role="img" aria-label="Both teams walking out of separate tunnels in ${stadiumConditions[state.stadium].label.toLowerCase()} conditions">
    <div class="intro-walkout-side"><strong>${escapeHtml(state.homeTeam.name)}</strong><div class="intro-tunnel-mouth"></div><div class="intro-walkout"></div></div>
    <div class="intro-walkout-side"><strong>${escapeHtml(state.awayTeam.name)}</strong><div class="intro-tunnel-mouth"></div><div class="intro-walkout"></div></div>
  </div>`;
  stage.querySelectorAll('.intro-walkout').forEach((line, side) => {
    const players = side === 0 ? state.home : state.away;
    players.forEach((player, index) => {
      const sprite = document.createElement('canvas');
      sprite.width = 32;
      sprite.height = 40;
      sprite.style.animationDelay = `${index * .18}s`;
      sprite.style.setProperty('--walk-distance', `${(10 - index) * -28}px`);
      drawPlayerSprite(sprite.getContext('2d'), player, 16, 18);
      line.append(sprite);
    });
  });
  const homePlayers = state.mode === 'career'
    ? state.home.map((player) => player === state.player ? { ...player, position: state.career.position } : player)
    : state.home;
  const lineups = [
    { team: state.homeTeam, groups: groupStartingLineup(homePlayers), side: 'HOME' },
    { team: state.awayTeam, groups: groupStartingLineup(state.away), side: 'AWAY' },
  ];
  const showTeam = (teamIndex) => {
    const lineup = lineups[teamIndex];
    title.textContent = `${lineup.side} STARTING XI.`;
    const coach = teamCoaches[lineup.team.code];
    if (!coach) throw new Error(`Missing head coach for ${lineup.team.code}`);
    stage.innerHTML = renderStartingLineup(lineup.team, lineup.groups, coach);
    dialog.scrollTop = 0;
    drawPlayerSprite(stage.querySelector('.intro-coach-icon').getContext('2d'), {
      appearance: { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' },
      color: '#242b29', accent: '#e9e9df', number: '', keeper: false,
    }, 16, 18);
    const sections = [...stage.querySelectorAll('.intro-position-group')];
    const steps = [];
    sections.forEach((section, groupIndex) => {
      section.querySelectorAll('.intro-player').forEach((player) => {
        steps.push(() => {
          section.hidden = false;
          player.hidden = false;
          stage.querySelector('.intro-player.current')?.classList.remove('current');
          player.classList.add('current');
          status.textContent = `${lineup.side} · ${lineup.groups[groupIndex].label}`;
          player.scrollIntoView({ block: 'nearest' });
        });
      });
    });
    steps.push(() => {
      stage.querySelector('.intro-player.current')?.classList.remove('current');
      const coach = stage.querySelector('.intro-coach');
      coach.hidden = false;
      status.textContent = `${lineup.side} · HEAD COACH`;
      coach.scrollIntoView({ block: 'nearest' });
    });
    let step = 0;
    const reveal = () => {
      if (step === steps.length) {
        if (teamIndex === 0) showTeam(1);
        else finish();
        return;
      }
      steps[step++]();
      schedule(reveal, step === steps.length ? 2200 : 1000);
    };
    reveal();
  };
  dialog.showModal();
  dialog.querySelector('.intro-skip').focus();
  if (state.sound) {
    introMusic = createAudioPlayer('/audio/walkout.mp3', 0.65, true);
    startAudioPlayer(introMusic);
  }
  schedule(() => showTeam(0), 5200);
}
function setupGame() {
  state.gameFrames.forEach((id) => { if (id !== null) cancelAnimationFrame(id); });
  const canvas=document.querySelector('#pitch'); const ctx=canvas.getContext('2d'); ctx.imageSmoothingEnabled=false;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const goalkeeperKits=selectGoalkeeperKits(state.homeTeam.color,state.awayTeam.color);
  const makePlayers=(team, own)=>{
    const roster=playerRosters[team.code];
    if(!roster)throw new Error(`Missing player roster for ${team.code}`);
    return formations.map((p,i)=>({x:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),y:i===0?240:40+p[1]*400,homeX:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),homeY:i===0?240:40+p[1]*400,team,index:i,color:team.color,accent:team.accent,goalkeeperKit:goalkeeperKits[own?0:1],number:String(roster[i].number),name:roster[i].name,appearance:roster[i].appearance,position:roster[i].position,matchStats:createStatLine(),minutesPlayed:0,own,keeper:i===0}));
  };
  const createBench=(team,own)=>{
    const roster=playerBenches[team.code];
    if(!roster)throw new Error(`Missing substitute roster for ${team.code}`);
    return roster.map((player,index)=>({
      x:own?84:876,y:40+index*55,homeX:own?84:876,homeY:40+index*55,team,index:-1,
      color:team.color,accent:team.accent,goalkeeperKit:goalkeeperKits[own?0:1],number:String(player.number),name:player.name,
      appearance:player.appearance,position:player.position,matchStats:createStatLine(),minutesPlayed:0,own,keeper:false,
    }));
  };
  state.home=makePlayers(state.homeTeam,true); state.away=makePlayers(state.awayTeam,false);
  state.bench={home:createBench(state.homeTeam,true),away:createBench(state.awayTeam,false)};
  state.player=state.mode==='career'?state.home[careerPlayerIndex()]:state.home[9];
  if(state.mode==='career'){
    state.player.name=state.career.name;
    state.player.number=String(state.career.number);
    state.player.appearance={...state.career.appearance};
  }else if(state.mode==='practice'){
    const team = teams[state.practiceCategory].find((item) => item.code === state.practiceTeam);
    if (!team) throw new Error(`Unknown training team: ${state.practiceTeam}`);
    const player = state.practicePlayer === 'career'
      ? state.career
      : [...playerRosters[team.code], ...playerBenches[team.code]][state.practicePlayer];
    if (!player) throw new Error(`Unknown training player: ${state.practicePlayer}`);
    Object.assign(state.player, {
      name: player.name, number: String(player.number), position: player.position,
      appearance: { ...player.appearance }, color: team.color, accent: team.accent,
      goalkeeperKit: selectGoalkeeperKits(team.color)[0], keeper: player.position === 'GK',
    });
  }
  if(state.mode!=='career')state.player.x=418;
  state.ball={x:480,y:240,vx:0,vy:0};state.running=false;
  function drawPlayer(p, selected=false) {
    const x=Math.round(p.x), y=Math.round(p.y);
    if(selected){ctx.fillStyle='rgba(99,221,105,.12)';ctx.fillRect(x-13,y-18,26,37);ctx.strokeStyle='#63dd69';ctx.lineWidth=2;ctx.strokeRect(x-13,y-18,26,37);}
    drawPlayerSprite(ctx, p, x, y);
    const label=`#${p.number} ${p.name}`;
    ctx.font='bold 7px monospace';ctx.textAlign='center';
    const labelWidth=Math.min(106,Math.max(38,Math.ceil(ctx.measureText(label).width+8)));
    const labelY=Math.max(2,y-(p.own?27:40));
    ctx.fillStyle='rgba(12,20,15,.84)';ctx.fillRect(x-labelWidth/2,labelY,labelWidth,11);
    ctx.strokeStyle=p.accent;ctx.lineWidth=1;ctx.strokeRect(x-labelWidth/2,labelY,labelWidth,11);
    ctx.fillStyle='#fff8e6';ctx.fillText(label,x,labelY+8,labelWidth-6);
  }
  function draw() {
    if(state.screen!=='match')return;
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
    drawStadiumPitch(ctx,state.stadium,w,h);
    ctx.fillStyle='rgba(18,47,32,.32)';ctx.fillRect(0,0,w,16);ctx.fillRect(0,h-16,w,16);
    const goalTop=GOAL_TOP,goalHeight=GOAL_BOTTOM-GOAL_TOP,goalDepth=18;
    for(const goalX of [0,w-goalDepth]){
      ctx.fillStyle='rgba(14,34,24,.56)';ctx.fillRect(goalX,goalTop,goalDepth,goalHeight);
      ctx.strokeStyle='rgba(230,239,216,.68)';ctx.lineWidth=1;ctx.strokeRect(goalX,goalTop,goalDepth,goalHeight);
      ctx.beginPath();
      for(let x=goalX+5;x<goalX+goalDepth;x+=5){ctx.moveTo(x,goalTop);ctx.lineTo(x,goalTop+goalHeight);}
      for(let y=goalTop+7;y<goalTop+goalHeight;y+=7){ctx.moveTo(goalX,y);ctx.lineTo(goalX+goalDepth,y);}
      ctx.stroke();
    }
    ctx.strokeStyle='rgba(222,236,201,.82)';ctx.lineWidth=3;ctx.strokeRect(18,16,w-36,h-32);ctx.beginPath();ctx.moveTo(w/2,16);ctx.lineTo(w/2,h-16);ctx.stroke();ctx.beginPath();ctx.arc(w/2,h/2,59,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#e4edca';ctx.fillRect(w/2-2,h/2-2,4,4);
    ctx.strokeRect(18,h*.27,122,h*.46);ctx.strokeRect(18,h*.39,49,h*.22);ctx.strokeRect(w-140,h*.27,122,h*.46);ctx.strokeRect(w-67,h*.39,49,h*.22);ctx.strokeRect(0,goalTop,goalDepth,goalHeight);ctx.strokeRect(w-goalDepth,goalTop,goalDepth,goalHeight);
    const crowd=['#f4cd4d','#f5efe0','#e77566','#477dce','#e6e6c7'];for(let i=0;i<120;i++){const x=(i*79)%w;ctx.fillStyle=crowd[(i*17)%crowd.length];ctx.fillRect(x,4+(i%3)*4,4,4);ctx.fillRect(x,h-12+(i%2)*4,4,4);}
    if(state.mode==='practice'){
      drawPlayer(state.player,true);
      const cones=[[340,180],[480,302],[620,190]];cones.forEach(([x,y])=>{ctx.fillStyle='#e77948';ctx.fillRect(x-9,y-2,18,4);ctx.fillStyle='#f29a55';ctx.fillRect(x-6,y-13,12,11);ctx.fillRect(x-3,y-18,6,5);ctx.fillStyle='#ffe08a';ctx.fillRect(x-6,y-5,12,2);});
      [218,240,262].forEach(y=>{ctx.strokeStyle='#f4dc70';ctx.lineWidth=2;ctx.beginPath();ctx.arc(932,y,8,0,Math.PI*2);ctx.stroke();});
      ctx.fillStyle='#fff0a0';ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillText('DRIBBLE THROUGH THE CONES · FINISH ON TARGET',34,40);
      const touches=document.querySelector('#practice-touches');if(touches)touches.textContent=state.practiceHits;
    }else{state.home.filter(p=>!p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>!p.keeper).forEach(p=>drawPlayer(p));state.home.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));}
    const b=state.ball;ctx.fillStyle='rgba(16,27,20,.28)';ctx.fillRect(Math.round(b.x)-5,Math.round(b.y)+3,11,3);ctx.fillStyle='#fff8dc';ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,8,8);ctx.fillStyle='#232a25';ctx.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,3,3);ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,2,2);ctx.fillRect(Math.round(b.x)+2,Math.round(b.y)+2,2,2);
    if(!isCpuVsCpu()){
      if(state.chargingAction)state.charge=Math.min(1,(performance.now()-state.chargeStarted)/1300);
      const aim=state.aim;ctx.save();ctx.strokeStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillStyle=ctx.strokeStyle;ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(state.ball.x,state.ball.y);ctx.lineTo(aim.x,aim.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(aim.x,aim.y,9,0,Math.PI*2);ctx.moveTo(aim.x-15,aim.y);ctx.lineTo(aim.x+15,aim.y);ctx.moveTo(aim.x,aim.y-15);ctx.lineTo(aim.x,aim.y+15);ctx.stroke();if(state.chargingAction){ctx.fillStyle='#19251b';ctx.fillRect(aim.x-22,aim.y-23,44,5);ctx.fillStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillRect(aim.x-21,aim.y-22,42*state.charge,3);}ctx.restore();
    }
    drawStadiumWeather(ctx,state.stadium,w,h,reducedMotion.matches?0:performance.now());
    state.gameFrames[0]=requestAnimationFrame(draw);
  }
  function offBallTarget(player,direction,hasPossession,ball) {
    const role=player.index===10?'forward':player.index<=4?'defender':'midfielder';
    const progress=direction*(ball.x-480);
    const lineShift=Math.max(-48,Math.min(58,progress*.16));
    let x=player.homeX+direction*lineShift;
    let y=player.homeY+(ball.y-240)*(role==='midfielder'?.23:.14);
    if(hasPossession&&role==='forward'){
      x=ball.x+direction*105;
      y=240+(player.homeY-240)*.55+(ball.y-240)*.12;
    }else if(hasPossession&&role==='midfielder'){
      x=ball.x+direction*(42+(player.index%3)*24);
      y=player.homeY+(ball.y-240)*.2+(player.index%2?18:-18);
    }else if(hasPossession){
      x=player.homeX+direction*(25+Math.max(-20,Math.min(45,progress*.12)));
      y=player.homeY+(ball.y-240)*.12;
    }else if(role==='forward'){
      x+=direction*35;
    }
    return {x:Math.max(32,Math.min(928,x)),y:Math.max(30,Math.min(450,y))};
  }
  function releaseKeeperPass(team,keeper,direction) {
    const teammates=team==='home'?state.home:state.away;
    const opponents=team==='home'?state.away:state.home;
    const preferredReceiver=team==='home'?state.player:null;
    const receiver=chooseKeeperReceiver(keeper,teammates,opponents,direction,preferredReceiver);
    state.keeperPossession=null;
    if(!receiver)return;
    recordMatchStat(team,keeper,'passes');
    state.lastShotBy=null;
    state.lastPassBy=keeper;
    state.possessionSide=team;
    state.possessionPlayer=keeper;
    const ball=state.ball;
    const dx=receiver.x-ball.x,dy=receiver.y-ball.y,distance=Math.hypot(dx,dy)||1;
    const power=Math.max(4,Math.min(9,distance*.022));
    ball.vx=dx/distance*power;ball.vy=dy/distance*power;
    state.lastTouch=team;
    if(team==='home')toast(isCpuVsCpu()?'KEEPER PLAYS TO TEAMMATE':receiver===state.player?'KEEPER PLAYS TO YOU':'KEEPER DISTRIBUTES');
  }
  function resetAtCenter(keepPlayer=false) { state.keeperPossession=null;state.possessionSide=null;state.possessionPlayer=null;state.lastShotBy=null;state.lastPassBy=null;state.lastAssistBy=null;state.agentPlan=null;state.homeAgentPlan=null;state.agentRequestedAt=0;state.homeAgentRequestedAt=0;state.agentActionId=0;state.homeAgentActionId=0;state.ball={x:480,y:240,vx:0,vy:0};state.home.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.away.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.player=keepPlayer?state.home[state.home.indexOf(state.player)]:state.home[state.mode==='career'?careerPlayerIndex():9];if(state.player.keeper&&state.mode!=='practice'){state.player.x=state.attackRight?42:918;state.player.y=240;}else{state.player.x=state.attackRight?418:542;state.player.y=240;}state.facing={x:state.attackRight?1:-1,y:0}; }
  function resetAfterGoal(team) {
    if (state.mode === 'practice') {
      state.practiceGoals++;
      const count = document.querySelector('#practice-goals');
      if (count) count.textContent = state.practiceGoals;
      state.running = false;
      toast('NICE FINISH · TARGET HIT!');
      setTimeout(() => {
        if (state.screen === 'match') {
          resetAtCenter();
          state.running = true;
        }
      }, 700);
      return;
    }

    const side=team===0?'home':'away';
    const { player: scorerPlayer, needsShotStat } = resolveGoalScorer(
      team === 0,
      state.lastShotBy,
      state.lastPassBy,
      state.possessionPlayer,
    );
    const assister = resolveGoalAssist(team === 0, scorerPlayer, state.lastPassBy || state.lastAssistBy);
    if (needsShotStat) recordMatchStat(side, scorerPlayer, 'shots');
    recordMatchStat(side,scorerPlayer,'goals');
    if (assister) recordMatchStat(side, assister, 'assists');
    state.lastAssistBy = null;
    state.possessionSide=null;
    state.possessionPlayer=null;
    const previousTeamScore = state.score[team];
    state.score[team]++;
    document.querySelector('#score-home').textContent = state.score[0];
    document.querySelector('#score-away').textContent = state.score[1];
    const scorerName = team === 0 ? state.homeTeam.name : state.awayTeam.name;
    if (previousTeamScore === 0) playCommentaryClip('firstGoal');
    const flash = document.querySelector('#goal-flash');
    flash.classList.add('show');
    setTimeout(() => flash.classList.remove('show'), 1600);
    state.running = false;
    stopStadiumAmbience();
    const overlay = document.querySelector('#game-overlay');
    overlay?.classList.remove('hidden');
    const title = overlay?.querySelector('h2');
    if (title) title.textContent = 'GOAL!';
    const copy = overlay?.querySelector('p');
    if (copy) copy.textContent = `${scorerName} scores. Kickoff from the center.`;
    const button = document.querySelector('#start-playing');
    if (button) button.innerHTML = 'KICK OFF <span>→</span>';
    setTimeout(() => {
      if (state.screen !== 'match' || state.time >= 5400) return;
      const substitutions = applyQueuedSubstitutions();
      if (substitutions.applied || substitutions.failed) {
        toast(substitutions.failed ? 'SUBSTITUTION FAILED · CHECK TEAM MANAGEMENT' : 'SUBSTITUTION COMPLETE · KICKOFF');
      }
      resetAtCenter();
      if (state.mode === 'career' && team === 0) {
        state.career.goals++;
        state.career.xp = Math.min(100, state.career.xp + 30);
        if (state.career.xp >= 100) {
          state.career.level++;
          state.career.xp -= 100;
        }
        localStorage.setItem('ppc-career', JSON.stringify(state.career));
      }
      showSubstitutions(substitutions.changes, () => {
        state.running = true;
        startStadiumAmbience();
        overlay?.classList.add('hidden');
        if (button) button.innerHTML = 'RESUME MATCH <span>→</span>';
      });
    }, 1250);
  }
  function deliverAiSetPiece(kind,side,taker){
    const direction=side==='home'?(state.attackRight?1:-1):(state.attackRight?-1:1);
    const target=getSetPieceTarget(kind,state.ball,direction);
    if(!target)return;
    const team=state[side];
    const receiver=team.filter(player=>player!==taker&&!player.keeper)
      .sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y))[0];
    if(!receiver)return;
    receiver.x=target.x;
    receiver.y=target.y;
    const dx=target.x-state.ball.x;
    const dy=target.y-state.ball.y;
    const distance=Math.hypot(dx,dy)||1;
    const power=Math.max(3.4,Math.min(5.2,distance*.026));
    state.ball.vx=dx/distance*power;
    state.ball.vy=dy/distance*power;
    recordMatchStat(side,taker,'passes');
    state.possessionSide=side;
    state.possessionPlayer=taker;
    state.lastShotBy=null;
    state.lastPassBy=taker;
    state.lastTouch=side;
    state.lastShot=performance.now();
    toast(`${kind==='CORNER'?'CORNER CROSSED':'THROW-IN PLAYED'} · ${state[`${side}Team`].name}`);
  }
  function restartSetPiece(kind,x,y,receiver){
    state.running=false;
    const substitutions=applyQueuedSubstitutions();
    state.ball={x,y,vx:0,vy:0};
    const roster=receiver==='home'?state.home.filter(q=>!q.keeper):state.away.filter(q=>!q.keeper);
    const player=roster.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    const dir=receiver==='home'?(state.attackRight?1:-1):(state.attackRight?-1:1);
    player.x=Math.max(30,Math.min(930,x-dir*14));
    player.y=Math.max(26,Math.min(454,y+(kind==='THROW-IN'?(y<240?9:-9):0)));
    if(receiver==='home')state.player=player;
    else{player.x=x-dir*12;player.y=y;}
    if(kind==='CORNER')recordMatchStat(receiver,player,'corners');
    state.possessionSide=receiver;
    state.possessionPlayer=player;
    state.lastShotBy=null;
    state.lastPassBy=null;
    state.lastAssistBy=null;
    state.lastTouch=receiver==='home'?'away':'home';
    state.agentPlan=null;
    state.homeAgentPlan=null;
    state.agentRequestedAt=performance.now();
    state.homeAgentRequestedAt=state.agentRequestedAt;
    state.agentActionId=state.agentRequestedAt;
    state.homeAgentActionId=state.homeAgentRequestedAt;
    const subNotice=substitutions.failed?' · SUBSTITUTION FAILED':substitutions.applied?` · ${substitutions.applied} SUBSTITUTION${substitutions.applied===1?'':'S'}`:'';
    toast(`${kind} · ${receiver==='home'?state.homeTeam.name:state.awayTeam.name}${subNotice}`);
    const halfAtRestart=state.halftimeReached;
    showSubstitutions(substitutions.changes, () => {
      setTimeout(()=>{
        if(!canvas.isConnected||state.screen!=='match'||state.time>=5400||state.halftimeReached!==halfAtRestart)return;
        if(kind==='CORNER'||kind==='THROW-IN'){
          if(receiver==='away'||isCpuVsCpu())deliverAiSetPiece(kind,receiver,player);
        }
        state.running=true;
      },500);
    });
  }
  function applyQueuedSubstitutions(){
    const changes=[];
    let substitutionsFailed=0;
    for(const side of ['home','away']){
      const pending=state.pendingSubs[side];
      if(!pending)continue;
      state.pendingSubs[side]=null;
      const substitution=applySubstitution(side,pending.outIndex,pending.benchIndex);
      if(substitution)changes.push({ ...substitution, team: state[`${side}Team`] });
      else substitutionsFailed++;
    }
    return {applied:changes.length,failed:substitutionsFailed,changes};
  }
  function showSubstitutions(changes, onComplete = () => {}) {
    if (!changes.length) { onComplete(); return; }
    const screen = document.querySelector('#substitution-screen');
    let index = 0;
    const showNext = () => {
      if (!canvas.isConnected || state.screen !== 'match') return;
      if (index === changes.length) {
        screen.hidden = true;
        screen.replaceChildren();
        onComplete();
        return;
      }
      const { outgoing, replacement, team } = changes[index++];
      screen.innerHTML = `<div class="substitution-board">
        <div class="substitution-heading">SUBSTITUTION <span></span></div>
        <div class="substitution-players">
          <div class="substitution-player incoming"><small>▲ PLAYER ON</small><div class="substitution-digits" aria-hidden="true"></div><strong></strong></div>
          <div class="substitution-player outgoing"><small>▼ PLAYER OFF</small><div class="substitution-digits" aria-hidden="true"></div><strong></strong></div>
        </div></div>`;
      screen.querySelector('.substitution-heading span').textContent = team.name;
      for (const [selector, player] of [['.incoming', replacement], ['.outgoing', outgoing]]) {
        const element = screen.querySelector(selector);
        element.querySelector('strong').textContent = player.name;
        element.querySelector('.substitution-digits').innerHTML = digitalNumber(player.number);
        element.setAttribute('aria-label', `${selector === '.incoming' ? 'Player on' : 'Player off'}: number ${player.number}, ${player.name}`);
      }
      screen.hidden = false;
      setTimeout(showNext, 3000);
    };
    showNext();
  }
  function update(t){
    if(state.screen!=='match')return;
    if(state.running){
      const cpuVsCpuMatch=isCpuVsCpu();
      requestAgentPlan(t);
      if(cpuVsCpuMatch)requestAgentPlan(t,'home');
      const seconds=Math.min((t-(state.last||t))/1000,.05);
      const dt=seconds*60;
      state.time+=seconds*15;
      [...state.home,...state.away].forEach((player)=>{player.minutesPlayed+=seconds*.25;});
      const shown=Math.min(5400,Math.floor(state.time));
      const mm=String(Math.floor(shown/60)).padStart(2,'0');
      const ss=String(shown%60).padStart(2,'0');
      const timeEl=document.querySelector('#match-time');
      if(timeEl)timeEl.textContent=`${mm}:${ss}`;
      const period=document.querySelector('.score-time small');
      if(period)period.textContent=state.halftimeReached?'2ND HALF':'1ST HALF';

      const b=state.ball;
      if(!cpuVsCpuMatch){
        const p=state.player;
        let dx=(state.input.ArrowRight||state.input.d?1:0)-(state.input.ArrowLeft||state.input.a?1:0);
        let dy=(state.input.ArrowDown||state.input.s?1:0)-(state.input.ArrowUp||state.input.w?1:0);
        const len=Math.hypot(dx,dy)||1;
        dx/=len;
        dy/=len;
        if(dx||dy)state.facing={x:dx,y:dy};
        const careerPace=state.mode==='career'?(careerAttribute('PACE',careerAttribute('REFLEXES',80))/80):1;
        if(p.keeper&&state.mode!=='practice'){
          p.x=state.attackRight?42:918;
          p.y=Math.max(174,Math.min(306,p.y+dy*3.4*dt*careerPace));
        }else{
          p.x=Math.max(32,Math.min(928,p.x+dx*2.25*dt*careerPace));
          p.y=Math.max(27,Math.min(453,p.y+dy*2.25*dt*careerPace));
        }
        if(Math.hypot(p.x-b.x,p.y-b.y)<19){
          if(Math.hypot(b.vx,b.vy)<2){
            b.x=p.x+state.facing.x*14;
            b.y=p.y+state.facing.y*14;
            state.lastTouch='home';
          }else if(state.mode==='practice'&&performance.now()-state.lastPass>700){
            state.practiceHits++;
            state.lastPass=performance.now();
          }
        }
      }
      const settings=difficultyProfiles[state.difficulty];
      const move=(q,tx,ty,speed)=>{const vx=tx-q.x,vy=ty-q.y,d=Math.hypot(vx,vy)||1,step=Math.min(d,speed*dt);q.x+=vx/d*step;q.y+=vy/d*step;};
      const homeDirection=state.attackRight?1:-1;
      const awayDirection=-homeDirection;
      const moveForKeeperPossession=(player,team,direction)=>{
        const possession=state.keeperPossession;
        if(!possession)return false;
        if(possession.team===team){
          const target=offBallTarget(player,direction,true,b);
          move(player,target.x,target.y,settings.speed*.65);
          return true;
        }
        const dx=player.x-possession.keeper.x,dy=player.y-possession.keeper.y,distance=Math.hypot(dx,dy);
        if(distance<80){
          const towardPitch=possession.keeper.x<480?1:-1;
          let pushX=distance===0?towardPitch:dx/distance;
          let pushY=distance===0?0:dy/distance;
          if(pushX*towardPitch<-.35){pushX=towardPitch;pushY=0;}
          const targetX=Math.max(32,Math.min(928,possession.keeper.x+pushX*80));
          const targetY=Math.max(30,Math.min(450,possession.keeper.y+pushY*80));
          move(player,targetX,targetY,settings.speed);
        }
        return true;
      };
      const ballSpeed=Math.hypot(b.vx,b.vy);
      const homeField=state.home.filter((q)=>!q.keeper);
      const awayField=state.away.filter((q)=>!q.keeper);
      const nearestHome=[...homeField].sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      const awayChaser=[...awayField].sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      const homeHasBall=!state.keeperPossession&&nearestHome&&Math.hypot(nearestHome.x-b.x,nearestHome.y-b.y)<28&&ballSpeed<3;
      const awayHasBall=!state.keeperPossession&&awayChaser&&Math.hypot(awayChaser.x-b.x,awayChaser.y-b.y)<27&&ballSpeed<3;
      if(state.keeperPossession)registerPossession(state.keeperPossession.team,state.keeperPossession.keeper,ballSpeed);
      else if(homeHasBall)registerPossession('home',nearestHome,ballSpeed);
      else if(awayHasBall)registerPossession('away',awayChaser,ballSpeed);
      const canAiPress=performance.now()>=state.aiPressPausedUntil;
      const homeTacticalPlan=state.homeAgentPlan;
      const homePlannedPlayer=Number.isInteger(homeTacticalPlan?.chaserIndex)&&homeTacticalPlan.chaserIndex>0&&homeTacticalPlan.chaserIndex<state.home.length
        ?state.home[homeTacticalPlan.chaserIndex]:null;
      if(cpuVsCpuMatch)state.player=homePlannedPlayer||nearestHome||state.home[9];
      else if(state.mode!=='practice'&&homeHasBall&&nearestHome!==state.player)state.player=nearestHome;
      const homeChaser=homeField.filter((q)=>q!==state.player).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      const homeAttacking=homeHasBall||state.keeperPossession?.team==='home'||(state.lastTouch==='home'&&ballSpeed>=2.5)||['attack','shoot','pass'].includes(homeTacticalPlan?.action);
      const tacticalPlan=state.agentPlan;
      const plannedPlayer=tacticalPlan?state.away[tacticalPlan.chaserIndex]:null;
      const awayAttacking=awayHasBall||state.keeperPossession?.team==='away'||(state.lastTouch==='away'&&ballSpeed>=2.5)||['attack','shoot','pass'].includes(tacticalPlan?.action);

      state.home.forEach((q)=>{
        if(state.mode==='practice')return;
        if(q===state.player){
          if(!cpuVsCpuMatch)return;
          if(moveForKeeperPossession(q,'home',homeDirection))return;
          const distance=Math.hypot(q.x-b.x,q.y-b.y);
          const playerHasBall=!state.keeperPossession&&distance<27&&ballSpeed<3;
          if(homeTacticalPlan&&q===homePlannedPlayer){
            if(homeTacticalPlan.action==='pass'&&playerHasBall&&state.homeAgentActionId!==state.homeAgentRequestedAt){
              const receiver=state.home[homeTacticalPlan.receiverIndex];
              if(receiver&&receiver!==q){
                const passDistance=Math.hypot(receiver.x-b.x,receiver.y-b.y)||1;
                b.vx=(receiver.x-b.x)/passDistance*homeTacticalPlan.power;
                b.vy=(receiver.y-b.y)/passDistance*homeTacticalPlan.power;
                recordMatchStat('home',q,'passes');
                state.lastShotBy=null;
                state.lastPassBy=q;
                state.lastTouch='home';
                state.homeAgentActionId=state.homeAgentRequestedAt;
              }
            }else if(homeTacticalPlan.action==='shoot'&&playerHasBall&&state.homeAgentActionId!==state.homeAgentRequestedAt&&homeTacticalPlan.aim){
              const angle=Math.atan2(homeTacticalPlan.aim.y-b.y,homeTacticalPlan.aim.x-b.x);
              b.vx=Math.cos(angle)*homeTacticalPlan.power;
              b.vy=Math.sin(angle)*homeTacticalPlan.power;
              recordMatchStat('home',q,'shots');
              state.lastShotBy=q;
              state.lastPassBy=null;
              state.lastTouch='home';
              state.homeAgentActionId=state.homeAgentRequestedAt;
            }else if(homeTacticalPlan.action==='attack'&&playerHasBall){
              move(q,homeTacticalPlan.target.x,homeTacticalPlan.target.y,settings.speed*.9);
              b.x=q.x+homeDirection*13;
              b.y=q.y;
              b.vx=0;
              b.vy=0;
              state.lastTouch='home';
            }else if(homeTacticalPlan.action==='press'){
              if(canAiPress){
                move(q,homeTacticalPlan.target.x,homeTacticalPlan.target.y,settings.speed*settings.press);
                if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
                  b.x=q.x+homeDirection*12;
                  b.y=q.y;
                  b.vx=0;
                  b.vy=0;
                  state.lastTouch='home';
                }
              }else{
                const target=offBallTarget(q,homeDirection,homeAttacking,b);
                move(q,target.x,target.y,settings.speed*.65);
              }
            }else{
              move(q,homeTacticalPlan.target.x,homeTacticalPlan.target.y,settings.speed*.8);
            }
            return;
          }
          if(homeHasBall){
            move(q,Math.max(42,Math.min(918,b.x+homeDirection*100)),b.y+(240-b.y)*.18,settings.speed*.82);
            b.x=q.x+homeDirection*13;
            b.y=q.y;
            b.vx=0;
            b.vy=0;
            state.lastTouch='home';
            if((homeDirection>0?q.x>670:q.x<290)&&performance.now()-state.lastShot>1500){
              const goalX=homeDirection>0?952:8;
              const angle=Math.atan2(240-b.y,goalX-b.x);
              b.vx=Math.cos(angle)*settings.speed*4;
              b.vy=Math.sin(angle)*settings.speed*4;
              recordMatchStat('home',q,'shots');
              state.lastShotBy=q;
              state.lastPassBy=null;
              state.lastShot=performance.now();
            }
          }else if(canAiPress){
            move(q,b.x,b.y,settings.speed*settings.press);
            if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
              b.x=q.x+homeDirection*12;
              b.y=q.y;
              b.vx=0;
              b.vy=0;
              state.lastTouch='home';
            }
          }else{
            const target=offBallTarget(q,homeDirection,homeAttacking,b);
            move(q,target.x,target.y,settings.speed*.65);
          }
          return;
        }
        if(q.keeper){
          const goalX=homeDirection>0?42:918;
          const threat=homeDirection>0?b.x<270:b.x>690;
          const predictedY=b.y+b.vy*2.5;
          move(q,goalX,Math.max(174,Math.min(306,threat?predictedY:240)),settings.speed*settings.keeperReaction*(threat?1.55:.5));
          const possession=state.keeperPossession;
          if(possession?.keeper===q){
            b.x=Math.max(18,Math.min(942,q.x+homeDirection*12));b.y=q.y;b.vx=0;b.vy=0;
            if(performance.now()-possession.startedAt>=550)releaseKeeperPass('home',q,homeDirection);
          }
          return;
        }
        if(moveForKeeperPossession(q,'home',homeDirection))return;
        const distance=Math.hypot(q.x-b.x,q.y-b.y);
        if(q===homeChaser&&!homeAttacking&&canAiPress){
          move(q,b.x,b.y,settings.speed*settings.press*1.08);
          if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
            b.x=q.x+homeDirection*12;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='home';
          }
          return;
        }
        const target=offBallTarget(q,homeDirection,homeAttacking,b);
        move(q,target.x,target.y,settings.speed*(homeAttacking?.82:.74));
        if(distance<18&&homeAttacking&&ballSpeed<2.5)state.lastTouch='home';
      });

      state.away.forEach((q)=>{
        if(state.mode==='practice')return;
        if(q.keeper){
          const goalX=awayDirection>0?42:918;
          const threat=awayDirection>0?b.x<270:b.x>690;
          const predictedY=b.y+b.vy*2.5;
          move(q,goalX,Math.max(174,Math.min(306,threat?predictedY:240)),settings.speed*settings.keeperReaction*(threat?1.55:.5));
          const possession=state.keeperPossession;
          if(possession?.keeper===q){
            b.x=Math.max(18,Math.min(942,q.x+awayDirection*12));b.y=q.y;b.vx=0;b.vy=0;
            if(performance.now()-possession.startedAt>=550)releaseKeeperPass('away',q,awayDirection);
          }
          return;
        }
        if(moveForKeeperPossession(q,'away',awayDirection))return;
        const distance=Math.hypot(q.x-b.x,q.y-b.y);
        const playerHasBall=!state.keeperPossession&&distance<27&&ballSpeed<3;
        if(tacticalPlan&&q===plannedPlayer&&!canAiPress&&!awayHasBall){
          const target=offBallTarget(q,awayDirection,awayAttacking,b);
          move(q,target.x,target.y,settings.speed*.65);
          return;
        }
        if(tacticalPlan&&q===plannedPlayer){
          if(tacticalPlan.action==='pass'&&playerHasBall&&state.agentActionId!==state.agentRequestedAt){
            const receiver=state.away[tacticalPlan.receiverIndex];
            if(receiver){
              const passDistance=Math.hypot(receiver.x-b.x,receiver.y-b.y)||1;
              b.vx=(receiver.x-b.x)/passDistance*tacticalPlan.power;
              b.vy=(receiver.y-b.y)/passDistance*tacticalPlan.power;
              recordMatchStat('away',q,'passes');
              state.lastShotBy=null;
              state.lastPassBy=q;
              state.lastTouch='away';state.agentActionId=state.agentRequestedAt;
            }
          }else if(tacticalPlan.action==='shoot'&&playerHasBall&&state.agentActionId!==state.agentRequestedAt){
            const aim=tacticalPlan.aim,angle=Math.atan2(aim.y-b.y,aim.x-b.x);
            b.vx=Math.cos(angle)*tacticalPlan.power;b.vy=Math.sin(angle)*tacticalPlan.power;
            recordMatchStat('away',q,'shots');
            state.lastShotBy=q;
            state.lastPassBy=null;
            state.lastTouch='away';state.agentActionId=state.agentRequestedAt;
          }else if(tacticalPlan.action==='attack'&&playerHasBall){
            move(q,tacticalPlan.target.x,tacticalPlan.target.y,settings.speed*.9);
            b.x=q.x+awayDirection*13;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='away';
          }else if(tacticalPlan.action==='press'){
            if(canAiPress){
              move(q,tacticalPlan.target.x,tacticalPlan.target.y,settings.speed*settings.press);
              if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
                b.x=q.x+awayDirection*12;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='away';
              }
            }else{
              const target=offBallTarget(q,awayDirection,awayAttacking,b);
              move(q,target.x,target.y,settings.speed*.65);
            }
          }else{
            move(q,tacticalPlan.target.x,tacticalPlan.target.y,settings.speed*.8);
          }
          return;
        }
        if(!tacticalPlan&&q===awayChaser){
          if(awayHasBall){
            const targetX=Math.max(42,Math.min(918,b.x+awayDirection*100));
            const targetY=b.y+(240-b.y)*.18;
            move(q,targetX,targetY,settings.speed*.82);
            b.x=q.x+awayDirection*13;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='away';
            if((awayDirection<0?q.x<290:q.x>670)&&performance.now()-state.lastShot>1500){
              const goalX=awayDirection<0?8:952,angle=Math.atan2(240-b.y,goalX-b.x);
              b.vx=Math.cos(angle)*settings.speed*4;b.vy=Math.sin(angle)*settings.speed*4;
              recordMatchStat('away',q,'shots');
              state.lastShotBy=q;
              state.lastPassBy=null;
              state.lastShot=performance.now();state.lastTouch='away';
            }
          }else if(canAiPress){
            move(q,b.x,b.y,settings.speed*settings.press);
            if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
              b.x=q.x+awayDirection*12;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='away';
            }
          }else{
            const target=offBallTarget(q,awayDirection,awayAttacking,b);
            move(q,target.x,target.y,settings.speed*.65);
          }
          return;
        }
        const target=offBallTarget(q,awayDirection,awayAttacking,b);
        move(q,target.x,target.y,settings.speed*(awayAttacking?.84:.74));
      });
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(state.mode!=='practice'){
        const keepers=[{player:state.home[0],team:'home'},{player:state.away[0],team:'away'}];
        for(const {player:keeper,team} of keepers){
          const isLeftGoal=(team==='home')===state.attackRight;
          const nearGoal=isLeftGoal?b.x<=68&&b.vx<0:b.x>=892&&b.vx>0;
          if(!nearGoal||Math.abs(b.y-keeper.y)>=settings.keeperReach)continue;
          recordMatchStat(team,keeper,'saves');
          state.aiPressPausedUntil=performance.now()+1200;
          if(keeper!==state.player){
            const direction=team==='home'?homeDirection:awayDirection;
            state.keeperPossession={team,keeper,startedAt:performance.now()};
            state.possessionSide=team;
            state.possessionPlayer=keeper;
            b.x=Math.max(18,Math.min(942,keeper.x+direction*12));b.y=keeper.y;b.vx=0;b.vy=0;
          }else{
            b.vx=isLeftGoal?Math.max(3.2,Math.abs(b.vx)*.55):-Math.max(3.2,Math.abs(b.vx)*.55);
            b.vy=(b.y-keeper.y)*.22+(Math.random()-.5)*1.5;
            b.x=isLeftGoal?69:891;b.y=Math.max(24,Math.min(456,b.y));
            if(state.mode==='career'){state.career.careerStats.saves++;saveCareer();}
            toast('SAVE! CLEAR THE BALL');
          }
          state.lastTouch=team;
          break;
        }
      }
      b.vx*=Math.pow(.985,dt);b.vy*=Math.pow(.985,dt);
      if(b.y>GOAL_TOP&&b.y<GOAL_BOTTOM){if(state.attackRight&&b.x>943)resetAfterGoal(0);else if(state.attackRight&&b.x<17)resetAfterGoal(1);else if(!state.attackRight&&b.x<17)resetAfterGoal(0);else if(!state.attackRight&&b.x>943)resetAfterGoal(1);}
      if(state.mode==='practice'&&(b.y<16||b.y>464||b.x<16||b.x>944)){resetAtCenter();toast('BALL RESET · KEEP GOING');}
      else if(state.running&&(b.y<16||b.y>464)){const y=b.y<16?26:454;restartSetPiece('THROW-IN',Math.max(30,Math.min(930,b.x)),y,state.lastTouch==='home'?'away':'home');}
      else if(state.running&&(b.x<16||b.x>944)){const left=b.x<16;const attackTeam=(left?!state.attackRight:state.attackRight)?'home':'away';const lastTouch=state.lastTouch;const kind=lastTouch===attackTeam?'GOAL KICK':'CORNER';const receiver=kind==='CORNER'?attackTeam:(attackTeam==='home'?'away':'home');const x=kind==='CORNER'?(left?28:932):(left?52:908);const y=kind==='CORNER'?(b.y<240?28:452):240;restartSetPiece(kind,x,y,receiver);}
      if(state.time>=2700&&!state.halftimeReached&&!state.mode.includes('practice')){
        state.halftimeReached=true;state.running=false;stopStadiumAmbience();
        const substitutions=applyQueuedSubstitutions();
        if(substitutions.applied||substitutions.failed)toast(substitutions.failed?'SUBSTITUTION FAILED · CHECK TEAM MANAGEMENT':'SUBSTITUTION COMPLETE · HALF TIME');
        playMatchEffect('halftimeWhistle', 0.75);
        window.setTimeout(()=>{
          if(state.screen!=='match'||!state.sound)return;
          if(state.score[0]!==state.score[1])playCommentaryClip('halftimeLead');
        },1100);
        state.attackRight=!state.attackRight;[...state.home,...state.away].forEach(q=>{q.x=960-q.x;q.homeX=960-q.homeX;});resetAtCenter(true);
        const overlay=document.querySelector('#game-overlay');overlay?.classList.remove('hidden');
        if(overlay?.querySelector('h2'))overlay.querySelector('h2').textContent='HALF TIME.';
        if(overlay?.querySelector('p'))overlay.querySelector('p').textContent='Switching ends. Second half kickoff.';
        const button=document.querySelector('#start-playing');if(button)button.innerHTML='START SECOND HALF <span>→</span>';
        showSubstitutions(substitutions.changes);
      }
      if(state.time>=5400&&!state.mode.includes('practice')){
        state.running=false;stopStadiumAmbience();
        if(state.score[0]===state.score[1])playCommentaryClip('fullTimeDraw');
        completeCareerMatch();toast(`FULL TIME · ${state.score[0]} – ${state.score[1]}`);
        document.querySelector('#game-overlay')?.classList.remove('hidden');
        const title=document.querySelector('#game-overlay h2');if(title)title.textContent='FULL TIME.';
        const copy=document.querySelector('#game-overlay p');if(copy)copy.textContent=`Final score: ${state.score[0]} – ${state.score[1]}.`;
        const button=document.querySelector('#start-playing');if(button)button.innerHTML='VIEW RESULTS <span>→</span>';
      }
    }state.last=t;state.gameFrames[1]=requestAnimationFrame(update);}
  draw();state.gameFrames[1]=requestAnimationFrame(update);
  document.querySelector('#start-playing').addEventListener('click',()=>{
    if(document.querySelector('#substitution-screen:not([hidden])'))return;
    if(state.time>=5400){
      state.running=false;stopStadiumAmbience();stopCommentary();stopMatchEffects();
      state.screen=state.mode==='career'?'career':state.mode==='practice'?'practice':'home';renderScreen();return;
    }
    state.running=true;startStadiumAmbience();
    if(state.mode!=='practice'){
      playMatchEffect('kickoffWhistle', 0.75);
    }
    document.querySelector('#game-overlay').classList.add('hidden');canvas.focus();
  });
  document.querySelector('#game-overlay').addEventListener('click',(event)=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.pauseTab){renderPauseHub(button.dataset.pauseTab);return;}
    if(button.dataset.pauseSide){state.pauseSide=button.dataset.pauseSide;state.subSelection={outIndex:null,benchIndex:null};renderPauseHub();return;}
    if(button.dataset.subOut!==undefined){state.subSelection.outIndex=Number(button.dataset.subOut);renderPauseHub();return;}
    if(button.dataset.subIn!==undefined){state.subSelection.benchIndex=Number(button.dataset.subIn);renderPauseHub();return;}
    if(button.hasAttribute('data-sub-cancel')){state.pendingSubs[state.pauseSide]=null;renderPauseHub('team');return;}
    if(button.hasAttribute('data-sub-confirm')){
      const {outIndex,benchIndex}=state.subSelection;
      if(queueSubstitution(state.pauseSide,outIndex,benchIndex))toast('SUBSTITUTION QUEUED · NEXT DEAD BALL');
      renderPauseHub('team');
      return;
    }
    if(button.hasAttribute('data-pause-resume')){toggleGamePause();return;}
    if(button.hasAttribute('data-pause-exit'))exitMatch();
  });
  document.querySelector('#pause-game').addEventListener('click',toggleGamePause);
  document.querySelector('[data-action="exit"]').addEventListener('click',exitMatch);
  const updateAim=(e)=>{const r=canvas.getBoundingClientRect();state.aim={x:Math.max(20,Math.min(940,(e.clientX-r.left)*canvas.width/r.width)),y:Math.max(20,Math.min(460,(e.clientY-r.top)*canvas.height/r.height))};};
  canvas.addEventListener('pointermove',updateAim);
  canvas.addEventListener('pointerdown',updateAim);
  document.querySelector('#touch-controls').addEventListener('pointerdown',(event)=>{
    const move=event.target.closest('[data-move]'),action=event.target.closest('[data-touch-action]');
    if((!move&&!action)||!state.running)return;
    event.preventDefault();
    event.target.setPointerCapture(event.pointerId);
    if(move)state.input[move.dataset.move]=true;
    if(action){const key=action.dataset.touchAction==='shot'?' ':'x';window.dispatchEvent(new KeyboardEvent('keydown',{key,code:action.dataset.touchAction==='shot'?'Space':'KeyX'}));}
  });
  document.querySelector('#touch-controls').addEventListener('pointerup',(event)=>{
    const move=event.target.closest('[data-move]'),action=event.target.closest('[data-touch-action]');
    if(move)state.input[move.dataset.move]=false;
    if(action){const key=action.dataset.touchAction==='shot'?' ':'x';window.dispatchEvent(new KeyboardEvent('keyup',{key,code:action.dataset.touchAction==='shot'?'Space':'KeyX'}));}
  });
  document.querySelector('#touch-controls').addEventListener('pointercancel',(event)=>{
    const move=event.target.closest('[data-move]'),action=event.target.closest('[data-touch-action]');
    if(move)state.input[move.dataset.move]=false;
    if(action){const key=action.dataset.touchAction==='shot'?' ':'x';window.dispatchEvent(new KeyboardEvent('keyup',{key,code:action.dataset.touchAction==='shot'?'Space':'KeyX'}));}
  });
  canvas.setAttribute('tabindex','0');
  if (state.mode !== 'practice') showMatchIntro();
}

app.addEventListener('input',(event)=>{
  if(state.screen!=='career')return;
  const control=event.target;
  if(control.matches('[data-career-name]')){
    const name=control.value.replace(/[<>]/g,'').slice(0,18);
    if(name!==control.value)control.value=name;
    state.career.name=name;
    if(name.trim())saveCareer();
    updateCareerIdentityPreview();
    return;
  }
  if(control.matches('[data-career-number]')){
    const number=Number(control.value);
    if(control.value===''||!Number.isInteger(number)||number<1||number>99)return;
    state.career.number=number;
    saveCareer();
    updateCareerIdentityPreview();
    return;
  }
  const appearanceKey=control.dataset.careerAppearance;
  if(!appearanceKey)return;
  if(appearanceKey==='hairStyle'){
    if(!careerHairStyles.includes(control.value))return;
  }else if(!['skinTone','hairColor'].includes(appearanceKey)||!/^#[\da-f]{6}$/i.test(control.value)){
    return;
  }
  state.career.appearance[appearanceKey]=control.value;
  saveCareer();
  updateCareerIdentityPreview();
});
app.addEventListener('change',(event)=>{
  const control=event.target;
  if (control.matches('[data-stadium]')) {
    if (!Object.hasOwn(stadiumConditions, control.value)) throw new Error(`Unknown stadium condition: ${control.value}`);
    state.stadium = control.value;
    saveSettings();
    updateStadiumDisplay();
    return;
  }
  if (state.screen === 'practice') {
    if (control.matches('[data-practice-category]')) {
      if (!Object.hasOwn(teams, control.value)) throw new Error(`Unknown training category: ${control.value}`);
      state.practiceCategory = control.value;
      state.practiceTeam = teams[control.value][0].code;
      state.practicePlayer = 0;
      practiceScreen();
    } else if (control.matches('[data-practice-team]')) {
      if (!teams[state.practiceCategory].some((team) => team.code === control.value)) throw new Error(`Unknown training team: ${control.value}`);
      state.practiceTeam = control.value;
      state.practicePlayer = 0;
      practiceScreen();
    } else if (control.matches('[data-practice-player]')) {
      if (control.value === 'career') {
        state.practicePlayer = 'career';
        return;
      }
      const index = Number(control.value);
      const players = [...playerRosters[state.practiceTeam], ...playerBenches[state.practiceTeam]];
      if (!Number.isInteger(index) || !players[index]) throw new Error(`Unknown training player: ${control.value}`);
      state.practicePlayer = index;
    }
    return;
  }
  if(state.screen!=='career')return;
  if(control.matches('[data-career-club]')){
    if(!teams.clubs.some((team)=>team.name===control.value))throw new Error(`Unknown career club: ${control.value}`);
    state.career.club=control.value;
    saveCareer();
    renderScreen();
  }else if(control.matches('[data-career-name]')){
    state.career.name=normalizeCareerName(control.value)||defaultCareer.name;
    control.value=state.career.name;
    saveCareer();
    updateCareerIdentityPreview();
  }else if(control.matches('[data-career-number]')){
    const number=Number(control.value);
    if(control.value===''||!Number.isInteger(number)||number<1||number>99){
      control.value=String(state.career.number);
      control.setAttribute('aria-invalid','true');
      return;
    }
    control.removeAttribute('aria-invalid');
    state.career.number=number;
    saveCareer();
    updateCareerIdentityPreview();
  }
});
app.addEventListener('click',(e)=>{
  const matchModeChoice=e.target.closest('[data-match-mode]');
  if(matchModeChoice){
    state.exhibitionMode=matchModeChoice.dataset.matchMode;
    document.querySelectorAll('[data-match-mode]').forEach((button)=>{
      const selected=button===matchModeChoice;
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    return;
  }
  const roleChoice=e.target.closest('[data-career-role]'),positionChoice=e.target.closest('[data-career-position]'),styleChoice=e.target.closest('[data-career-style]');
  if(roleChoice){state.career.role=roleChoice.dataset.careerRole;state.career.position=careerBuilds[state.career.role].positions[0];state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();return;}
  if(positionChoice){const role=Object.entries(careerBuilds).find(([,build])=>build.positions.includes(positionChoice.dataset.careerPosition));if(role){state.career.role=role[0];state.career.position=positionChoice.dataset.careerPosition;state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();}return;}
  if(styleChoice){state.career.style=styleChoice.dataset.careerStyle;saveCareer();renderScreen();return;}
  const nav=e.target.closest('[data-nav]'),action=e.target.closest('[data-action]'),diff=e.target.closest('[data-difficulty]');if(nav){state.screen=nav.dataset.nav;renderScreen();}if(action){const a=action.dataset.action;if(a==='close-settings')settingsDialog.close();if(a==='career'){state.screen='career';renderScreen();}if(a==='practice'){state.screen='practice';renderScreen();}if(a==='quick'){startGame('exhibition');}if(a==='kickoff'){startGame('exhibition',state.exhibitionMode);}if(a==='career-match'){startGame('career');}if(a==='practice-start'){startGame('practice');}}if(diff){state.difficulty=diff.dataset.difficulty;saveSettings();document.querySelectorAll('[data-difficulty]').forEach(b=>b.classList.toggle('selected',b===diff));}
});
app.addEventListener('click',(event)=>{
  const button=event.target.closest('#difficulty-toggle');
  if(!button)return;
  const levels=Object.keys(difficultyProfiles);
  state.difficulty=levels[(levels.indexOf(state.difficulty)+1)%levels.length];
  state.agentPlan=null;
  state.agentRequestedAt=0;
  state.homeAgentPlan=null;
  state.homeAgentRequestedAt=0;
  saveSettings();
  button.textContent=`AI · ${state.difficulty.toUpperCase()} ↻`;
  button.setAttribute('aria-label',`Cycle AI difficulty; currently ${state.difficulty}`);
  toast(`AI DIFFICULTY · ${state.difficulty.toUpperCase()}`);
});
const actionForKey=(e)=>e.code==='Space'||e.key===' '||e.key==='Spacebar'?'shot':e.key.toLowerCase()==='x'?'pass':null;
window.addEventListener('keydown',(e)=>{
  if(document.querySelector('#match-intro[open]'))return;
  if(e.key==='Escape'&&state.screen==='match'&&state.time<5400){e.preventDefault();toggleGamePause();return;}
  if(state.screen==='match'&&isCpuVsCpu()){
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    return;
  }
  if(e.key==='Tab'&&state.screen==='match'&&state.mode!=='practice'&&state.running){e.preventDefault();const roster=state.home.filter((player)=>!player.keeper);state.player=roster[(roster.indexOf(state.player)+1)%roster.length];return;}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  state.input[e.key]=true;
  const action=actionForKey(e);
  if(action&&state.screen==='match'&&state.running&&!e.repeat){state.chargingAction=action;state.chargeStarted=performance.now();state.charge=0;}
});
window.addEventListener('keyup',(e)=>{
  state.input[e.key]=false;
  if(state.screen==='match'&&isCpuVsCpu())return;
  const action=actionForKey(e);
  if(action&&state.chargingAction===action){
    const charge=Math.min(1,(performance.now()-state.chargeStarted)/1300);
    state.charge=charge;
    const b=state.ball,p=state.player;
    const distance=Math.hypot(p.x-b.x,p.y-b.y);
    const shotFactor=state.mode==='career'?.78+careerAttribute('FINISHING',careerAttribute('REFLEXES',80))/360:1;
    const passFactor=state.mode==='career'?.78+careerAttribute('PASSING',careerAttribute('KICKING',80))/360:1;
    if(distance<82){
      if(distance>19&&Math.hypot(b.vx,b.vy)<2){b.x=p.x+state.facing.x*14;b.y=p.y+state.facing.y*14;}
      if(state.mode==='career'){
        if(state.career.role==='midfielder'&&action==='pass')state.career.careerStats.keyPasses++;
        if(state.career.role==='defender'&&((state.attackRight&&b.x<480)||(!state.attackRight&&b.x>480)))state.career.careerStats.clearances++;
        saveCareer();
      }
      if(action==='shot'){
        recordMatchStat('home',p,'shots');
        state.lastShotBy=p;
        state.lastPassBy=null;
        launchBall((5.2+charge*9.3)*shotFactor,state.aim.x,state.aim.y);
        toast(charge>.72?'POWER SHOT!':'SHOT!');
      }else{
        recordMatchStat('home',p,'passes');
        state.lastShotBy=null;
        state.lastPassBy=p;
        launchBall((3+charge*5)*passFactor,state.aim.x,state.aim.y);
        state.lastPass=performance.now();
        toast('PASS!');
      }
    }else toast('GET TO THE BALL FIRST');
    state.chargingAction=null;
    setTimeout(()=>{state.charge=0;},100);
  }
});
window.addEventListener('blur',()=>{state.input={};state.chargingAction=null;state.charge=0;});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.screen==='match'&&state.running)toggleGamePause();});
renderScreen();
