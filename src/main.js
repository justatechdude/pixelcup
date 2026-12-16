import './style.css';
import { difficultyProfiles } from '../shared/difficulty.js';
import { chooseKeeperReceiver } from '../shared/keeper-pass.js';
import { calculatePerformanceRating, createStatLine, recordStat, resolveGoalAssist, resolveGoalScorer } from '../shared/match-stats.js';
import { attributeValue, availablePoints, sanitizeUpgrades, upgradeAttribute } from '../shared/career-attributes.js';
import { overallRating } from '../shared/career-rating.js';
import { buildPostInterview, buildPreInterview, clampFans, fanRapportChange, interviewXpBonus } from '../shared/interviews.js';
import { LOAN_MATCHES, STATUS_LABELS, averageRating, buildMoveLines, buildOfferMeeting, buildStatusMeeting, buildWindowMeeting, evaluateOffer, evaluateStanding, nextSquadStatus, pickCutscene, pickOffers, SQUAD_STATUSES } from '../shared/story.js';
import { calculateMatchXp } from '../shared/career-xp.js';
import { renderCareerRecords } from './career-records-view.js';
import { standings } from '../shared/career-records.js';
import { availableAwardCeremonies, awardScene, ballonCountdown, buildAwardCandidates, competitionStage, decideDomesticChampions, decideLeagueChampion, decideSeasonAwards, teamTrophyForMatch } from '../shared/career-awards.js';
import { drawBallonCeremony } from './ballon-ceremony.js';
import { ceremonyLineup, drawAwardCeremony } from './award-ceremony.js';
import { decideFoulCard, getTrainingScenario, isInPenaltyBox, trainingScenarios } from '../shared/training-scenarios.js';
import { applyPlayerSubstitution, chooseAutoSubstitution } from '../shared/match-substitutions.js';
import { careerCompetition, matchClockAdvance, shootoutWinner, EXTRA_TIME_END, EXTRA_TIME_HALF } from '../shared/competitions.js';
import { getSetPieceTarget } from '../shared/set-pieces.js';
import { playerBenches, playerRosters } from './player-rosters.js';
import { digitalNumber } from './substitution-board.js';
import { careerFacialHairStyles, careerHairStyles, drawPlayerSprite, selectGoalkeeperKits } from './player-sprite.js';
import { availableKits, selectMatchKits } from './match-kits.js';
import { additionalClubs } from './european-clubs.js';
import { clubLeagueByCode, leagueClubs } from './league-clubs.js';
import { restOfWorldClubs } from './rest-of-world.js';
import { secondDivisionClubs } from './second-division-clubs.js';
import { additionalInternationalTeams } from './international-teams.js';
import { WORLD_CUP_CODES, worldCupTeams } from './world-cup-teams.js';
import { escapeHtml, groupStartingLineup, renderStartingLineup } from './match-intro.js';
import { teamCoaches } from './team-coaches.js';
import { stadiumConditions, drawStadiumPitch, drawStadiumWeather } from './stadium-conditions.js';
import { createAgentPlan } from '../shared/agent-core.js';
import { simulateRemainingMatch } from '../shared/simulate-match.js';
import { completeRecordedMatchdays, generateDomesticMatchday } from '../shared/career-fixtures.js';
import { backfillSecondDivisionMatchdays, recordSecondDivisionMatchday, secondDivisionResults } from '../shared/second-division-season.js';
import { DOMESTIC_LEAGUES, FULL_SEASON_BREAKS, FULL_SEASON_MATCHDAYS, scheduledLeagueFixture } from '../shared/league-schedule.js';
import { SECOND_DIVISIONS } from '../shared/league-schedule.js';
import { decideSeasonMovement, domesticCupOpponent, europeanPlaces, seasonLeagueClubs } from '../shared/career-structure.js';
import { ensureWorldCup, recordWorldCupResult, worldCupFixture } from '../shared/world-cup.js';
import { careerSquad, developCareerReserves, generateReserveIntake, generateTransferRumors } from '../shared/career-development.js';
import { resolveTransferRumors, transferredSquad } from '../shared/career-transfers.js';
import { careerShirtNumber, renderCareerShirtNumberSelector, takenCareerShirtNumbers } from './career-shirt-numbers.js';

const FLAG_ENGLAND = '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}';
const GOAL_TOP = 480 * .39;
const GOAL_BOTTOM = 480 * .61;

const teams = {
  international: [
    { name: 'USA', code: 'USA', color: '#e84b54', accent: '#f5f1e5', flag: '🇺🇸', stars: 4 },
    { name: 'Brazil', code: 'BRA', color: '#f3ce4d', accent: '#278552', flag: '🇧🇷', stars: 5 },
    { name: 'Japan', code: 'JPN', color: '#ef5260', accent: '#f4f0e7', flag: '🇯🇵', stars: 4 },
    { name: 'France', code: 'FRA', color: '#4167bd', accent: '#f3f0e5', flag: '🇫🇷', stars: 5 },
    { name: 'England', code: 'ENG', color: '#f0eee3', accent: '#d8484c', flag: FLAG_ENGLAND, stars: 4 },
    { name: 'Mexico', code: 'MEX', color: '#2d9162', accent: '#f2f0df', flag: '🇲🇽', stars: 4 },
    { name: 'Nigeria', code: 'NGA', color: '#36a879', accent: '#f2f0e5', flag: '🇳🇬', stars: 3 },
    { name: 'Spain', code: 'ESP', color: '#dc5550', accent: '#e9c951', flag: '🇪🇸', stars: 5 },
    ...additionalInternationalTeams.international,
    ...worldCupTeams.map(([name, code, color, accent, flag, stars]) => ({ name, code, color, accent, flag, stars })),
  ],
  women: [
    { name: 'USA W', code: 'USW', color: '#e84b54', accent: '#f5f1e5', flag: '🇺🇸', stars: 5 },
    { name: 'Brazil W', code: 'BRW', color: '#f3ce4d', accent: '#278552', flag: '🇧🇷', stars: 4 },
    { name: 'Japan W', code: 'JPW', color: '#ef5260', accent: '#f4f0e7', flag: '🇯🇵', stars: 4 },
    { name: 'France W', code: 'FRW', color: '#4167bd', accent: '#f3f0e5', flag: '🇫🇷', stars: 4 },
    { name: 'England W', code: 'ENW', color: '#f0eee3', accent: '#d8484c', flag: FLAG_ENGLAND, stars: 5 },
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
    ...leagueClubs,
  ].map((team) => ({ ...team, league: clubLeagueByCode[team.code] })),
  restOfWorld: [
    ...restOfWorldClubs.map((team) => ({ ...team, league: ({
      AEK: 'GREEK SUPER LEAGUE', BRU: 'BELGIAN PRO LEAGUE', SHK: 'UKRAINIAN PREMIER LEAGUE',
      BDG: 'NORWEGIAN ELITESERIEN', VIK: 'NORWEGIAN ELITESERIEN', FEN: 'TURKISH SUPER LIG',
      GAL: 'TURKISH SUPER LIG', FEY: 'EREDIVISIE', PSV: 'EREDIVISIE', LASK: 'AUSTRIAN BUNDESLIGA',
      SLP: 'CZECH FIRST LEAGUE', SAB: 'AZERBAIJAN PREMIER LEAGUE', SLB: 'SLOVAK FIRST FOOTBALL LEAGUE',
    })[team.code] || 'REST OF WORLD' })),
    ...secondDivisionClubs,
  ],
};
const legacyClubs = teams.clubs.filter((team) => !leagueClubs.some((club) => club.code === team.code));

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
const defaultCareerAppearance = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short', facialHair: 'clean-shaven' };
const defaultCareer = {
  name: 'Rookie', number: 10, internationalNumber: null, appearance: defaultCareerAppearance, nationality: 'USA', club: 'Manchester City', level: 1, xp: 20, goals: 0, role: 'attacker',
  position: 'ST', style: 'st-0', season: 1, matchday: 1, appearances: 0, scheduleVersion: 2,
  international: false, internationalCaps: 0, storyBeat: 0,
  careerStats: { keyPasses: 0, clearances: 0, saves: 0 }, records: [], simulatedFixtures: [], awards: [], awardCeremonies: [], reservePlayers: [], reserveIntakeSeasons: [], transferRumors: [], playerTransfers: [], upgrades: {}, fans: 50, form: [], ratings: [], loan: null, pendingWindow: null, status: 'rotation',
};
function normalizeCareerName(value) {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, 18) : '';
}
function loadCareer(rawSave) {
  try {
    const raw = rawSave ?? localStorage.getItem('ppc-career');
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
      scheduleVersion: saved.scheduleVersion === 1 || saved.scheduleVersion === 2
        ? saved.scheduleVersion
        : (saved.matchday > 1 || saved.season > 1 || saved.records?.length ? 1 : 2),
      name: normalizeCareerName(saved.name) || defaultCareer.name,
      number: Number.isInteger(saved.number) && saved.number >= 1 && saved.number <= 99 ? saved.number : defaultCareer.number,
      internationalNumber: Number.isInteger(saved.internationalNumber) && saved.internationalNumber >= 1 && saved.internationalNumber <= 99 ? saved.internationalNumber : null,
      appearance: {
        skinTone: validColor(savedAppearance.skinTone) ? savedAppearance.skinTone : defaultCareerAppearance.skinTone,
        hairColor: validColor(savedAppearance.hairColor) ? savedAppearance.hairColor : defaultCareerAppearance.hairColor,
        hairStyle: careerHairStyles.includes(savedAppearance.hairStyle) ? savedAppearance.hairStyle : defaultCareerAppearance.hairStyle,
        facialHair: careerFacialHairStyles.includes(savedAppearance.facialHair) ? savedAppearance.facialHair : defaultCareerAppearance.facialHair,
      },
      club: teams.clubs.some((team) => team.name === club) ? club : defaultCareer.club,
      nationality: teams.international.some((team) => team.code === saved.nationality && !team.name.endsWith(' W')) ? saved.nationality : defaultCareer.nationality,
      careerStats: { ...defaultCareer.careerStats, ...saved.careerStats },
      records: Array.isArray(saved.records) ? saved.records : [],
      simulatedFixtures: Array.isArray(saved.simulatedFixtures) ? saved.simulatedFixtures : [],
      reservePlayers: Array.isArray(saved.reservePlayers) ? saved.reservePlayers : [],
      reserveIntakeSeasons: Array.isArray(saved.reserveIntakeSeasons) ? saved.reserveIntakeSeasons : [],
      transferRumors: Array.isArray(saved.transferRumors) ? saved.transferRumors : [],
      playerTransfers: Array.isArray(saved.playerTransfers) ? saved.playerTransfers : [],
      awards: Array.isArray(saved.awards) ? saved.awards : [],
      awardCeremonies: Array.isArray(saved.awardCeremonies) ? saved.awardCeremonies : [],
      upgrades: sanitizeUpgrades(saved.upgrades),
      fans: clampFans(Number.isFinite(saved.fans) ? saved.fans : 50),
      ratings: Array.isArray(saved.ratings) ? saved.ratings.filter((r) => Number.isFinite(r)).slice(-6) : [],
      loan: saved.loan && Number.isInteger(saved.loan.matchesLeft) && teams.clubs.some((t) => t.name === saved.loan.parent) ? { parent: saved.loan.parent, matchesLeft: saved.loan.matchesLeft } : null,
      status: SQUAD_STATUSES.includes(saved.status) ? saved.status : 'rotation',
      pendingWindow: saved.pendingWindow === 'winter' || saved.pendingWindow === 'summer' ? saved.pendingWindow : null,
      form: Array.isArray(saved.form) ? saved.form.filter((r) => ['W', 'D', 'L'].includes(r)).slice(-5) : [],
    };
  } catch (error) {
    console.warn('Career save could not be loaded; starting a new career.', error);
    return { ...defaultCareer, careerStats: { ...defaultCareer.careerStats }, records: [], simulatedFixtures: [], awards: [], awardCeremonies: [], upgrades: {} };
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
function loadExhibitionLineups() {
  try {
    const saved = JSON.parse(localStorage.getItem('ppc-exhibition-lineups') || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch (error) {
    console.warn('Exhibition lineups could not be loaded; using default squads.', error);
    return {};
  }
}
function saveExhibitionLineups() {
  try {
    localStorage.setItem('ppc-exhibition-lineups', JSON.stringify(state.exhibitionLineups));
  } catch (error) {
    console.warn('Exhibition lineups could not be saved in this browser.', error);
  }
}
function exhibitionSquad(team) {
  const fullSquad = [...playerRosters[team.code], ...playerBenches[team.code]];
  const saved = state.exhibitionLineups[team.code];
  const valid = Array.isArray(saved) && saved.length === 11 && saved.every((index, slot) => Number.isInteger(index) && index >= 0 && index < fullSquad.length && fullSquad[index].position === playerRosters[team.code][slot].position) && new Set(saved).size === 11;
  const starterIndices = valid ? saved : playerRosters[team.code].map((_, index) => index);
  const selected = new Set(starterIndices);
  return { starterIndices, starters: starterIndices.map((index) => fullSquad[index]), bench: fullSquad.filter((_, index) => !selected.has(index)) };
}
const savedSettings = loadSettings();
const state = {
  screen: 'home', mode: 'exhibition', category: 'international', homeTeam: teams.international[0], awayTeam: teams.international[1],
  exhibitionMode: 'player',
  careerControlMode: 'player',
  kitSelections: { exhibition: null, career: null }, matchKits: null,
  practiceCategory: 'international', practiceTeam: 'USA', practicePlayer: 0, practiceScenario: 'dribbling', practiceUser: null, practiceTab: 'drills', exhibitionLineups: loadExhibitionLineups(),
  newsLeague: null,
  deadBall: null, lastFoulAt: 0, referee: null, slideRequested: false, scenarioDeadline: 0, scenarioClockStarted: false, joy: { x: 0, y: 0 }, replayBuf: [], replay: null, offside: null, exemptNextKick: false, prevBallSpeed: 0,
  difficulty: savedSettings.difficulty, sound: savedSettings.sound, stadium: savedSettings.stadium, player: { x: 215, y: 270, vx: 0, vy: 0 }, ball: { x: 235, y: 273, vx: 0, vy: 0 },
  aim: { x: 810, y: 240 }, charge: 0, chargingAction: null, chargeStarted: 0, facing: { x: 1, y: 0 },
  home: [], away: [], bench: { home: [], away: [] }, matchFacts: { home: createStatLine(), away: createStatLine() },
  substitutionsUsed: { home: 0, away: 0 }, pendingSubs: { home: null, away: null },
  pauseTab: 'team', pauseSide: 'home', subSelection: { outIndex: null, benchIndex: null },
  possessionSide: null, possessionPlayer: null, lastShotBy: null, lastPassBy: null, lastAssistBy: null,
  score: [0, 0], time: 0, running: false, last: 0, input: {}, lastPass: 0, attackRight: true, halftimeReached: false, halfToken: 0, matchEnd: 5400, fullTime: false, knockout: false, shootout: null, matchLog: [], sentOff: { home: [], away: [] }, competition: 'FRIENDLY', lastTouch: 'away',
  careerPassRequestedAt: 0,
  career: loadCareer(), recordsSeason: null,
  toast: '', toastTimer: 0, lastShot: 0, practiceHits: 0, practiceGoals: 0, gameFrames: [null, null],
  agentPlan: null, agentPending: false, agentRequestedAt: 0, agentLastError: '', agentActionId: 0, keeperPossession: null, aiPressPausedUntil: 0,
  homeAgentPlan: null, homeAgentPending: false, homeAgentRequestedAt: 0, homeAgentLastError: '', homeAgentActionId: 0,
};

function isCpuVsCpu() {
  return state.mode === 'exhibition' && state.exhibitionMode === 'cpu-vs-cpu';
}

function isPlayerOnlyCareer() {
  return state.mode === 'career' && state.careerControlMode === 'player' && !state.careerOut;
}

function allowsTeamControl() {
  return !isPlayerOnlyCareer();
}

function recordMatchStat(side, player, stat) {
  recordStat(state.matchFacts[side], player, stat);
  if (stat === 'shots' && player) {
    const right = side === 'home' ? state.attackRight : !state.attackRight;
    player.awardShotDistance = state.deadBall?.kind === 'PENALTY' ? 0 : Math.hypot((state.ball.x - (right ? 952 : 8)) * 105 / 960, (state.ball.y - 240) * 68 / 480);
  }
}

function addLog(kind, text) {
  state.matchLog.push({ minute: Math.min(120, Math.floor(state.time / 60)), kind, text });
}

function registerPossession(side, player, ballSpeed) {
  if (side !== 'home') state.careerPassRequestedAt = 0;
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
  } else if (tab === 'log') {
    const entries = state.matchLog.length
      ? state.matchLog.map((entry) => `<li class="log-${entry.kind}"><b>${entry.minute}'</b><span>${escapeHtml(entry.text)}</span></li>`).join('')
      : '<li><span>No events yet.</span></li>';
    panel = `<ul class="pause-match-log" aria-label="Match log">${entries}</ul>`;
  } else if (tab === 'facts') {
    const stats = ['shots', 'passes', 'saves', 'goals', 'assists', 'interceptions', 'takeaways', 'corners', 'fouls', 'yellowCards', 'redCards', 'offsides'];
    const labels = { shots: 'SHOTS', passes: 'PASSES', saves: 'SAVES', goals: 'GOALS', assists: 'ASSISTS', interceptions: 'INTERCEPTIONS', takeaways: 'TAKEAWAYS', corners: 'CORNERS', fouls: 'FOULS', yellowCards: 'YELLOW CARDS', redCards: 'RED CARDS', offsides: 'OFFSIDES' };
    panel = `<div class="pause-facts-table" role="table" aria-label="Match facts">
      <div class="pause-fact-row pause-fact-heading" role="row"><span>${escapeHtml(state.homeTeam.code)}</span><span>MATCH FACTS</span><span>${escapeHtml(state.awayTeam.code)}</span></div>
      ${stats.map((stat) => `<div class="pause-fact-row" role="row"><b>${state.matchFacts.home[stat]}</b><span>${labels[stat]}</span><b>${state.matchFacts.away[stat]}</b></div>`).join('')}
    </div>
    <p class="pause-help">Assists are credited to the teammate whose pass leads to a goal. Other match stats update as they happen.</p>`;
  } else {
    const players = [...team, ...bench, ...state.sentOff[side]]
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
        <small>G ${player.matchStats.goals} · A ${player.matchStats.assists} · S ${player.matchStats.shots} · P ${player.matchStats.passes} · SV ${player.matchStats.saves}${player.matchStats.yellowCards?' · 🟨':''}${player.matchStats.redCards?' · 🟥':''}</small>
        <b>${rating === null ? 'DNP' : rating.toFixed(1)}</b>
      </div>`).join('')}
    </div>`;
  }

  hub.innerHTML = `<div class="pause-hub-heading">
    <div><small>PIXEL PARK · ${escapeHtml(sideCode)}</small><h2>${state.fullTime ? 'FULL TIME' : 'MATCH PAUSED'}</h2></div>
    <span class="pause-score">${state.score[0]} <i>–</i> ${state.score[1]}${state.shootout ? `<small> (${state.shootout.goals[0]}–${state.shootout.goals[1]} pens)</small>` : ''}</span>
  </div>
  <div class="pause-tabs" role="tablist" aria-label="Pause menu">
    ${state.fullTime ? '' : `<button type="button" role="tab" data-pause-tab="team" aria-selected="${tab === 'team'}" class="${tab === 'team' ? 'selected' : ''}">TEAM MANAGEMENT</button>`}
    <button type="button" role="tab" data-pause-tab="log" aria-selected="${tab === 'log'}" class="${tab === 'log' ? 'selected' : ''}">MATCH LOG</button>
    <button type="button" role="tab" data-pause-tab="facts" aria-selected="${tab === 'facts'}" class="${tab === 'facts' ? 'selected' : ''}">MATCH FACTS</button>
    <button type="button" role="tab" data-pause-tab="performance" aria-selected="${tab === 'performance'}" class="${tab === 'performance' ? 'selected' : ''}">PERFORMANCE</button>
  </div>
  <div class="pause-panel">${panel}</div>
  <div class="pause-hub-footer">
    ${state.fullTime ? '<button type="button" class="pixel-button" data-pause-exit>VIEW RESULTS <span>→</span></button>' : `<button type="button" class="pixel-button" data-pause-resume>RESUME MATCH <span>→</span></button>
    <button type="button" class="exit-match" data-pause-sim>SIM TO END</button>
    <button type="button" class="exit-match" data-pause-exit>EXIT MATCH</button>`}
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
  state.pendingSubs[side] = { outIndex, benchIndex, outPlayer: state[side][outIndex] };
  return true;
}

function normalizeCareerState() {
state.career.role = careerBuilds[state.career.role] ? state.career.role : 'attacker';
if (!state.career.position) state.career.position = 'ST';
if (!careerBuilds[state.career.role].positions.includes(state.career.position)) state.career.position = careerBuilds[state.career.role].positions[0];
if (!profilesForCareerPosition(state.career.position).some((profile) => profile.id === state.career.style)) state.career.style = profilesForCareerPosition(state.career.position)[0].id;
state.career.season ||= 1; state.career.matchday ||= 1; state.career.appearances ||= 0; state.career.internationalCaps ||= 0; state.career.storyBeat ||= 0;
if (state.career.scheduleVersion === 2 && !FULL_SEASON_BREAKS.includes(state.career.matchday)) state.career.international = false;
state.career.careerStats = {keyPasses:0,clearances:0,saves:0,...(state.career.careerStats||{})};
}
normalizeCareerState();
function callupCriterion(){const criteria={attacker:{label:'GOALS',value:state.career.goals,required:2},midfielder:{label:'KEY PASSES',value:state.career.careerStats.keyPasses,required:8},defender:{label:'CLEARANCES',value:state.career.careerStats.clearances,required:5},goalkeeper:{label:'SAVES',value:state.career.careerStats.saves,required:4}};return criteria[state.career.role];}
function selectedCareerProfile() { const profiles=profilesForCareerPosition(state.career.position);return profiles.find((profile) => profile.id === state.career.style) || profiles[0]; }
const MAX_CAREER_SLOTS = 6;
function readCareerSlots() {
  try {
    const slots = JSON.parse(localStorage.getItem('ppc-career-slots') || '[]');
    return Array.isArray(slots) ? slots.filter((slot) => slot && typeof slot.id === 'string' && slot.career) : [];
  } catch { return []; }
}
function activeCareerId() {
  let id = localStorage.getItem('ppc-career-active');
  if (!id) { id = `career-${Date.now().toString(36)}`; localStorage.setItem('ppc-career-active', id); }
  return id;
}
function saveCareer() {
  try {
    localStorage.setItem('ppc-career', JSON.stringify(state.career));
    const id = activeCareerId(), slots = readCareerSlots(), entry = { id, savedAt: Date.now(), career: state.career };
    const index = slots.findIndex((slot) => slot.id === id);
    if (index < 0) slots.push(entry); else slots[index] = entry;
    localStorage.setItem('ppc-career-slots', JSON.stringify(slots));
  } catch (error) {
    console.warn('Career progress could not be saved in this browser.', error);
  }
  updateCareerIdentityPreview();
}
function updateCareerIdentityPreview() {
  const name = state.career.name || defaultCareer.name;
  const number = careerShirtNumber(state.career, state.career.international);
  const initial = name.trim().charAt(0) || '?';
  const avatar = document.querySelector('.avatar');
  if (avatar) avatar.textContent = initial;
  const level = document.querySelector('.profile-xp');
  if (level) level.innerHTML = `LV ${state.career.level} <i>✦</i>`;
  const profileName = document.querySelector('.profile-name');
  if (profileName) profileName.innerHTML = `${escapeHtml(name)}<small>${escapeHtml(state.career.position)} · ${escapeHtml(selectedCareerProfile().name.toUpperCase())} · OVR ${careerOverall()}</small>`;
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
  if (numberPreview) numberPreview.textContent = `#${number}`;
  const editorName = document.querySelector('#career-editor-name');
  if (editorName) editorName.textContent = name;
  const editorNumber = document.querySelector('#career-editor-number');
  if (editorNumber) editorNumber.textContent = `#${number} · ${state.career.position}`;
  drawCareerCharacterPreview();
  if (state.mode === 'career' && state.player) {
    state.player.name = name;
    state.player.number = String(number);
    state.player.appearance = { ...state.career.appearance };
  }
}
function drawCareerCharacterPreview() {
  const canvas = document.querySelector('#career-character-preview');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const team = careerPreviewTeam();
  const selection = state.kitSelections.career;
  const selectedKit = selection?.key?.startsWith(`${team.code}:`) ? selection.home : 'home';
  const kit = availableKits(team).find((choice) => choice.id === selectedKit) || availableKits(team).find((choice) => choice.id === 'home') || team;
  const number = careerShirtNumber(state.career, state.career.international);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  drawPlayerSprite(ctx, {
    appearance: state.career.appearance,
    number: String(number),
    color: kit.color,
    accent: kit.accent,
    kitPattern: kit.pattern,
    keeper: state.career.position === 'GK',
  }, 26, 25);
  const hairStyle = state.career.appearance.hairStyle.replaceAll('-', ' ');
  canvas.setAttribute('aria-label', `${state.career.name || defaultCareer.name}, number ${number}, ${state.career.position}, ${hairStyle === 'bald' ? 'bald' : `${hairStyle} hair`}`);
}
function careerClub() {
  const team = teams.clubs.find((club) => club.name === state.career.club);
  if (!team) throw new Error(`Unknown career club: ${state.career.club}`);
  return team;
}
function careerNationalTeam() {
  return teams.international.find((team) => team.code === state.career.nationality) || teams.international[0];
}
function careerPreviewTeam() {
  if (state.mode === 'career' && state.screen === 'match' && state.homeTeam) return state.homeTeam;
  return state.career.international ? careerNationalTeam() : careerClub();
}
function seasonClubs(season = state.career.season) {
  return seasonLeagueClubs(state.career, season, teams.clubs, secondDivisionClubs);
}
function careerLeagueEntries(season = state.career.season) {
  const clubs = seasonClubs(season);
  return [...DOMESTIC_LEAGUES, ...SECOND_DIVISIONS].map((league) => ({ league, teams: clubs.filter((team) => team.league === league) })).filter((entry) => entry.teams.length);
}
function careerRoster(team, options) {
  const starters = playerRosters[team.code] || [];
  const bench = playerBenches[team.code] || [];
  return state.career.scheduleVersion === 2 ? careerSquad(state.career, team, starters, bench, options) : transferredSquad(state.career, team, { starters, bench }, options);
}
function careerNumberSquad() {
  return careerRoster(careerClub(), { protectedStarterIndex: careerPlayerIndex() });
}
function internationalNumberSquad() {
  return careerRoster(careerNationalTeam(), { protectedStarterIndex: careerPlayerIndex() });
}
function refreshInternationalNumberSelector() {
  const label = view.querySelector('[data-international-number-field]');
  if (label) label.innerHTML = `INTERNATIONAL SHIRT NUMBER${renderCareerShirtNumberSelector(internationalNumberSquad(), careerShirtNumber(state.career, true), true)}`;
}
function availableCareerClubs() {
  return state.career.scheduleVersion === 1 ? legacyClubs : teams.clubs;
}
function saveSettings() {
  try {
    localStorage.setItem('ppc-settings', JSON.stringify({ difficulty: state.difficulty, sound: state.sound, stadium: state.stadium }));
  } catch (error) {
    console.warn('Game settings could not be saved in this browser.', error);
  }
}
function careerAttribute(name, fallback=80) { const index=careerBuilds[state.career.role].stats.indexOf(name);return index<0?fallback:attributeValue(selectedCareerProfile().values[index],state.career.upgrades,name); }
function careerValues(profile=selectedCareerProfile(), role=state.career.role) {
  return careerBuilds[role].stats.map((name, index) => attributeValue(profile.values[index], state.career.upgrades, name));
}
function careerOverall() { return overallRating(state.career.role, careerValues()); }
function careerHasStat(name) { return state.mode==='career'&&careerBuilds[state.career.role].stats.includes(name); }
function careerAimSpread(...names) {
  const values=names.filter(careerHasStat).map((name)=>careerAttribute(name));
  return values.length?Math.max(0,99-values.reduce((a,c)=>a+c,0)/values.length)*.004:0;
}
function staminaFactor(p) { return .62+.38*((p.stamina??100)/100); }
function updateStamina(p,moving,dt) {
  p.stamina??=100;
  const stat=state.mode==='career'?careerAttribute('STAMINA',75):75;
  p.stamina=moving?Math.max(0,p.stamina-.0126*dt*(1.45-stat/100)/.7):Math.min(100,p.stamina+.012*dt);
  if(p.stamina<20&&!p.tiredWarned&&p===state.player){p.tiredWarned=true;toast('TIRED · STOP TO RECOVER');}
  if(p.stamina>45)p.tiredWarned=false;
}
function careerPlayerIndex() { return ({GK:0,LWB:1,LB:1,CB:2,RB:4,RWB:4,LM:5,CDM:6,CM:7,CAM:8,RM:8,LW:9,ST:10,CF:10,RW:9})[state.career.position]??9; }
let pendingTone = null;
let lastMatchRating = null;
let pendingStatusChange = null;
const pendingMoves = [];
function awardRole(position) {
  if (position === 'GK') return 'goalkeeper';
  if (['LB', 'CB', 'RB', 'LWB', 'RWB'].includes(position)) return 'defender';
  if (['DM', 'CDM', 'CM', 'AM', 'CAM', 'LM', 'RM'].includes(position)) return 'midfielder';
  return 'attacker';
}
function awardRivals() {
  const clubs = seasonClubs();
  const leagueSizes = Object.fromEntries([...DOMESTIC_LEAGUES, ...SECOND_DIVISIONS].map((league) => [league, clubs.filter((team) => team.league === league).length]));
  const histories = new Map();
  for (const move of state.career.playerTransfers || []) {
    if (!histories.has(move.playerId)) histories.set(move.playerId, []);
    histories.get(move.playerId).push(move);
  }
  return [[clubs, false], [teams.international, true]].flatMap(([list, international]) => list.flatMap((team) => {
    const squad = careerRoster(team);
    return [...squad.starters, ...squad.bench.filter((player) => histories.has(player.rosterId))].map((player) => ({
    id: player.rosterId || `${team.code}:${player.name}`, teamCode: team.code, team: team.name, name: player.name, appearance: player.appearance,
    role: awardRole(player.position), age: player.age, international, league: team.league, leagueSize: leagueSizes[team.league], leagueSizes,
    transferHistory: histories.get(player.rosterId) || [],
    }));
  }));
}
function worldCupFixtureUnavailable(career=state.career, matchday=career.matchday) {
  const windowIndex=FULL_SEASON_BREAKS.indexOf(matchday);
  if(career.scheduleVersion!==2||(career.season-1)%4!==0||windowIndex<0)return false;
  if(!WORLD_CUP_CODES.has(career.nationality))return true;
  return !worldCupFixture(career,career.season,windowIndex+1,career.nationality,teams.international.filter((team)=>WORLD_CUP_CODES.has(team.code)));
}
function careerWorldCupRecordContext() {
  return { tournaments: state.career.worldCups || {}, teams: teams.international.filter((team) => WORLD_CUP_CODES.has(team.code)) };
}
function careerCompetitionFor(matchday = state.career.matchday) {
  const career = state.career;
  const club = careerClub();
  const rollover = career.scheduleVersion === 2 && matchday > FULL_SEASON_MATCHDAYS;
  const day = rollover ? 1 : matchday;
  const international = matchday === career.matchday ? career.international
    : career.scheduleVersion === 2 ? career.internationalCalled && FULL_SEASON_BREAKS.includes(day) : career.international;
  const competition = careerCompetition({
    season: career.season + Number(rollover), matchday: day, international,
    flag: club.flag, scheduleVersion: career.scheduleVersion, league: club.league,
    leagueSize: teams.clubs.filter((team) => team.league === club.league).length,
    europeanCompetition: career.europeanQualification?.[career.season]?.[club.league]?.find((place) => place.team === club.name)?.competition,
  });
  if (career.scheduleVersion === 2 && international && competition.name === 'WORLD CUP' && (career.season - 1) % 4 === 0) {
    if (!WORLD_CUP_CODES.has(career.nationality)) return { name: 'WORLD CUP IN PROGRESS', knockout: false, unavailable: true };
    const dayIndex = FULL_SEASON_BREAKS.indexOf(day);
    const tournament = career.worldCups?.[String(career.season)];
    if (tournament?.eliminated) return { name: 'WORLD CUP IN PROGRESS', knockout: false, unavailable: true };
    const fixture = dayIndex >= 0 ? worldCupFixture(career, career.season, dayIndex + 1, career.nationality, teams.international.filter((team) => WORLD_CUP_CODES.has(team.code))) : null;
    if (!fixture) return { name: 'WORLD CUP IN PROGRESS', knockout: false, unavailable: true };
    if (fixture) return { name: 'WORLD CUP', knockout: fixture.knockout, round: fixture.round };
  }
  if (competition.round && ['PRELIMINARY ROUND', 'ROUND OF 32', 'ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'].includes(competition.round)) {
    const cupMatches = career.records.filter((record) => record.season === career.season && record.competition === competition.name && record.round);
    const eliminated = cupMatches.some((record) => record.homeGoals === record.awayGoals
      ? record.shootout !== 'home'
      : record.homeGoals < record.awayGoals);
    if (eliminated) return { name: 'FRIENDLY', knockout: false };
    if (!domesticCupOpponent({ clubs: seasonClubs(career.season), clubCode: club.code, round: competition.round, season: career.season, competition: competition.name, records: career.records })) {
      return { name: 'FRIENDLY', knockout: false };
    }
  }
  return competition;
}
function nextCareerCompetition() { return careerCompetitionFor(); }
function completeCareerMatch() {
  if(state.mode!=='career'||state.career.resultPending)return;
  state.career.resultPending=true;
  const won=state.score[0]>state.score[1]||(state.score[0]===state.score[1]&&state.shootout?.winner==='home');
  const recordedPlayer = [...state.home, ...state.bench.home, ...state.sentOff.home].find((player) => player.isCareer);
  const record = {
    season: state.career.season, matchday: state.career.matchday, competition: state.competition, round: state.competitionRound, scheduleVersion: state.career.scheduleVersion,
    home: state.homeTeam.name, away: state.awayTeam.name,
    homeGoals: state.score[0], awayGoals: state.score[1], shootout: state.shootout?.winner || null,
    team: { ...state.matchFacts.home },
    player: recordedPlayer && recordedPlayer.minutesPlayed > 0 ? { ...recordedPlayer.matchStats } : null,
    rating: recordedPlayer ? calculatePerformanceRating(recordedPlayer.matchStats, recordedPlayer.minutesPlayed) : null,
    playerRole: state.career.role, bestGoalDistance: recordedPlayer?.bestGoalDistance || 0, international: state.career.international,
    startingXI: state.startingXI, coach: teamCoaches[state.homeTeam.code],
    rivalTeams: [state.homeTeam.code, state.awayTeam.code],
    rivals: ['home', 'away'].flatMap((side) => [...state[side], ...state.bench[side], ...state.sentOff[side]]
      .filter((player) => !player.isCareer && player.minutesPlayed > 0)
      .map((player) => ({
        id: player.rosterId || `${state[`${side}Team`].code}:${player.name}`, stats: { ...player.matchStats },
        rating: calculatePerformanceRating(player.matchStats, player.minutesPlayed), bestGoalDistance: player.bestGoalDistance || 0,
      }))),
  };
  if (state.career.scheduleVersion === 2 && state.career.international && state.competition === 'WORLD CUP' && (state.career.season - 1) % 4 === 0) {
    const nationalResult = recordWorldCupResult(state.career, state.career.season, FULL_SEASON_BREAKS.indexOf(state.career.matchday) + 1, state.career.nationality,
      state.homeTeam.code, state.awayTeam.code, state.score[0], state.score[1], state.shootout?.winner === 'home' ? state.career.nationality : state.awayTeam.code,
      teams.international.filter((team) => WORLD_CUP_CODES.has(team.code)));
    if (nationalResult) record.round = nationalResult.round;
  }
  if (state.career.scheduleVersion === 2 && state.competition === careerClub().league && !state.career.international) {
    const members = seasonClubs().filter((club) => club.league === careerClub().league);
    record.fixtureHome = scheduledLeagueFixture(members, careerClub(), record.matchday).home.name;
  }
  state.career.records.push(record);
  if (state.career.scheduleVersion === 2) {
    state.career.simulatedFixtures.push(...generateDomesticMatchday(record, state.career.simulatedFixtures, seasonClubs(), teams.international));
    backfillSecondDivisionMatchdays(state.career, [...teams.clubs, ...secondDivisionClubs]);
    recordSecondDivisionMatchday(state.career, record, [...teams.clubs, ...secondDivisionClubs]);
  } else {
    completeRecordedMatchdays(state.career, legacyClubs, teams.international);
  }
  const trophy = teamTrophyForMatch(record, state.career.records);
  const newAwards = trophy ? [trophy] : [];
  const seasonEnd = state.career.scheduleVersion === 2 ? FULL_SEASON_MATCHDAYS : 8;
  const winterDay = state.career.scheduleVersion === 2 ? 23 : 4;
  const transferWindow = record.matchday === winterDay || (state.career.scheduleVersion === 2 && record.matchday === 20) ? 'winter'
    : record.matchday === seasonEnd || (state.career.scheduleVersion === 2 && record.matchday === 43) ? 'summer' : null;
  const transferClubs = seasonClubs(record.season);
  const transferRoster = (code) => {
    const team = transferClubs.find((club) => club.code === code);
    if (!team) throw new Error(`Unknown transfer club: ${code}`);
    return careerRoster(team);
  };
  let transferContext;
  if (transferWindow) {
    const leagues = careerLeagueEntries(record.season).map((entry) => ({
      ...entry, teams: state.career.scheduleVersion === 1 ? entry.teams.filter((team) => legacyClubs.some((club) => club.code === team.code)) : entry.teams,
    })).filter((entry) => entry.teams.length);
    generateTransferRumors(state.career, {
      season: record.season, matchday: record.matchday, window: transferWindow, leagues, rosterByTeam: transferRoster,
      legacyCompetition: state.career.scheduleVersion === 1 ? (record.season === 1 ? 'ACADEMY LEAGUE' : 'LEAGUE') : undefined,
      excludedPlayer: (team, index) => team.name === state.career.club && index === careerPlayerIndex(),
    });
    if (record.matchday === winterDay || record.matchday === seasonEnd) {
      transferContext = {
        season: record.season, matchday: record.matchday, window: transferWindow, leagues, rosterByTeam: transferRoster,
        results: [...state.career.records, ...state.career.simulatedFixtures, ...secondDivisionResults(state.career, record.season)],
        candidates: buildAwardCandidates({ season: record.season, records: state.career.records, rivals: awardRivals(), playerName: state.career.name, playerTeam: state.career.club, playerRole: state.career.role }),
      };
    }
  }
  if (record.matchday === seasonEnd) {
    if (state.career.scheduleVersion === 2) {
      const movement = decideSeasonMovement({
        career: state.career, season: record.season, firstDivisionClubs: seasonClubs(record.season).filter((club) => DOMESTIC_LEAGUES.includes(club.league)),
        secondDivisionClubs: seasonClubs(record.season).filter((club) => !DOMESTIC_LEAGUES.includes(club.league)), firstDivisionResults: [...state.career.records, ...state.career.simulatedFixtures].filter((match) => match.season === record.season),
        secondDivisionResults: secondDivisionResults(state.career, record.season),
      });
      if (movement) {
        for (const league of movement.leagues) {
          const rows = standings([...state.career.records, ...state.career.simulatedFixtures, ...secondDivisionResults(state.career, record.season)]).find((table) => table.competition === league.league)?.rows ?? [];
          state.career.europeanQualification ??= {};
          state.career.europeanQualification[record.season + 1] ??= {};
          state.career.europeanQualification[record.season + 1][league.league] = europeanPlaces(rows, league.league);
          const relegated = league.relegated.find((name) => name === state.career.club);
          if (relegated) {
            const candidates = rows.filter((row) => !league.relegated.includes(row.name) && teamByName(row.name));
            const performance = averageRating(state.career.ratings || []);
            const performanceForOffers = performance ?? 6.5;
            const start = performanceForOffers >= 8 ? 0 : performanceForOffers >= 7.5 ? 2 : performanceForOffers >= 7 ? 4 : performanceForOffers >= 6.5 ? 6 : performanceForOffers >= 6 ? 8 : 10;
            const safeStart = Math.max(0, Math.min(candidates.length - 3, start));
            const offers = candidates.slice(safeStart, safeStart + 3).map((row) => teamByName(row.name));
            if (offers.length === 3) {
              const pendingTransfer = { from: state.career.club, offers: offers.map((club) => club.name), performance };
              state.career.pendingRelegationTransfer = pendingTransfer;
              pendingMoves.push({ kind: 'relegation', ...pendingTransfer });
              toast('CLUB RELEGATED · THREE OFFERS BASED ON YOUR FORM');
            }
          }
        }
      }
    }
    const champions = state.career.scheduleVersion === 2
      ? decideDomesticChampions({ season: record.season, records: state.career.records, simulatedFixtures: state.career.simulatedFixtures, clubs: seasonClubs(record.season).filter((club) => DOMESTIC_LEAGUES.includes(club.league)) })
      : [decideLeagueChampion({ season: record.season, records: state.career.records, simulatedFixtures: state.career.simulatedFixtures, clubs: legacyClubs })].filter(Boolean);
    newAwards.push(...champions);
    if (champions.length !== (state.career.scheduleVersion === 2 ? DOMESTIC_LEAGUES.length : 1)) console.warn(`Some league titles for season ${record.season} were not awarded because recorded matchdays are incomplete.`);
    newAwards.push(...decideSeasonAwards({ season: record.season, records: state.career.records, rivals: awardRivals(), playerName: state.career.name, playerTeam: state.career.club, playerRole: state.career.role }));
  }
  if (transferContext) resolveTransferRumors(state.career, transferContext);
  if (record.matchday === seasonEnd) {
    const nextSeasonByCode = new Map(seasonClubs(record.season + 1).map((team) => [team.code, team]));
    for (const reserve of state.career.reservePlayers || []) {
      const nextTeam = nextSeasonByCode.get(reserve.teamCode);
      if (nextTeam) { reserve.team = nextTeam.name; reserve.league = nextTeam.league; }
    }
    developCareerReserves(state.career, record.season);
    const rosterNames = Object.values(playerRosters).flat().concat(Object.values(playerBenches).flat()).map((player) => player.name);
    generateReserveIntake(state.career, record.season + 1, careerLeagueEntries(record.season + 1), [state.career.name, ...rosterNames]);
  }
  state.career.awards.push(...newAwards);
  const wonAwards = newAwards.filter((award) => award.winner.isPlayer);
  if (wonAwards.length) state.career.awardCeremonies.push(wonAwards);
  if(state.careerSuspendedMatch){state.career.suspension=Math.max(0,(state.career.suspension||0)-1);}
  else{
    state.career.appearances++;
    const me=state.home.find((q)=>q.isCareer);
    const drew0=state.score[0]===state.score[1]&&!won;
    const outcome0=won?'win':drew0?'draw':'loss';
    const reward0=calculateMatchXp({role:state.career.role,stats:me?.matchStats||{},won,drew:state.score[0]===state.score[1]&&!won,goalsConceded:state.score[1],redCard:!!me&&state.sentOff.home.some((e)=>(e.player||e)===me)});
    const reward=Math.max(5,reward0+interviewXpBonus(pendingTone,outcome0));
    toast(`+${reward} XP · ${state.career.role.toUpperCase()}${pendingTone?` (${reward-reward0>=0?'+':''}${reward-reward0} PRESS)`:''}`);
    const levelBefore=state.career.level;
    state.career.xp+=reward;while(state.career.xp>=100){state.career.level++;state.career.xp-=100;}
    if(state.career.level>levelBefore)setTimeout(()=>toast(`LEVEL UP! ${state.career.level-levelBefore} UPGRADE POINT${state.career.level-levelBefore>1?'S':''} · OPEN CAREER`),1800);
    if(state.career.international)state.career.internationalCaps++;
  }
  state.career.form=[...(state.career.form||[]),won?'W':state.score[0]===state.score[1]?'D':'L'].slice(-5);
  pendingTone=null;
  const meRated=state.home.find((q)=>q.isCareer);
  lastMatchRating=meRated&&!state.careerSuspendedMatch&&!state.career.international?calculatePerformanceRating(meRated.matchStats,meRated.minutesPlayed):null;
  if(lastMatchRating!=null)state.career.ratings=[...(state.career.ratings||[]),lastMatchRating].slice(-6);
  if(lastMatchRating!=null){const prev=state.career.status||'rotation',next=nextSquadStatus({status:prev,ratings:state.career.ratings});state.career.status=next;if(next!==prev)pendingStatusChange={from:prev,to:next,avg:averageRating(state.career.ratings),club:state.career.club};}
  if(state.career.loan&&!state.career.international&&!state.careerSuspendedMatch){
    state.career.loan.matchesLeft--;
    if(state.career.loan.matchesLeft<=0){const parent=state.career.loan.parent;state.career.loan=null;pendingMoves.push({kind:'return',from:state.career.club,to:parent});moveCareerClub(parent);}
  }
  const playedMatchday=state.career.matchday;
  const criterion=callupCriterion();
  if(!state.career.international&&!state.career.internationalCalled&&state.career.appearances>=3&&state.career.level>=3&&criterion.value>=criterion.required){state.career.international=true;state.career.internationalCalled=true;state.career.storyBeat=1;toast('SCOUTED · NATIONAL TEAM CALL-UP!');}
  if(playedMatchday===(state.career.scheduleVersion===2?23:4))state.career.pendingWindow='winter';
  if(playedMatchday===seasonEnd)state.career.pendingWindow='summer';
  state.career.matchday++;
  if(state.career.matchday>seasonEnd){state.career.matchday=1;state.career.season++;state.career.scheduleVersion=2;if(state.career.season===2&&state.career.level>=2)state.career.storyBeat=2;if(state.career.season>=3)state.career.storyBeat=3;}
  if(state.career.scheduleVersion===2){state.career.international=!!state.career.internationalCalled&&FULL_SEASON_BREAKS.includes(state.career.matchday);if(state.career.international&&careerCompetitionFor().unavailable)state.career.international=false;}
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
      <button class="rail-button" data-nav="news" title="League news"><span>▤</span><small>NEWS</small></button>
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
function launchBall(power, aimX, aimY, spread=0) { const ball=state.ball;const angle=Math.atan2(aimY-ball.y,aimX-ball.x)+(Math.random()-.5)*2*spread;ball.vx=Math.cos(angle)*power;ball.vy=Math.sin(angle)*power;state.lastShot=performance.now();state.lastTouch='home';playSound(220+power*18,0.08); }
function setAgentStatus(message, online = false) {
  const status = document.querySelector('#agent-status');
  if (!status) return;
  status.textContent = `${isCpuVsCpu() ? 'CPU AGENTS' : 'OPPONENT AGENT'} · ${message}`;
  status.classList.toggle('online', online);
  status.classList.toggle('offline', !online);
}
function toggleGamePause() {
  if (state.screen !== 'match' || state.fullTime || state.shootout) return;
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
  if (state.mode === 'practice' || state.home.length !== 11 || state.away.length !== 11 || !state.running || (homeSide && !isCpuVsCpu()) || pending || now - lastRequestedAt < 900) return;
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
function kitChoices(mode, home, away) {
  const key = `${home.code}:${away.code}`;
  if (state.kitSelections[mode]?.key !== key) state.kitSelections[mode] = { key, home: 'auto', away: 'auto' };
  return state.kitSelections[mode];
}
function kitSelector(mode, home, away) {
  const choices = kitChoices(mode, home, away);
  const selected = selectMatchKits(home, away, choices);
  const control = (team, side) => {
    const kit = selected[side];
    return `<label>${escapeHtml(team.name.toUpperCase())} KIT
      <select data-kit-mode="${mode}" data-kit-side="${side}">
        <option value="auto" ${choices[side] === 'auto' ? 'selected' : ''}>AUTO · ${kit.label}</option>
        ${availableKits(team).map((item) => `<option value="${item.id}" ${choices[side] === item.id ? 'selected' : ''}>${item.label}</option>`).join('')}
      </select>
      <span class="kit-preview"><i style="--kit:${kit.color}"></i>${kit.verified ? 'VERIFIED COLORS · PIXEL STYLE' : 'EXISTING GAME COLORS · UNVERIFIED'}</span>
    </label>`;
  };
  return `<section class="kit-selector" aria-label="Match kit selection"><div class="setup-row">${control(home, 'home')}${control(away, 'away')}</div>
    <p class="kit-status" role="status">${selected.clash ? 'Kits may clash. Choose another available kit.' : 'Kit colors are distinct.'}${!selected.home.verified || !selected.away.verified ? ' Verified kits are unavailable for some teams.' : ''}</p>
  </section>`;
}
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
            <div class="setup-row team-setup"><label>TEAM CATEGORY<select id="category"><option value="international">MEN'S INTERNATIONAL</option><option value="women">WOMEN'S INTERNATIONAL</option><option value="clubs">REAL CLUBS</option><option value="restOfWorld">REST OF WORLD & SECOND DIVISIONS</option></select></label><label>HOME TEAM<select id="home-team"></select></label><label>AWAY TEAM<select id="away-team"></select></label></div>
            <div class="match-mode-row"><span>MATCH MODE</span><div class="match-mode-switch" role="group" aria-label="Friendly match mode"><button type="button" data-match-mode="player" aria-pressed="${state.exhibitionMode==='player'}" class="${state.exhibitionMode==='player'?'selected':''}">PLAYER VS CPU</button><button type="button" data-match-mode="cpu-vs-cpu" aria-pressed="${state.exhibitionMode==='cpu-vs-cpu'}" class="${state.exhibitionMode==='cpu-vs-cpu'?'selected':''}">CPU VS CPU</button></div></div>
            <div class="difficulty-row"><span>AI DIFFICULTY</span><div class="difficulty-switch">${['rookie','pro','legend'].map((d)=>`<button data-difficulty="${d}" class="${d===state.difficulty?'selected':''}">${d==='rookie'?'ROOKIE':d==='pro'?'PRO':'LEGEND'}</button>`).join('')}</div></div>
            <button class="pixel-button kickoff-button" data-action="kickoff">KICK OFF <span>→</span></button>
          </article><div class="mode-strip"><button data-action="practice"><span>◉</span><b>FREE PRACTICE</b><small>NO PRESSURE</small><i>↗</i></button><button data-action="career"><span>♟</span><b>MY CAREER</b><small>WRITE YOUR STORY</small><i>↗</i></button></div>
        </section>
      </div>
      <div class="ticker"><span>✳ NEXT UP</span><b>THE PIXEL CUP</b><i>—</i><span>GROUP STAGE</span><i>·</i><span>3 DAYS</span><b class="ticker-right">ALL TEAMS. ALL DREAMS. &nbsp; →</b></div>
    </div>`;
  view.querySelector('.team-setup').insertAdjacentHTML('afterend', stadiumSelect());
  view.querySelector('.team-setup').insertAdjacentHTML('afterend', kitSelector('exhibition', state.homeTeam, state.awayTeam));
  updateStadiumDisplay();
  const category = document.querySelector('#category'); category.value = state.category;
  populateOpponents();
  updateTeamDisplay();
  category.addEventListener('change', (e) => { state.category = e.target.value; state.homeTeam = teams[state.category][0]; state.awayTeam = teams[state.category][1]; populateOpponents(); updateTeamDisplay(); });
  document.querySelector('#home-team').addEventListener('change', (e) => { const old=state.homeTeam;state.homeTeam=teams[state.category][Number(e.target.value)];if(state.homeTeam.code===state.awayTeam.code)state.awayTeam=old;populateOpponents();updateTeamDisplay(); });
  document.querySelector('#away-team').addEventListener('change', (e) => { const old=state.awayTeam;state.awayTeam=teams[state.category][Number(e.target.value)];if(state.awayTeam.code===state.homeTeam.code)state.homeTeam=old;populateOpponents();updateTeamDisplay(); });
}
function populateOpponents() {
  const home = document.querySelector('#home-team'), away = document.querySelector('#away-team'); if (!home || !away) return;
  const list = teams[state.category];
  if (!list.some(t=>t.code===state.homeTeam.code)) state.homeTeam = list[0];
  if (!list.some(t=>t.code===state.awayTeam.code) || state.homeTeam.code===state.awayTeam.code) state.awayTeam = list.find(t=>t.code!==state.homeTeam.code) || list[1];
  const options = (selected) => teamOptions(list, selected, (team) => list.indexOf(team));
  home.innerHTML = options(state.homeTeam); away.innerHTML = options(state.awayTeam);
}
function teamOptions(list, selected, value) {
  const option = (team) => `<option value="${escapeHtml(String(value(team)))}" ${team.code === selected.code ? 'selected' : ''}>${escapeHtml(team.name.toUpperCase())}</option>`;
  if (!list.every((team) => team.league)) return list.map(option).join('');
  const leagues = [...new Set(list.map((team) => team.league))].sort((a, b) => a.localeCompare(b));
  return leagues.map((league) => {
    const members = list.filter((team) => team.league === league).sort((a, b) => a.name.localeCompare(b.name));
    return members.length ? `<optgroup label="${escapeHtml(league)}">${members.map(option).join('')}</optgroup>` : '';
  }).join('');
}
function updateTeamDisplay() {
  const selected = selectMatchKits(state.homeTeam, state.awayTeam, kitChoices('exhibition', state.homeTeam, state.awayTeam));
  document.querySelector('#home-badge').innerHTML = teamCard({ ...state.homeTeam, ...selected.home },'home-kit'); document.querySelector('#away-badge').innerHTML = teamCard({ ...state.awayTeam, ...selected.away },'away-kit');
  document.querySelector('#home-name').textContent = state.homeTeam.name; document.querySelector('#away-name').textContent = state.awayTeam.name;
  view.querySelector('.kit-selector').outerHTML = kitSelector('exhibition', state.homeTeam, state.awayTeam);
}
function careerScreen() {
  crumb.textContent = 'MY CAREER';
  if (state.career.scheduleVersion === 1 && completeRecordedMatchdays(state.career, legacyClubs, teams.international)) saveCareer();
  if (state.career.scheduleVersion === 2 && backfillSecondDivisionMatchdays(state.career, [...teams.clubs, ...secondDivisionClubs])) saveCareer();
  const role=careerBuilds[state.career.role], profiles=profilesForCareerPosition(state.career.position), profile=selectedCareerProfile(), criterion=callupCriterion();
  const nationalFixtureUnavailable=state.career.internationalCalled&&worldCupFixtureUnavailable();
  if(nationalFixtureUnavailable&&state.career.international){state.career.international=false;saveCareer();}
  const stage=state.career.season===1?'ACADEMY TRIALS':state.career.season===2?`${escapeHtml(state.career.club.toUpperCase())} FIRST TEAM`:'PIXEL CUP & CONTINENTAL TOUR';
  const story=state.career.international?'The national team has noticed your rise. Keep performing to earn a place in the starting eleven.':state.career.level>=3||state.career.goals>=2?'The coach is impressed. Keep delivering and national team scouts may come calling.':`A local scout invited you to ${state.career.club}’s academy. Earn minutes, build your reputation, and climb toward the first team.`;
  const slots=readCareerSlots(),activeId=activeCareerId();
  if(!slots.some((slot)=>slot.id===activeId))saveCareer();
  const savesPanel=`<section class="career-saves"><div class="builder-heading"><div><span class="eyebrow">CAREER SAVES</span><h2>YOUR STORIES.</h2></div><span class="builder-save">AUTOSAVE ON <i>●</i></span></div><div class="save-list">${readCareerSlots().sort((a,c)=>c.savedAt-a.savedAt).map((slot)=>{const c=slot.career,active=slot.id===activeId;return `<div class="save-slot ${active?'active':''}"><div class="save-info"><b>${escapeHtml(String(c.name||'Rookie'))}</b><span>${escapeHtml(String(c.position||''))} · LV ${Number(c.level)||1} · S${Number(c.season)||1} MD${Number(c.matchday)||1} · ${escapeHtml(String(c.club||''))}</span><small>${active?'ACTIVE · ':''}AUTOSAVED ${new Date(slot.savedAt).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small></div><div class="save-actions">${active?'':`<button class="save-btn" data-career-load="${slot.id}">LOAD</button><button class="save-btn danger" data-career-delete="${slot.id}" aria-label="Delete save">✕</button>`}</div></div>`;}).join('')}</div><button class="save-btn new" data-career-new>＋ START NEW CAREER</button></section>`;
  const upgradePoints=availablePoints(state.career.level,state.career.upgrades);
  const appearance=state.career.appearance;
  const careerName=escapeHtml(state.career.name);
  const careerInitial=escapeHtml(state.career.name.trim().charAt(0)||'?');
  const builder=`<section class="player-builder"><div class="builder-heading"><div><span class="eyebrow">BUILD YOUR PLAYER</span><h2>CHOOSE YOUR GAME.</h2></div><span class="builder-save">SAVED TO CAREER <i>●</i></span></div><div class="builder-label">POSITION GROUP</div><div class="builder-tabs">${Object.entries(careerBuilds).map(([id,item])=>`<button class="builder-tab ${id===state.career.role?'selected':''}" data-career-role="${id}">${item.label}</button>`).join('')}</div><div class="builder-label position-label">POSITION</div><div class="position-tabs">${role.positions.map(pos=>`<button class="position-tab ${pos===state.career.position?'selected':''}" data-career-position="${pos}">${pos}</button>`).join('')}</div><div class="builder-label style-label">${state.career.position} PLAYSTYLE PROFILES <small>THREE CAREER BUILDS FOR THIS POSITION</small></div><div class="profile-options">${profiles.map((item,index)=>`<button class="profile-option ${item.id===state.career.style?'selected':''}" data-career-style="${item.id}"><span class="profile-option-top"><small>STYLE 0${index+1}</small><i>${item.id===state.career.style?'SELECTED':'PICK STYLE'}</i></span><b>${item.name}</b><span class="profile-tagline">${item.tagline}</span><span class="profile-highlights"><i class="ovr-chip">OVR ${overallRating(state.career.role,careerValues(item))}</i>${role.stats.slice(0,3).map((stat,i)=>`<i>${stat.slice(0,3)} ${item.values[i]}</i>`).join('')}</span></button>`).join('')}</div></section>`;
  const customization=`<section class="career-customization" aria-label="Customize your player"><div class="builder-heading"><div><span class="eyebrow">PLAYER IDENTITY</span><h2>MAKE IT YOURS.</h2></div><span class="builder-save">SAVED TO CAREER <i>●</i></span></div><div class="career-custom-fields"><label>PLAYER NAME<input data-career-name type="text" maxlength="18" autocomplete="nickname" value="${careerName}"></label><label>SHIRT NUMBER<input data-career-number type="number" min="1" max="99" step="1" value="${state.career.number}"></label><label>NATIONALITY<select data-career-nationality ${state.career.internationalCalled?'disabled':''}>${teams.international.filter(team=>!team.name.endsWith(' W')).sort((a,b)=>a.name.localeCompare(b.name)).map(team=>`<option value="${team.code}" ${state.career.nationality===team.code?'selected':''}>${team.flag} ${escapeHtml(team.name)}</option>`).join('')}</select></label><label>SKIN TONE<input data-career-appearance="skinTone" type="color" aria-label="Skin tone" value="${appearance.skinTone}"></label><label>HAIR COLOR<input data-career-appearance="hairColor" type="color" aria-label="Hair color" value="${appearance.hairColor}"></label><label>HAIRSTYLE<select data-career-appearance="hairStyle">${careerHairStyles.map(style=>`<option value="${style}" ${appearance.hairStyle===style?'selected':''}>${style.replaceAll('-', ' ').toUpperCase()}</option>`).join('')}</select></label><label>FACIAL HAIR<select data-career-appearance="facialHair">${careerFacialHairStyles.map(style=>`<option value="${style}" ${appearance.facialHair===style?'selected':''}>${style.replaceAll('-', ' ').toUpperCase()}</option>`).join('')}</select></label></div><p class="career-custom-note">${state.career.internationalCalled?'Your nationality is locked to the international team that called you up.':'Your nationality is saved to this career and determines your international team when you earn a call-up.'} Facial hair has ten styles plus clean-shaven.</p></section>`;
  const reputation=Math.min(100,state.career.level*12+state.career.goals*8);
  view.innerHTML=`<div class="sub-screen career-screen"><div class="sub-heading"><div><div class="eyebrow">YOUR STORY, YOUR WAY</div><h1>ONE KICK AT A TIME.</h1><p>Season ${state.career.season} · Matchday ${state.career.matchday} · ${nextCareerCompetition().name}${nextCareerCompetition().knockout?' · KNOCKOUT':''} · ${stage}${state.career.suspension?' · 🟥 SUSPENDED NEXT MATCH':''}</p></div><span class="sub-stamp">SZN<br><b>${String(state.career.season).padStart(2,'0')}</b></span></div>${savesPanel}${builder}${customization}<div class="career-overview"><article class="player-card"><span class="card-tag">PLAYER PROFILE <b>ACTIVE</b></span><div id="career-player-preview" class="big-avatar" data-hair-style="${appearance.hairStyle}" style="--career-skin:${appearance.skinTone};--career-hair:${appearance.hairColor}"><span id="career-player-preview-initial">${careerInitial}</span></div><h2 id="career-player-preview-name">${careerName.toUpperCase()}</h2><span id="career-shirt-preview" class="career-shirt-number">#${state.career.number}</span><span class="player-position">${state.career.position} <i>·</i> ${profile.name.toUpperCase()}</span><span class="player-club">${state.career.international?`${careerNationalTeam().flag} ${escapeHtml(careerNationalTeam().name.toUpperCase())} · `:''}${escapeHtml(state.career.club.toUpperCase())}</span><div class="career-ovr"><b>${careerOverall()}</b><span>OVERALL</span></div><div class="career-attributes">${role.stats.map((label,i)=>`<div class="career-attribute"><span>${label}</span><div class="attribute-meter"><i style="width:${attributeValue(profile.values[i],state.career.upgrades,label)}%"></i></div><b>${attributeValue(profile.values[i],state.career.upgrades,label)}</b>${upgradePoints>0?`<button class="attr-up" data-career-upgrade="${label}" aria-label="Upgrade ${label}">+</button>`:'<i></i>'}</div>`).join('')}</div>${upgradePoints>0?`<div class="upgrade-points">★ ${upgradePoints} UPGRADE POINT${upgradePoints>1?'S':''} · PICK AN ATTRIBUTE (+2)</div>`:''}<div class="level-line"><span>LEVEL ${state.career.level}</span><span>${state.career.xp} / 100 XP</span></div><div class="xp-track"><i style="width:${state.career.xp}%"></i></div><p class="career-record">SQUAD ${STATUS_LABELS[state.career.status]||'ROTATION PLAYER'}${state.career.loan?` · ON LOAN FROM ${escapeHtml(state.career.loan.parent.toUpperCase())} (${state.career.loan.matchesLeft} LEFT)`:''}</p><p class="career-record">FAN RAPPORT ${state.career.fans??50}/100 · FORM ${(state.career.form||[]).join(' ')||'—'}</p><p class="career-record">${state.career.appearances} APPS · ${state.career.goals} GOALS · ${state.career.internationalCaps} CAPS</p></article><div class="career-right"><article class="objective-card"><div class="objective-label"><span>✳ &nbsp; THE STORY SO FAR</span><span>${stage}</span></div><h2>${state.career.international?'A CALL FROM THE NATIONAL TEAM.':'A CITY, A CLUB, A DREAM.'}</h2><p>${story}</p><div class="objective-progress"><span>CALL-UP TARGET · ${criterion.label}</span><b>${Math.min(criterion.value,criterion.required)} <i>/ ${criterion.required}</i></b></div><div class="progress-track"><i style="width:${Math.min(100,criterion.value/criterion.required*100)}%"></i></div><div class="objective-progress"><span>LEVEL 3 · THREE APPEARANCES</span><b>LV ${state.career.level} <i>· ${state.career.appearances}/3 APP</i></b></div></article><article class="journey-card"><span class="card-tag">SEASON ${state.career.season} · ${escapeHtml(state.career.club.toUpperCase())}</span><div class="journey-stages"><div class="stage ${state.career.season===1?'active':''}"><b>01</b><span>ACADEMY</span><i>${state.career.season>1?'COMPLETE':'8 MATCHDAYS'}</i></div><div class="stage ${state.career.season===2?'active':''}"><b>02</b><span>FIRST TEAM</span><i>SEASON 2</i></div><div class="stage ${state.career.season>=3?'active':''}"><b>03</b><span>PIXEL CUP</span><i>SEASON 3</i></div><div class="stage ${state.career.international?'active':''}"><b>★</b><span>INTERNATIONAL</span><i>${state.career.international?'CALLED UP':`LV 3 + 3 APPS + ${criterion.required} ${criterion.label}`}</i></div></div></article><button class="pixel-button career-match-button" data-action="career-match">${state.career.international?'PLAY INTERNATIONAL MATCH':'PLAY CLUB MATCH'} <span>→</span></button></div></div></div>`;
  const builderElement = view.querySelector('.player-builder');
  const customizationElement = view.querySelector('.career-customization');
  customizationElement.querySelector('[data-career-number]').outerHTML = renderCareerShirtNumberSelector(careerNumberSquad(), state.career.number);
  if (state.career.internationalCalled || state.career.international) {
    customizationElement.querySelector('.career-custom-fields').insertAdjacentHTML('beforeend', '<label data-international-number-field></label>');
    refreshInternationalNumberSelector();
  }
  if (state.career.scheduleVersion === 2 && (state.career.season - 1) % 4 === 0) {
    const participants = teams.international.filter((team) => WORLD_CUP_CODES.has(team.code));
    ensureWorldCup(state.career, state.career.season, participants);
    saveCareer();
  }
  const stageLabel = competitionStage({ competition: nextCareerCompetition().name, season: state.career.season, matchday: state.career.matchday, scheduleVersion: state.career.scheduleVersion }, state.career.records);
  if (stageLabel) view.querySelector('.sub-heading p').append(` · ${stageLabel}`);
  view.querySelector('.sub-heading').insertAdjacentHTML('afterend', renderCareerRecords(state.career, state.recordsSeason, awardRivals(), seasonClubs(state.recordsSeason || state.career.season), careerWorldCupRecordContext()));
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
  customizationElement.querySelector('.career-custom-fields').insertAdjacentHTML('afterbegin', `<label>CAREER CLUB<select data-career-club>${teamOptions(availableCareerClubs(), careerClub(), (team) => team.name)}</select></label>`);
  if (state.career.scheduleVersion === 2 && state.career.season === 1) view.querySelector('.journey-stages .stage i').textContent = `${FULL_SEASON_MATCHDAYS} MATCHDAYS`;
  if (state.career.scheduleVersion === 2 && state.career.internationalCalled) {
    const internationalStage = view.querySelector('.journey-stages .stage:last-child');
    internationalStage.classList.add('active');
    internationalStage.querySelector('i').textContent = 'CALLED UP';
  }
  const careerMatchButton = view.querySelector('.career-match-button');
  if (state.career.scheduleVersion === 2 && state.career.internationalCalled && FULL_SEASON_BREAKS.includes(state.career.matchday)) {
    careerMatchButton.insertAdjacentHTML('beforebegin', `<div class="career-control-row match-mode-row"><span>NEXT FIXTURE</span><div class="match-mode-switch" role="group" aria-label="Career fixture">
      <button type="button" data-career-fixture="club" aria-pressed="${!state.career.international}" class="${!state.career.international ? 'selected' : ''}">CLUB</button>
      <button type="button" data-career-fixture="international" aria-pressed="${state.career.international}" class="${state.career.international ? 'selected' : ''}" ${nationalFixtureUnavailable?'disabled':''}>${nationalFixtureUnavailable?'NATIONAL TEAM · NO FIXTURE':'NATIONAL TEAM'}</button>
    </div><small>${nationalFixtureUnavailable?'World Cup fixtures only; national friendlies resume at the next opening after the tournament.':'Unplayed national fixtures are simulated.'}</small></div>`);
  }
  careerMatchButton.insertAdjacentHTML('beforebegin', `<div class="career-control-row match-mode-row">
    <span>PLAY AS</span>
    <div class="match-mode-switch" role="group" aria-label="Career match control mode">
      <button type="button" data-career-control="player" aria-pressed="${state.careerControlMode === 'player'}" class="${state.careerControlMode === 'player' ? 'selected' : ''}">MY PLAYER ONLY</button>
      <button type="button" data-career-control="team" aria-pressed="${state.careerControlMode === 'team'}" class="${state.careerControlMode === 'team' ? 'selected' : ''}">WHOLE TEAM</button>
    </div>
    <small>CHOOSE WHO YOU CONTROL DURING THIS MATCH</small>
  </div>`);
  careerMatchButton.insertAdjacentHTML('beforebegin', stadiumSelect());
  const matchHome = state.career.international ? careerNationalTeam() : careerClub();
  careerMatchButton.insertAdjacentHTML('beforebegin', kitSelector('career', matchHome, opponentTeamFor()));
  updateCareerIdentityPreview();
  if (state.career.pendingRelegationTransfer) showRelegationOffers(state.career.pendingRelegationTransfer);
}
function practiceTabs() {
  return `<div class="practice-tabs" role="tablist" aria-label="Training Ground tools">
    <button type="button" role="tab" data-practice-tab="drills" aria-selected="${state.practiceTab==='drills'}" class="${state.practiceTab==='drills'?'selected':''}">DRILLS</button>
    <button type="button" role="tab" data-practice-tab="lineups" aria-selected="${state.practiceTab==='lineups'}" class="${state.practiceTab==='lineups'?'selected':''}">EXHIBITION LINEUPS</button>
  </div>`;
}
function exhibitionLineupScreen() {
  const teamList = teams[state.practiceCategory] || teams.international;
  let team = teamList.find((item) => item.code === state.practiceTeam);
  if (!team) { team = teamList[0]; state.practiceTeam = team.code; }
  const fullSquad = [...playerRosters[team.code], ...playerBenches[team.code]];
  const { starters, starterIndices } = exhibitionSquad(team);
  const lineups = starters.map((starter, slot) => {
    const position = playerRosters[team.code][slot].position;
    const usedElsewhere = new Set(starterIndices.filter((_, index) => index !== slot));
    const options = fullSquad.map((player,index) => ({player,index})).filter(({player,index}) => player.position === position && (!usedElsewhere.has(index) || index === starterIndices[slot]));
    return `<label class="lineup-player-row"><span class="lineup-slot">${String(slot+1).padStart(2,'0')}</span><span class="lineup-position">${escapeHtml(position)}</span><select data-exhibition-lineup-slot="${slot}" aria-label="${escapeHtml(position)} starter">${options.map(({player,index})=>`<option value="${index}" ${index===starterIndices[slot]?'selected':''}>#${escapeHtml(player.number)} ${escapeHtml(player.name)}</option>`).join('')}</select></label>`;
  }).join('');
  view.innerHTML = `<div class="sub-screen practice-intro"><div class="sub-heading"><div><div class="eyebrow">EXHIBITION ONLY · SAVED ON THIS DEVICE</div><h1>SET YOUR STARTING XI.</h1><p>Choose a club or national team, then select starters. Career and training squads are unchanged.</p></div><span class="sub-stamp boot-stamp">XI<br><b>EDIT</b></span></div>${practiceTabs()}<section class="lineup-editor-card"><div class="lineup-editor-heading"><div><span class="card-tag">TEAM SHEET <b>${escapeHtml(team.code)}</b></span><h2>${escapeHtml(team.name)}</h2><p>${escapeHtml(team.league||'NATIONAL TEAM')} · ${exhibitionSquad(team).bench.length} bench players available</p></div><div class="lineup-editor-actions"><span class="lineup-save-state">EXHIBITION SAVE ●</span><button type="button" class="lineup-reset" data-lineup-reset>RESET XI</button></div></div><div class="lineup-team-selects"><label>TEAM CATEGORY<select data-lineup-category><option value="international" ${state.practiceCategory==='international'?'selected':''}>MEN'S INTERNATIONAL</option><option value="women" ${state.practiceCategory==='women'?'selected':''}>WOMEN'S INTERNATIONAL</option><option value="clubs" ${state.practiceCategory==='clubs'?'selected':''}>REAL CLUBS</option><option value="restOfWorld" ${state.practiceCategory==='restOfWorld'?'selected':''}>REST OF WORLD & SECOND DIVISIONS</option></select></label><label>TEAM<select data-lineup-team>${teamOptions(teamList,team,(item)=>item.code)}</select></label></div><div class="lineup-player-grid">${lineups}</div><p class="career-custom-note">Edits apply to exhibition matches only. Selected starters leave the exhibition bench automatically.</p></section></div>`;
}
function practiceScreen() {
  crumb.textContent = 'TRAINING GROUND';
  if (state.practiceTab === 'lineups') { exhibitionLineupScreen(); return; }
  view.innerHTML = `<div class="sub-screen practice-intro"><div class="sub-heading"><div><div class="eyebrow">NO CROWD. NO PRESSURE.</div><h1>JUST YOU & THE BALL.</h1><p>Find your rhythm in the training ground. Move, pass, and take your shot.</p></div><span class="sub-stamp boot-stamp">✳<br><b>DRILL 01</b></span></div><div class="practice-card"><div class="practice-art"><div class="practice-ball">⚽</div><div class="practice-cone cone-one"></div><div class="practice-cone cone-two"></div><div class="practice-cone cone-three"></div><div class="practice-sun">☼</div></div><div class="practice-info"><span class="card-tag">FREE PLAY <b>READY</b></span><h2>FIRST TOUCH<br><em>FUNDAMENTALS.</em></h2><p>Get comfortable on the ball. There is no clock and no wrong way to play.</p><ul><li><b>01</b> Move through the cones</li><li><b>02</b> Work on your passing</li><li><b>03</b> Put a shot on target</li></ul><button class="pixel-button" data-action="practice-start">ENTER TRAINING <span>→</span></button></div></div></div>`;
  view.querySelector('.practice-card').insertAdjacentHTML('beforebegin', practiceTabs());
  const team = teams[state.practiceCategory].find((item) => item.code === state.practiceTeam);
  if (!team) throw new Error(`Unknown training team: ${state.practiceTeam}`);
  const players = [...playerRosters[team.code], ...playerBenches[team.code]];
  view.querySelector('.practice-info button').insertAdjacentHTML('beforebegin', `<div class="practice-scenarios" role="group" aria-label="Training drill">
    ${trainingScenarios.map((scenario, index) => `<button type="button" data-practice-scenario="${scenario.id}" aria-pressed="${scenario.id === state.practiceScenario}" class="${scenario.id === state.practiceScenario ? 'selected' : ''}"><b>${String(index + 1).padStart(2, '0')}</b> ${escapeHtml(scenario.label)}</button>`).join('')}
    <p class="practice-scenario-blurb">${escapeHtml(getTrainingScenario(state.practiceScenario).blurb)}</p>
  </div>`);
  view.querySelector('.practice-info button').insertAdjacentHTML('beforebegin', `<div class="practice-player-select">
    <label>TEAM CATEGORY<select data-practice-category>
      <option value="international" ${state.practiceCategory === 'international' ? 'selected' : ''}>MEN'S INTERNATIONAL</option>
      <option value="women" ${state.practiceCategory === 'women' ? 'selected' : ''}>WOMEN'S INTERNATIONAL</option>
      <option value="clubs" ${state.practiceCategory === 'clubs' ? 'selected' : ''}>REAL CLUBS</option>
      <option value="restOfWorld" ${state.practiceCategory === 'restOfWorld' ? 'selected' : ''}>REST OF WORLD & SECOND DIVISIONS</option>
    </select></label>
    <label>TEAM<select data-practice-team>${teamOptions(teams[state.practiceCategory],team,(item)=>item.code)}</select></label>
    <label>PLAYER<select data-practice-player>${players.map((player, index) => `<option value="${index}" ${index === state.practicePlayer ? 'selected' : ''}>#${escapeHtml(player.number)} ${escapeHtml(player.name)} · ${escapeHtml(player.position)}</option>`).join('')}<option value="career" ${state.practicePlayer === 'career' ? 'selected' : ''}>#${escapeHtml(state.career.number)} ${escapeHtml(state.career.name)} · CAREER PLAYER</option></select></label>
  </div>`);
  view.querySelector('.practice-info button').insertAdjacentHTML('beforebegin', stadiumSelect());
}
function newsScreen() {
  crumb.textContent = 'LEAGUE NEWS';
  const leagues = [...DOMESTIC_LEAGUES, ...SECOND_DIVISIONS];
  const currentLeague = careerClub().league || DOMESTIC_LEAGUES[0];
  if (!leagues.includes(state.newsLeague)) state.newsLeague = currentLeague;
  const league = state.newsLeague;
  const allClubs = seasonClubs(state.career.season);
  const leagueTeams = allClubs.filter((team) => team.league === league);
  const allMatches = [...state.career.records, ...state.career.simulatedFixtures,
    ...Object.keys(state.career.secondDivisionSeasons || {}).flatMap((season) => secondDivisionResults(state.career, Number(season)))];
  const matches = allMatches.filter((match) => match.competition === league).sort((a,b)=>b.season-a.season||b.matchday-a.matchday).slice(0,12).map((match) =>
    match.fixtureHome === match.away
      ? { ...match, home: match.away, away: match.home, homeGoals: match.awayGoals, awayGoals: match.homeGoals }
      : match);
  const awardTeam = leagueTeams[0];
  const races = awardTeam ? decideSeasonAwards({
    season: state.career.season, records: state.career.records, rivals: awardRivals(), playerName: state.career.name,
    playerTeam: state.career.club, playerRole: state.career.role, domesticLeague: league,
  }).filter((award)=>['league-player','golden-boot','golden-glove'].includes(award.id)) : [];
  const rumors = (state.career.transferRumors || []).filter((rumor)=>rumor.league===league || rumor.toLeague===league).sort((a,b)=>b.season-a.season||b.matchday-a.matchday).slice(0,12);
  const reserves = (state.career.reservePlayers || []).filter((player)=>player.league===league).sort((a,b)=>b.joinedSeason-a.joinedSeason||b.rating-a.rating).slice(0,24);
  view.innerHTML = `<div class="sub-screen news-screen"><div class="sub-heading"><div><div class="eyebrow">THE LEAGUE DESK · SEASON ${state.career.season}</div><h1>THE LATEST.</h1><p>Results, award races, transfer-window rumors, and the next wave of academy talent.</p></div><span class="sub-stamp">NEWS<br><b>24/7</b></span></div><section class="news-filter-card"><label>LEAGUE<select data-news-league>${leagues.map((item)=>`<option value="${escapeHtml(item)}" ${item===league?'selected':''}>${escapeHtml(item)}</option>`).join('')}</select></label><span>${escapeHtml(league)} · ${leagueTeams.length} CLUBS · MATCHDAY ${state.career.matchday}</span></section><div class="news-grid"><article class="news-card news-wide"><div class="news-card-heading"><span class="eyebrow">AROUND ${escapeHtml(league)}</span><b>RECENT RESULTS</b></div>${matches.length?`<div class="news-match-list">${matches.map((match)=>`<div class="news-match"><small>S${match.season} · MD${match.matchday}</small><span>${escapeHtml(match.home)}</span><b>${match.homeGoals} – ${match.awayGoals}</b><span>${escapeHtml(match.away)}</span></div>`).join('')}</div>`:'<p class="records-empty">No league matches have been played yet. Results will appear here as the season progresses.</p>'}</article><article class="news-card"><div class="news-card-heading"><span class="eyebrow">SEASON ${state.career.season}</span><b>AWARD RACES</b></div>${races.length?races.map((award)=>`<section class="news-award-race"><h3>${escapeHtml(award.name)}</h3>${award.finalists.slice(0,3).map((finalist,index)=>`<p><i>${index+1}</i><span>${escapeHtml(finalist.name)}<small>${escapeHtml(finalist.team)}</small></span><b>${escapeHtml(finalist.score)}</b></p>`).join('')}</section>`).join(''):'<p class="records-empty">The race starts when league matches are played.</p>'}</article><article class="news-card"><div class="news-card-heading"><span class="eyebrow">TRANSFER DESK</span><b>RUMOR MILL</b></div>${rumors.length?`<div class="news-rumor-list">${rumors.map((rumor)=>`<div class="news-rumor"><small>${rumor.window.toUpperCase()} WINDOW · S${rumor.season}</small><b>${escapeHtml(rumor.player)} <i>${escapeHtml(rumor.position)}</i></b><p>${escapeHtml(rumor.from)} to ${escapeHtml(rumor.to)}? A possible move is being discussed. Nothing is confirmed.</p></div>`).join('')}</div>`:'<p class="records-empty">Transfer rumors appear for this league at its winter and summer windows.</p>'}</article><article class="news-card news-wide"><div class="news-card-heading"><span class="eyebrow">YOUTH WATCH</span><b>RESERVE INTAKE · 20 PER LEAGUE EACH SEASON</b></div>${reserves.length?`<div class="news-reserve-grid">${reserves.map((player)=>`<div class="news-reserve"><span class="news-reserve-rating">${player.rating}<small>OVR</small></span><div><b>${escapeHtml(player.name)}</b><small>${escapeHtml(player.team)} · ${escapeHtml(player.position)} · AGE ${player.age}</small></div><i class="reserve-status reserve-${player.status}">${player.status.replace('-', ' ').toUpperCase()}</i></div>`).join('')}</div><p class="records-note">Reserves develop each season. Strong prospects earn bench places, then can replace first-team players at their position.</p>`:'<p class="records-empty">The first reserve intake arrives after your first season is complete.</p>'}</article></div></div>`;
  view.querySelectorAll('.news-rumor').forEach((element, index) => {
    const rumor = rumors[index];
    if (rumor.confirmed) {
      element.classList.add('news-transfer-official');
      element.querySelector('small').textContent = `OFFICIAL · ${rumor.window.toUpperCase()} WINDOW · S${rumor.season}`;
      element.querySelector('p').textContent = `${rumor.player} has joined ${rumor.to} from ${rumor.from}.`;
    } else if (rumor.resolved) {
      const reason = rumor.resolution === 'insufficient-data' ? 'Not enough saved match or player data.'
        : rumor.resolution === 'player-unavailable' || rumor.resolution === 'squad-unavailable' ? 'The move could not be completed with the available squads.'
          : 'No deal was confirmed.';
      element.querySelector('p').textContent = `${rumor.from} to ${rumor.to}: ${reason}`;
    }
  });
}
function matchScreen() {
  crumb.textContent = state.mode === 'practice' ? 'TRAINING GROUND' : state.mode === 'career' ? `MY CAREER / MATCHDAY ${String(state.career.matchday).padStart(2, '0')}` : 'FRIENDLY / PIXEL PARK';
  const practice = state.mode === 'practice';
  const cpuVsCpu = isCpuVsCpu();
  const scoreboard = practice
    ? `<div class="training-banner"><span>TRAINING GROUND</span><b>${escapeHtml(getTrainingScenario(state.practiceScenario).label)}</b><div><strong id="practice-goals">${state.practiceGoals}</strong> GOALS <i>·</i> <strong id="practice-touches">${state.practiceHits}</strong> TOUCHES</div></div>`
    : `<div class="scoreboard"><div class="score-team left"><span class="score-dot" style="--kit:${state.matchKits.home.color}"></span><span>${state.homeTeam.code}</span></div><div class="score-numbers"><b id="score-home">${state.score[0]}</b><i>:</i><b id="score-away">${state.score[1]}</b></div><div class="score-time"><span id="match-time">00:00</span><small>1ST HALF</small></div><div class="score-team right"><span>${state.awayTeam.code}</span><span class="score-dot" style="--kit:${state.matchKits.away.color}"></span></div></div>`;
  view.innerHTML = `<div class="game-screen"><div class="game-heading"><div><div class="eyebrow"><span class="live-pixel"></span> ${practice?'TRAINING GROUND · FREE PLAY':state.mode==='career'?'MY CAREER · '+state.competition:'FRIENDLY · PIXEL PARK'}</div><h1>${practice?'KEEP THE BALL MOVING.':'MATCHDAY.'}</h1></div><button class="exit-match" data-action="exit">✕ &nbsp; EXIT MATCH</button></div>${scoreboard}<div class="canvas-wrap"><canvas id="pitch" width="960" height="480" aria-label="Pixel art soccer field"></canvas><div class="game-overlay" id="game-overlay"><div class="overlay-card"><span class="overlay-whistle">✳</span><small>${practice?'TRAINING GROUND':'PIXEL PARK · DAYTIME'}</small><h2>${practice?'YOUR SESSION.':'READY, PLAYER?'}</h2><p>${practice?'Work on your touch. Take all the time you need.':'A big little match is waiting for you.'}</p><button class="pixel-button" id="start-playing">${practice?'START TRAINING':'START MATCH'} <span>→</span></button></div></div><div class="goal-flash" id="goal-flash">GOAL!!</div><div id="substitution-screen" class="substitution-screen" role="status" aria-live="polite" hidden></div></div><div class="controls-bar"><div class="control-hint"><span class="keycap">W</span><span class="keycap horizontal">A</span><span class="keycap">S</span><span class="keycap horizontal">D</span><small>MOVE</small></div><div class="control-hint"><span class="keycap wide">SPACE</span><small>HOLD · AIM · SHOOT</small></div><div class="control-hint"><span class="keycap">X</span><small>HOLD · AIM · PASS</small></div><div class="control-hint"><span class="keycap">TAB</span><small>SWITCH</small></div><div class="control-hint"><span class="keycap">C</span><small>SLIDE TACKLE</small></div><span class="controls-note">${practice?'AIM WITH THE MOUSE · R RESETS THE DRILL · C SLIDES':'AIM WITH YOUR MOUSE · LONGER HOLD = MORE POWER'}</span><button class="pause-button" id="pause-game">Ⅱ</button></div></div>`;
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
  touchControls.innerHTML = `<div class="touch-joystick" id="touch-joystick" aria-label="Move joystick"><div class="touch-joystick-knob"></div></div><div class="touch-actions"><button data-touch-action="pass">PASS</button><button data-touch-action="shot">SHOOT</button><button data-touch-action="slide">SLIDE</button></div>`;
  document.querySelector('.controls-bar').before(touchControls);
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
  if (isPlayerOnlyCareer()) {
    document.querySelector('.controls-bar .control-hint:nth-child(3) small').textContent = 'PASS / CALL FOR PASS';
    document.querySelector('.controls-note').textContent = 'PRESS X WHEN A TEAMMATE HAS THE BALL TO CALL FOR A PASS';
    touchControls.querySelector('[data-touch-action="pass"]').textContent = 'PASS / CALL';
  }
  const joystick = document.querySelector('#touch-joystick');
  const knob = joystick.querySelector('.touch-joystick-knob');
  let joyPointer = null;
  const moveJoystick = (event) => {
    const rect = joystick.getBoundingClientRect(), radius = rect.width / 2;
    let dx = event.clientX - (rect.left + radius), dy = event.clientY - (rect.top + radius);
    const distance = Math.hypot(dx, dy) || 1, clamped = Math.min(distance, radius * .7);
    dx = dx / distance * clamped; dy = dy / distance * clamped;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const strength = clamped / (radius * .7);
    state.joy = strength < .18 ? { x: 0, y: 0 } : { x: dx / clamped * strength, y: dy / clamped * strength };
  };
  const releaseJoystick = (event) => {
    if (event.pointerId !== joyPointer) return;
    joyPointer = null; state.joy = { x: 0, y: 0 }; knob.style.transform = '';
  };
  joystick.addEventListener('pointerdown', (event) => { joyPointer = event.pointerId; joystick.setPointerCapture(event.pointerId); moveJoystick(event); });
  joystick.addEventListener('pointermove', (event) => { if (event.pointerId === joyPointer) moveJoystick(event); });
  joystick.addEventListener('pointerup', releaseJoystick);
  joystick.addEventListener('pointercancel', releaseJoystick);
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
  if (state.screen==='home') homeScreen(); else if (state.screen==='career') careerScreen(); else if (state.screen==='news') newsScreen(); else if (state.screen==='practice') practiceScreen(); else matchScreen();
}
function startGame(mode, exhibitionMode = 'player') {
  if(mode==='career'&&state.career.international&&careerCompetitionFor().unavailable){toast('NO NATIONAL FIXTURE · WORLD CUP WINDOW');return;}
  stopIntroMusic();
  stopStadiumAmbience();
  stopCommentary();
  stopMatchEffects();
  state.mode = mode;
  state.exhibitionMode = mode === 'exhibition' ? exhibitionMode : 'player';
  if (mode === 'career') {
    state.homeTeam = state.career.international ? careerNationalTeam() : careerClub();
    state.awayTeam = opponentTeamFor();
  }
  state.matchKits = mode === 'practice' ? { home: state.homeTeam, away: state.awayTeam }
    : selectMatchKits(state.homeTeam, state.awayTeam, kitChoices(mode, state.homeTeam, state.awayTeam));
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
  state.careerPassRequestedAt = 0;
  state.lastShotBy = null;
  state.lastPassBy = null;
  state.lastAssistBy = null;
  state.score = [0, 0];
  state.time = 0;
  state.practiceHits = 0;
  state.practiceGoals = 0;
  state.attackRight = true;
  state.halftimeReached = false;
  state.halfToken = 0; state.matchEnd = 5400; state.fullTime = false; state.shootout = null; state.matchLog = []; state.sentOff = { home: [], away: [] };
  state.competition = mode === 'career' ? 'LEAGUE' : 'FRIENDLY'; state.knockout = mode === 'exhibition';
  if (mode === 'career') { const comp = nextCareerCompetition(); state.competition = comp.name; state.competitionRound = comp.round || null; state.knockout = comp.knockout; }
  state.practiceUser = null;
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
  state.deadBall = null;
  state.referee = null;
  state.lastFoulAt = 0;
  state.slideRequested = false;
  state.scenarioDeadline = 0; state.replayBuf = []; state.replay = null; state.offside = null; state.exemptNextKick = true; state.prevBallSpeed = 0;
  state.offside = null; state.offsideExempt = false; state.offsidePrev = 0;
  state.scenarioClockStarted = false;
  state.career.resultPending = false;
  renderScreen();
}
function opponentTeamFor() {
  if (state.career.international) {
    const nationalTeam = careerNationalTeam();
    if (state.career.scheduleVersion === 2 && nextCareerCompetition().name === 'WORLD CUP' && (state.career.season - 1) % 4 === 0) {
      const dayIndex = FULL_SEASON_BREAKS.indexOf(state.career.matchday);
      const fixture = worldCupFixture(state.career, state.career.season, dayIndex + 1, nationalTeam.code,
        teams.international.filter((team) => WORLD_CUP_CODES.has(team.code)));
      const opponent = teams.international.find((team) => team.code === fixture?.away);
      if (opponent) return opponent;
    }
    const opponents = teams.international.filter((team) => team.code !== nationalTeam.code);
    return opponents[(state.career.season + state.career.matchday - 1) % opponents.length];
  }
  const home = careerClub();
  if (state.career.scheduleVersion === 2) {
    const competition = nextCareerCompetition();
    if (competition.round && ['PRELIMINARY ROUND', 'ROUND OF 32', 'ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'].includes(competition.round)) {
      const opponent = domesticCupOpponent({ clubs: seasonClubs(), clubCode: home.code, round: competition.round, season: state.career.season, competition: competition.name, records: state.career.records });
      if (opponent) return opponent;
    }
    if (['CHAMPIONS LEAGUE', 'EUROPA LEAGUE', 'CONFERENCE LEAGUE'].includes(competition.name)) {
      const teamsByName = new Map(seasonClubs().map((team) => [team.name, team]));
      const qualified = Object.values(state.career.europeanQualification?.[state.career.season] || {}).flat()
        .filter((place) => place.competition === competition.name && place.team !== home.name)
        .map((place) => teamsByName.get(place.team)).filter(Boolean);
      if (qualified.length) return qualified[(state.career.matchday + state.career.season) % qualified.length];
    }
    const members = seasonClubs().filter((team) => team.league === home.league);
    if (nextCareerCompetition().name === home.league) {
      const fixture = scheduledLeagueFixture(members, home, state.career.matchday);
      return fixture.home.code === home.code ? fixture.away : fixture.home;
    }
    const opponents = members.filter((team) => team.code !== home.code);
    return opponents[state.career.matchday % opponents.length];
  }
  const opponents = legacyClubs.filter((team) => team.code !== home.code);
  return opponents[state.career.matchday % opponents.length];
}
function opponentNameFor() { return opponentTeamFor().name; }
function interviewTeams(kind) {
  if (kind === 'post' && state.homeTeam && state.awayTeam) return [state.homeTeam, state.awayTeam];
  return [state.career.international ? careerNationalTeam() : careerClub(), opponentTeamFor()];
}
function careerInterviewContext() {
  const me = state.home.find((q) => q.isCareer);
  const [gf, ga] = state.score;
  const pens = state.shootout;
  const won = gf > ga || (gf === ga && pens?.winner === 'home');
  const next = careerCompetitionFor(state.career.matchday + 1);
  return {
    season: state.career.season, matchday: state.career.matchday, level: state.career.level, role: state.career.role,
    opponent: state.awayTeam.name, competition: nextCareerCompetition().name, nextCompetition: next.name,
    goalsFor: gf, goalsAgainst: ga, shootout: !!pens, won, goals: me?.matchStats?.goals || 0,
    redCard: !!me && state.sentOff.home.some((e) => (e.player || e) === me),
  };
}
function drawStadiumBackdrop(R) {
  R('#8fc4ee', 0, 0, 192, 34); R('#b6dcf5', 0, 20, 192, 14);
  [[14, 8, 30], [88, 4, 36], [150, 12, 28]].forEach(([x, y, w]) => { R('#fff', x, y, w, 5); R('#fff', x + 5, y - 3, w - 12, 4); });
  R('#2b2f3a', 0, 34, 192, 26);
  const crowd = ['#d9503f', '#e8e2d0', '#3a5fa8', '#e0b43c', '#1d2330'];
  for (let y = 36; y < 56; y += 3) for (let x = (y % 6) ? 1 : 3; x < 192; x += 4) R(crowd[(x * 7 + y * 3) % crowd.length], x, y, 2, 2);
  R('#1b1f28', 0, 56, 192, 6); for (let x = 4; x < 192; x += 40) R('#e8e2d0', x, 57, 28, 3);
  for (let i = 0; i < 6; i++) R(i % 2 ? '#3f8a4c' : '#4a9a58', 0, 62 + i * 6, 192, 6);
  R('#f2f0e5', 0, 82, 192, 2);
}
function drawInterviewScene(canvas, kind, clubs = []) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if (kind === 'post') {
    drawStadiumBackdrop(R);
  } else {
    // Mixed-zone backdrop: sponsor wall.
    R('#eef0f2', 0, 0, 192, 78);
    const sponsors = [['PIXEL', '#1a3d8f'], ['GOALPAY', '#1f7a4d'], ['KICKX', '#d9503f'], ['TURF+', '#222']];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x = c * 32 + (r % 2) * 16 - 8, y = 4 + r * 18, n = r * 6 + c;
      const crest = clubs.length && n % 3 === 0 ? clubs[(n / 3) % clubs.length] : null;
      if (crest) {
        R(crest.accent || '#fff', x + 9, y + 1, 14, 15); R(crest.color, x + 10, y + 2, 12, 11); R(crest.color, x + 12, y + 13, 8, 2);
        R(crest.accent || '#fff', x + 10, y + 7, 12, 2);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 5px monospace'; ctx.fillText(crest.code.slice(0, 3), x + 16, y + 5);
      } else {
        const [name, col] = sponsors[n % sponsors.length];
        R(col, x + 2, y + 3, 28, 10); ctx.fillStyle = '#fff'; ctx.font = 'bold 5px monospace'; ctx.fillText(name, x + 16, y + 8);
      }
    }
    R('#2a2f38', 0, 78, 192, 18); R('#3a4150', 0, 78, 192, 2);
  }
  // Interviewer with mic on the right, facing left.
  R('#131916', 140, 90, 20, 3);
  R('#7a4a35', 147, 38, 10, 10); R('#2b1b14', 145, 36, 14, 5); R('#2b1b14', 156, 40, 4, 16);
  R('#d8c4a8', 144, 49, 16, 26); R('#b8a284', 144, 49, 3, 26);
  R('#7a4a35', 132, 54, 14, 4); R('#222', 128, 51, 6, 8); R('#d9503f', 128, 50, 6, 2);
  R('#3a3f4c', 146, 75, 5, 15); R('#3a3f4c', 153, 75, 5, 15);
  // Career player on the left.
  ctx.save();
  ctx.scale(1.7, 1.7);
  const previewTeam = clubs[0] || careerPreviewTeam();
  const kit = availableKits(previewTeam).find((choice) => choice.id === 'home') || previewTeam;
  drawPlayerSprite(ctx, { appearance: state.career.appearance, keeper: state.career.position === 'GK', color: kit.color, accent: kit.accent, kitPattern: kit.pattern, number: String(state.career.number) }, 34, 40);
  ctx.restore();
}
function showInterview(script, onDone) {
  const dialog = document.createElement('dialog');
  dialog.className = 'interview';
  dialog.innerHTML = `<div class="flash"></div><h2>${script.title}</h2><canvas class="interview-scene" width="192" height="96"></canvas><p class="interview-line" aria-live="polite"></p><div class="interview-answers"></div><button type="button" class="interview-skip">SKIP →</button>`;
  document.body.append(dialog);
  dialog.showModal();
  drawInterviewScene(dialog.querySelector('canvas'), script.kind, interviewTeams(script.kind));
  const line = dialog.querySelector('.interview-line');
  const box = dialog.querySelector('.interview-answers');
  const tones = [];
  let step = 0, typer, closed = false;
  const close = () => {
    if (closed) return;
    closed = true; clearInterval(typer); dialog.close(); dialog.remove();
    const counts = {};
    tones.forEach((t) => { counts[t] = (counts[t] || 0) + 1; });
    onDone(tones.sort((x, y) => counts[y] - counts[x])[0] || 'humble');
  };
  const type = (text, after) => {
    clearInterval(typer); let i = 0; line.textContent = '';
    typer = setInterval(() => { line.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(typer); after?.(); } }, 22);
  };
  const ask = () => {
    const q = script.questions[step];
    box.innerHTML = '';
    dialog.classList.add('flashing'); setTimeout(() => dialog.classList.remove('flashing'), 400);
    type(`REPORTER: "${q.reporter}"`, () => {
      q.answers.forEach((a) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = `interview-answer tone-${a.tone}`;
        b.innerHTML = `<small>${a.tone.toUpperCase()}</small>${escapeHtml(a.label)}`;
        b.addEventListener('click', () => {
          tones.push(a.tone); box.innerHTML = '';
          type(`${state.career.name.toUpperCase()}: "${a.label}"  —  ${a.reply}`, () => {
            setTimeout(() => { step++; if (step < script.questions.length) ask(); else close(); }, 1100);
          });
        });
        box.append(b);
      });
    });
  };
  dialog.querySelector('.interview-skip').addEventListener('click', () => { if (!tones.length) tones.push('humble'); close(); });
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  ask();
}
const teammateLooks = [
  { skinTone: '#8d5a3c', hairColor: '#17110d', hairStyle: careerHairStyles[1 % careerHairStyles.length] },
  { skinTone: '#e0b48f', hairColor: '#7a4a24', hairStyle: careerHairStyles[2 % careerHairStyles.length] },
  { skinTone: '#bd8c68', hairColor: '#c9a13b', hairStyle: careerHairStyles[3 % careerHairStyles.length] },
];
function pixelPerson(R, x, y, o) {
  const arm = o.shirt;
  R('#1a1410', x + 1, y + 25, 3, 1); R('#1a1410', x + 4, y + 25, 3, 1);
  R(o.pants, x, y + 16, 3, 9); R(o.pants, x + 4, y + 16, 3, 9);
  R(o.shirt, x - 1, y + 6, 9, 10);
  if (o.up) { R(arm, x - 3, y + 1, 2, 8); R(arm, x + 8, y + 1, 2, 8); R(o.skin, x - 3, y - 1, 2, 2); R(o.skin, x + 8, y - 1, 2, 2); }
  else { R(arm, x - 3, y + 7, 2, 8); R(arm, x + 8, y + 7, 2, 8); }
  if (o.point) R(o.skin, x - 12 + Math.round(o.point), y + 8, 10, 2);
  R(o.skin, x, y, 6, 6); R(o.hair, x - 1, y - 2, 8, 3);
}
function drawStoryScene(canvas, scene, t, team, extra = {}) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const kit = team || { color: '#d9503f', accent: '#f2f0e5' };
  const sprite = (x, y, look, number = '7', scale = 1.7) => {
    ctx.save(); ctx.scale(scale, scale);
    drawPlayerSprite(ctx, { appearance: look, keeper: false, color: kit.color, accent: kit.accent, kitPattern: kit.pattern, number }, x / scale, y / scale);
    ctx.restore();
  };
  const me = (x, y) => sprite(x, y, state.career.appearance, String(state.career.number));
  if (scene === 'awards') {
    drawAwardCeremony(canvas, t, state.career.appearance, extra.lineup);
  } else if (scene === 'celebrate') {
    drawStadiumBackdrop(R);
    const hop = (i) => -Math.abs(Math.sin(t * 6 + i)) * 9;
    sprite(30, 62 + hop(1), teammateLooks[0], '9'); sprite(162, 62 + hop(2), teammateLooks[1], '4');
    sprite(96, 62 + hop(0), state.career.appearance, String(state.career.number)); sprite(64, 68 + hop(3) * .6, teammateLooks[2], '8');
    const colors = ['#e0b43c', '#d9503f', '#3a5fa8', '#f2f0e5', '#4bb46a'];
    for (let i = 0; i < 46; i++) R(colors[i % 5], (i * 37 + Math.sin(t * 2 + i) * 6 + 192) % 192, (t * 28 + i * 17) % 96, 2, 3);
  } else if (scene === 'depart') {
    const from = extra.from || kit, to = extra.to || kit;
    const p = (t % 7) / 7, px = 22 + p * 140, swapped = px > 96;
    R('#9fd0f0', 0, 0, 192, 64); R('#c9e6f7', 0, 34, 192, 30);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 6px monospace';
    [[0, from], [142, to]].forEach(([x, c]) => {
      R(c.color, x, 12, 50, 52); R(c.accent || '#fff', x, 12, 50, 4); R('#1d2330', x + 16, 40, 18, 24);
      R(c.accent || '#fff', x + 12, 20, 26, 12); R(c.color, x + 14, 22, 22, 8); ctx.fillStyle = '#fff'; ctx.fillText(c.code.slice(0, 3), x + 25, 26.5);
    });
    R('#4a4f5a', 0, 64, 192, 32); R('#363a43', 0, 64, 192, 3);
    for (let x = -((t * 20) % 24); x < 192; x += 24) R('#e8e2d0', x, 84, 12, 2);
    if (!swapped) { pixelPerson(R, 6, 38, { skin: '#d7a37e', hair: '#2b1b14', shirt: from.color, pants: '#222', up: Math.sin(t * 6) > 0 }); pixelPerson(R, 30, 38, { skin: '#8d5a3c', hair: '#17110d', shirt: from.color, pants: '#222', up: Math.sin(t * 6 + 2) > 0 }); }
    pixelPerson(R, 176, 38, { skin: '#e0b48f', hair: '#7a4a24', shirt: to.color, pants: '#222', up: swapped && Math.sin(t * 6) > 0 });
    const k = swapped ? to : from, bob = Math.abs(Math.sin(t * 8)) * 2;
    ctx.save(); ctx.scale(1.4, 1.4);
    drawPlayerSprite(ctx, { appearance: state.career.appearance, keeper: false, color: k.color, accent: k.accent, kitPattern: k.pattern, number: String(state.career.number) }, px / 1.4, (72 - bob) / 1.4);
    ctx.restore();
    R('#6b4f33', px + 12, 80 - bob, 9, 8); R('#3d2c1c', px + 14, 78 - bob, 5, 2);
    const flash = Math.max(0, 1 - Math.abs(px - 96) / 8);
    if (flash > 0) { ctx.globalAlpha = flash * .8; R('#fff', 0, 0, 192, 96); ctx.globalAlpha = 1; }
  } else if (scene === 'locker') {
    R('#2d3b47', 0, 0, 192, 96); R('#5b4a3a', 0, 70, 192, 26);
    for (let i = 0; i < 6; i++) { const x = 6 + i * 31; R('#8a9aa6', x, 6, 26, 58); R(i % 2 ? kit.color : '#aab6bf', x + 3, 9, 20, 24); R('#55636e', x + 3, 38, 20, 3); R('#f2f0e5', x + 10, 14, 6, 6); }
    R('#6b4f33', 8, 66, 176, 6);
    const bob = (i) => Math.round(Math.sin(t * 5 + i) * 2);
    sprite(34, 62 + bob(1), teammateLooks[0], '9'); sprite(158, 62 + bob(2), teammateLooks[1], '4');
    sprite(66, 62 + bob(3), teammateLooks[2], '8'); sprite(98, 62 + bob(0), state.career.appearance, String(state.career.number));
    R('#e0b43c', 126 + Math.round(Math.sin(t * 4) * 2), 34, 8, 12); R('#f2f0e5', 128, 36, 4, 3);
  } else if (scene === 'coach') {
    R('#38424d', 0, 0, 192, 96); R('#2a2f38', 0, 74, 192, 22);
    R('#2e6b3f', 54, 10, 88, 56); R('#d8e2d6', 56, 12, 84, 1); R('#d8e2d6', 56, 64, 84, 1); R('#d8e2d6', 97, 12, 1, 52);
    R('#d8e2d6', 56, 12, 1, 52); R('#d8e2d6', 139, 12, 1, 52); R('#5a4a3a', 52, 66, 92, 3);
    [[70, 24, kit.color], [78, 40, kit.color], [86, 52, kit.color], [112, 28, '#d9503f'], [118, 44, '#d9503f']].forEach(([x, y, c], i) => R(c, x + Math.round(Math.sin(t * 2 + i)), y, 5, 5));
    pixelPerson(R, 154, 44, { skin: '#c9966b', hair: '#b7b7b7', shirt: '#1a2a4a', pants: '#272b33', point: 4 + Math.sin(t * 3) * 3 });
    me(32, 62);
  } else if (scene === 'training') {
    R('#8fc4ee', 0, 0, 192, 30); for (let i = 0; i < 7; i++) R(i % 2 ? '#3f8a4c' : '#4a9a58', 0, 30 + i * 10, 192, 10);
    for (let i = 0; i < 5; i++) { R('#e8731f', 62 + i * 14, 74, 5, 5); R('#fff', 63 + i * 14, 76, 3, 1); }
    const phase = (Math.sin(t * 2.4) + 1) / 2;
    sprite(30, 60, state.career.appearance, String(state.career.number)); sprite(134, 60, teammateLooks[0], '9');
    const bx = 40 + phase * 90; R('#fff', bx, 64 - Math.sin(phase * Math.PI) * 14, 4, 4); R('#222', bx + 1, 65 - Math.sin(phase * Math.PI) * 14, 2, 2);
    pixelPerson(R, 164, 40, { skin: '#c9966b', hair: '#b7b7b7', shirt: '#1a2a4a', pants: '#272b33' });
    R('#f2f0e5', 160, 54, 7, 9); R('#222', 161, 56, 5, 1);
  } else {
    R('#2b2f3a', 0, 0, 192, 60); R('#8fc4ee', 0, 0, 192, 12);
    const crowd = ['#d9503f', '#e8e2d0', '#3a5fa8', '#e0b43c'];
    for (let i = 0; i < 14; i++) {
      const x = 4 + i * 13.5, reach = Math.sin(t * 4 + i) * 3;
      R(crowd[i % 4], x, 36, 8, 22); R('#d7a37e', x + 1, 28, 6, 7); R(crowd[(i + 2) % 4], x + 1, 26, 6, 3);
      R(crowd[i % 4], x + 8, 38 + reach, 2, 8); R(crowd[i % 4], x - 2, 38 - reach, 2, 8);
    }
    R('#d8e2d6', 60, 14, 28, 12); R('#d9503f', 62, 16, 24, 8); R('#fff', 66, 18, 16, 3);
    R('#1b1f28', 0, 58, 192, 6); R('#3f8a4c', 0, 64, 192, 32);
    me(100, 66); R('#f2f0e5', 84, 66, 8, 10); R('#222', 86 + Math.round(Math.sin(t * 8)), 69, 4, 1);
  }
}
function showCutscene({ title, scene, lines }, onDone, opts = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'interview cutscene';
  dialog.innerHTML = `<h2>${escapeHtml(title)}</h2><canvas class="interview-scene" width="192" height="96"></canvas><p class="interview-line" aria-live="polite"></p><div class="interview-answers"><button type="button" class="interview-answer cutscene-next"></button></div>${opts.skippable ? '<button type="button" class="interview-skip">SKIP CEREMONY →</button>' : ''}`;
  document.body.append(dialog);
  dialog.showModal();
  const canvas = dialog.querySelector('canvas');
  if (scene === 'awards') {
    canvas.setAttribute('role', 'img');
    const lineup = opts.extra?.lineup;
    canvas.setAttribute('aria-label', lineup
      ? `Presenter, ${lineup.coach} and starting team in suits: ${lineup.players.map((player) => player.name).join(', ')}`
      : `Presenter and ${state.career.name} in suits on the award stage`);
    if (lineup) {
      const caption = document.createElement('p');
      caption.className = 'ceremony-lineup';
      caption.textContent = `STARTING XI: ${lineup.players.map((player) => player.name).join(' · ')} | COACH: ${lineup.coach}`;
      canvas.after(caption);
    }
  }
  const team = opts.team || interviewTeams('pre')[0];
  let raf, typer, closed = false, step = 0, full = '', choiceValue;
  const frame = (ts) => { drawStoryScene(canvas, scene, ts / 1000, team, opts.extra); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  const line = dialog.querySelector('.interview-line');
  const next = dialog.querySelector('.cutscene-next');
  const close = () => {
    if (closed) return;
    closed = true; cancelAnimationFrame(raf); clearInterval(typer); dialog.close(); dialog.remove(); onDone?.(choiceValue);
  };
  const show = () => {
    const l = lines[step];
    full = `${l.who}: "${l.text}"`;
    clearInterval(typer); let i = 0; line.textContent = '';
    next.textContent = step === lines.length - 1 ? 'CONTINUE ▶' : 'NEXT ▶';
    typer = setInterval(() => { line.textContent = full.slice(0, ++i); if (i >= full.length) clearInterval(typer); }, 20);
  };
  next.addEventListener('click', () => {
    if (line.textContent.length < full.length) { clearInterval(typer); line.textContent = full; return; }
    if (step === lines.length - 1 && opts.choices) {
      const box = dialog.querySelector('.interview-answers');
      box.innerHTML = '';
      opts.choices.forEach((choice) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'interview-answer'; b.textContent = choice.label;
        b.addEventListener('click', () => { choiceValue = choice.value; close(); });
        box.append(b);
      });
      return;
    }
    step++; if (step < lines.length) show(); else close();
  });
  dialog.querySelector('.interview-skip')?.addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  show();
}
function grantCareerXp(amount) {
  const before = state.career.level;
  state.career.xp += amount;
  while (state.career.xp >= 100) { state.career.level++; state.career.xp -= 100; }
  if (state.career.level > before) toast(`LEVEL UP! ${state.career.level - before} UPGRADE POINT${state.career.level - before > 1 ? 'S' : ''} · OPEN CAREER`);
}
function applyStoryEffect(effect = {}) {
  const notes = [];
  if (effect.xp) { grantCareerXp(effect.xp); notes.push(`+${effect.xp} XP`); }
  if (effect.fans) { state.career.fans = clampFans((state.career.fans ?? 50) + effect.fans); notes.push(`FANS ${effect.fans > 0 ? '+' : ''}${effect.fans}`); }
  if (notes.length) toast(notes.join(' · '));
}
function moveCareerClub(club) {
  state.career.club = club;
  state.career.status = 'rotation';
  pendingStatusChange = null;
  state.career.ratings = [];
  state.career.form = [];
  if (state.screen === 'career') renderScreen();
}
const teamByName = (name) => teams.clubs.find((c) => c.name === name);
function showMove({ kind, from, to, reason }, onDone) {
  const title = { transfer: 'TRANSFER', loan: 'LOAN MOVE', release: 'NEW BEGINNINGS', return: 'BACK HOME' }[kind] || 'TRANSFER';
  showCutscene(
    { title, scene: 'depart', lines: [...buildMoveLines({ kind, from, to, name: state.career.name.toUpperCase() }), ...(reason ? [{ who: 'AGENT', text: `The relegation clause has taken effect. The move to ${to} keeps your first-team career on track.` }] : [])] },
    onDone,
    { team: teamByName(to), extra: { from: teamByName(from), to: teamByName(to) } },
  );
}
function showClubOffers({ verdict }, onDone) {
  const labels = { loan: 'LOAN OFFERS', transfer: 'TRANSFER OFFERS', release: 'TRIAL OFFERS (FREE AGENT)' };
  const dialog = document.createElement('dialog');
  dialog.className = 'interview';
  dialog.innerHTML = `<h2>${labels[verdict]}</h2><p class="interview-line">Choose your next club.</p><div class="interview-answers"></div>`;
  const box = dialog.querySelector('.interview-answers');
  const parent = state.career.club;
  pickOffers(availableCareerClubs().map((c) => c.name), parent, 3).forEach((name) => {
    const club = teamByName(name);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'interview-answer'; b.style.borderLeft = `8px solid ${club.color}`;
    b.innerHTML = `<small>${verdict === 'loan' ? `LOAN · ${LOAN_MATCHES} MATCHES` : verdict === 'release' ? 'FREE TRANSFER' : 'PERMANENT MOVE'}</small>${escapeHtml(club.name)}`;
    b.addEventListener('click', () => {
      if (verdict === 'loan') state.career.loan = { parent, matchesLeft: LOAN_MATCHES };
      if (verdict === 'release') state.career.fans = clampFans((state.career.fans ?? 50) - 10);
      moveCareerClub(club.name);
      saveCareer();
      dialog.close(); dialog.remove();
      showMove({ kind: verdict, from: parent, to: club.name }, () => {
        toast(`${verdict === 'loan' ? 'LOANED TO' : verdict === 'release' ? 'SIGNED BY' : 'TRANSFERRED TO'} ${club.name.toUpperCase()}`);
        onDone?.();
      });
    });
    box.append(b);
  });
  dialog.addEventListener('cancel', (e) => e.preventDefault());
  document.body.append(dialog);
  dialog.showModal();
}
function showRelegationOffers(pending, onDone) {
  if (!pending?.offers?.length || document.querySelector('#relegation-offers')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'relegation-offers';
  dialog.className = 'interview';
  const performance = Number.isFinite(pending.performance) ? `${pending.performance.toFixed(1)} average` : 'not enough match ratings';
  dialog.innerHTML = `<h2>YOUR CLUB HAS BEEN RELEGATED</h2><p class="interview-line">Your season form (${performance}) opened these three top-flight moves. Choose your next club.</p><div class="interview-answers"></div>`;
  const box = dialog.querySelector('.interview-answers');
  for (const name of pending.offers.slice(0, 3)) {
    const club = teamByName(name);
    if (!club) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'interview-answer';
    button.style.borderLeft = `8px solid ${club.color}`;
    button.innerHTML = `<small>TOP-FLIGHT CLUB · ${'★'.repeat(club.stars || 3)}</small>${escapeHtml(club.name)}`;
    button.addEventListener('click', () => {
      const from = pending.from;
      state.career.pendingRelegationTransfer = null;
      moveCareerClub(club.name);
      saveCareer();
      dialog.close(); dialog.remove();
      showMove({ kind: 'transfer', from, to: club.name, reason: 'CLUB RELEGATION' }, () => {
        toast(`SIGNED FOR ${club.name.toUpperCase()} · PERFORMANCE MOVE`);
        onDone?.();
      });
    });
    box.append(button);
  }
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  document.body.append(dialog);
  dialog.showModal();
}
function showStatusChange(done) {
  const change = pendingStatusChange;
  pendingStatusChange = null;
  if (!change) { done(); return; }
  toast(`SQUAD STATUS · ${STATUS_LABELS[change.to]}`);
  showCutscene({ title: 'SQUAD STATUS', scene: 'coach', lines: buildStatusMeeting(change) }, done);
}
function showPendingMoves(done) {
  const move = pendingMoves.shift();
  if (!move) { done(); return; }
  if (move.kind === 'relegation') { showRelegationOffers(move, () => showPendingMoves(done)); return; }
  showMove(move, () => showPendingMoves(done));
}
function showBallonCeremony(award, done) {
  const frames = ballonCountdown(award, awardRivals());
  if (!frames.some((frame) => frame.rank === 1 && frame.isPlayer)) {
    throw new Error("Cannot display Ballon d'Or ceremony without the saved player winner");
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'interview cutscene ballon-ceremony';
  dialog.setAttribute('aria-labelledby', 'ballon-title');
  dialog.innerHTML = `<h2 id="ballon-title">BALLON D'OR · SEASON ${escapeHtml(award.season)}</h2>
    <canvas class="interview-scene ballon-scene" width="192" height="120" role="img"></canvas>
    <div class="ballon-reveal" aria-live="polite"><small></small><strong></strong><span></span></div>
    ${frames.length < 10 ? '<p class="ballon-note">This saved award has an incomplete shortlist; only available finalists are shown.</p>' : ''}
    <div class="interview-answers"><button type="button" class="interview-answer ballon-next"></button></div>
    <button type="button" class="interview-skip">SKIP CEREMONY →</button>`;
  document.body.append(dialog);
  dialog.showModal();
  const canvas = dialog.querySelector('canvas'), reveal = dialog.querySelector('.ballon-reveal');
  const next = dialog.querySelector('.ballon-next');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer, raf, closed = false;
  const draw = (time) => {
    drawBallonCeremony(canvas, frames[index], state.career.appearance, reducedMotion.matches ? 0 : time / 1000);
    raf = requestAnimationFrame(draw);
  };
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    dialog.close();
    dialog.remove();
    done();
  };
  const show = () => {
    clearTimeout(timer);
    const finalist = frames[index];
    const winner = finalist.rank === 1;
    reveal.querySelector('small').textContent = winner ? 'THE WINNER · #1' : `VOTING RESULTS · #${finalist.rank}`;
    reveal.querySelector('strong').textContent = finalist.name;
    reveal.querySelector('span').textContent = `${finalist.team} · ${finalist.score} ${award.unit}`;
    canvas.setAttribute('aria-label', winner ? `Presenter and ${finalist.name} in suits; ${finalist.name} holds the Ballon d'Or` : `Presenter and ${finalist.name}, ranked ${finalist.rank}, in suits`);
    next.textContent = winner ? 'CONTINUE ▶' : 'NEXT NOMINEE ▶';
    if (!winner) timer = setTimeout(() => { index++; show(); }, 2400);
  };
  next.addEventListener('click', () => {
    if (frames[index].rank === 1) close();
    else { index++; show(); }
  });
  dialog.querySelector('.interview-skip').addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  show();
  raf = requestAnimationFrame(draw);
}
function showPendingAwards(done) {
  const ceremony = availableAwardCeremonies(state.career)[0];
  if (!ceremony) { done?.(); return; }
  const { index, awards } = ceremony;
  const removeAwards = (watched) => {
    const remaining = state.career.awardCeremonies[index].filter((award) => !watched.includes(award));
    if (remaining.length) state.career.awardCeremonies[index] = remaining;
    else state.career.awardCeremonies.splice(index, 1);
    saveCareer();
    showPendingAwards(done);
  };
  const ballonIndex = awards.findIndex((award) => award.id === 'ballon-dor' && award.winner.isPlayer);
  if (ballonIndex !== -1) {
    showBallonCeremony(awards[ballonIndex], () => removeAwards([awards[ballonIndex]]));
    return;
  }
  const award = awards[0];
  const team = [...teams.clubs, ...teams.international].find((item) => item.name === award.winner.team);
  if (!team && award.kind === 'team') console.warn(`No roster available for ceremony team: ${award.winner.team}`);
  const lineup = award.kind === 'team' && team
    ? ceremonyLineup(award, state.career.records, playerRosters[team.code], teamCoaches[team.code], state.career, careerPlayerIndex())
    : null;
  const script = awardScene([award], state.career.name);
  if (award.kind === 'team' && !team) script.lines.unshift({ who: 'PRESENTER', text: `The starting lineup for ${award.winner.team} is unavailable in this save.` });
  showCutscene(script, () => removeAwards([award]), { team, skippable: true, extra: { lineup } });
}
function beginCareerMatch() {
  if (state.career.international && !(state.career.suspension > 0) &&
      takenCareerShirtNumbers(internationalNumberSquad()).has(careerShirtNumber(state.career, true))) {
    toast('CHOOSE AN AVAILABLE INTERNATIONAL SHIRT NUMBER');
    view.querySelector('[data-career-international-number]')?.focus();
    return;
  }
  showPendingAwards(() => {
    const c=state.career,comp=nextCareerCompetition(),form=c.form||[],tail=(r)=>{let n=0;for(let i=form.length-1;i>=0&&form[i]===r;i--)n++;return n;};
    showInterview(buildPreInterview({season:c.season,matchday:c.matchday,level:c.level,role:c.role,competition:comp.name,opponent:opponentNameFor(),suspended:(c.suspension||0)>0,losingRun:tail('L'),winningRun:tail('W')}),(tone)=>{pendingTone=tone;startGame('career');});
  });
}
function showGoodFormOffer(offer, done) {
  const parent = state.career.club;
  const suitor = pickOffers(availableCareerClubs().map((c) => c.name), parent, 1)[0];
  showCutscene(
    { title: 'TRANSFER OFFER', scene: 'coach', lines: [...buildOfferMeeting({ suitor, club: parent, avg: offer.avg, name: state.career.name.toUpperCase() }), { who: 'AGENT', text: `Do you want to leave ${parent} and join ${suitor}?` }] },
    (accepted) => {
      if (!accepted) {
        state.career.fans = clampFans((state.career.fans ?? 50) + 2);
        saveCareer(); toast(`STAYING AT ${parent.toUpperCase()} · FANS +2`); done(); return;
      }
      state.career.loan = null;
      moveCareerClub(suitor);
      state.career.status = 'starter';
      saveCareer();
      showMove({ kind: 'transfer', from: parent, to: suitor }, () => { toast(`SIGNED FOR ${suitor.toUpperCase()} · STARTER`); done(); });
    },
    { choices: [{ label: `✔ ACCEPT · JOIN ${suitor.toUpperCase()}`, value: true }, { label: '✖ DECLINE · STAY', value: false }] },
  );
}
function checkTransferWindow(done) {
  const win = state.career.pendingWindow;
  state.career.pendingWindow = null;
  const eligible = win && !state.career.international;
  const standing = eligible ? evaluateStanding({ ratings: state.career.ratings || [], onLoan: !!state.career.loan }) : null;
  const offer = eligible && !standing ? evaluateOffer({ ratings: state.career.ratings || [] }) : null;
  saveCareer();
  if (standing) {
    showCutscene({ title: win === 'winter' ? 'WINTER TRANSFER WINDOW' : 'END OF SEASON MEETING', scene: 'coach', lines: buildWindowMeeting({ ...standing, window: win, club: state.career.club }) }, () => showClubOffers(standing, done));
  } else if (offer) showGoodFormOffer(offer, done);
  else done?.();
}
function runCareerStory(ctx) {
  const form = state.career.form || [];
  let losingRun = 0;
  for (let i = form.length - 1; i >= 0 && form[i] === 'L'; i--) losingRun++;
  const scene = pickCutscene({ ...ctx, name: state.career.name.toUpperCase(), rating: lastMatchRating, knockout: state.knockout, international: state.career.international, losingRun });
  const afterScene = () => showPendingAwards(() => showStatusChange(() => showPendingMoves(() => checkTransferWindow())));
  if (scene) showCutscene(scene, () => { applyStoryEffect(scene.effect); saveCareer(); afterScene(); });
  else afterScene();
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
  const goalkeeperKits=selectGoalkeeperKits(state.matchKits.home.color,state.matchKits.away.color);
  const careerSquadOptions = (own) => own && !(state.career.suspension > 0)
    ? { protectedStarterIndex: careerPlayerIndex(), protectedNumber: careerShirtNumber(state.career, state.career.international) } : undefined;
  const makePlayers=(team, own)=>{
    const roster=state.mode==='exhibition'?exhibitionSquad(team).starters:state.mode==='career'?careerRoster(team, careerSquadOptions(own)).starters:playerRosters[team.code];
    if(!roster)throw new Error(`Missing player roster for ${team.code}`);
    const kit=own?state.matchKits.home:state.matchKits.away;
    return formations.map((p,i)=>({x:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),y:i===0?240:40+p[1]*400,homeX:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),homeY:i===0?240:40+p[1]*400,team,index:i,color:kit.color,accent:kit.accent,kitPattern:kit.pattern,goalkeeperKit:goalkeeperKits[own?0:1],number:String(roster[i].number),name:roster[i].name,rosterId:roster[i].rosterId,appearance:roster[i].appearance,position:roster[i].position,matchStats:createStatLine(),minutesPlayed:0,own,keeper:i===0}));
  };
  const createBench=(team,own)=>{
    const roster=state.mode==='exhibition'?exhibitionSquad(team).bench:state.mode==='career'?careerRoster(team, careerSquadOptions(own)).bench:playerBenches[team.code];
    if(!roster)throw new Error(`Missing substitute roster for ${team.code}`);
    const kit=own?state.matchKits.home:state.matchKits.away;
    return roster.map((player,index)=>({
      x:own?84:876,y:40+index*55,homeX:own?84:876,homeY:40+index*55,team,index:-1,
      color:kit.color,accent:kit.accent,kitPattern:kit.pattern,goalkeeperKit:goalkeeperKits[own?0:1],number:String(player.number),name:player.name,rosterId:player.rosterId,
      appearance:player.appearance,position:player.position,matchStats:createStatLine(),minutesPlayed:0,own,keeper:false,
    }));
  };
  state.home=makePlayers(state.homeTeam,true); state.away=makePlayers(state.awayTeam,false);
  state.bench={home:createBench(state.homeTeam,true),away:createBench(state.awayTeam,false)};
  state.player=state.mode==='career'?state.home[careerPlayerIndex()]:state.home[9];
  state.careerSuspendedMatch=state.mode==='career'&&(state.career.suspension||0)>0;
  state.careerOut=state.careerSuspendedMatch;
  if(state.careerSuspendedMatch){
    state.player=state.home[9];
    setTimeout(()=>{if(state.screen==='match')toast('SUSPENDED · RED CARD BAN · YOU MANAGE THE TEAM');},600);
  }else if(state.mode==='career'){
    state.player.isCareer=true;
    state.player.name=state.career.name;
    state.player.number=String(careerShirtNumber(state.career, state.career.international));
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
      goalkeeperKit: selectGoalkeeperKits(team.color)[0], keeper: false,
    });
    if (player.position === 'GK') state.player.position = 'CM';
  }
  state.startingXI=state.home.map(({name,appearance})=>({name,appearance:{...appearance}}));
  const allHome=state.home,allAway=state.away;
  if(state.mode==='practice'){state.practiceUser=state.player;}
  else if(state.mode!=='career')state.player.x=418;
  state.ball={x:480,y:240,vx:0,vy:0};state.running=false;
  function drawPlayer(p, selected=false) {
    const x=Math.round(p.x), y=Math.round(p.y);
    if(selected){ctx.fillStyle='rgba(99,221,105,.12)';ctx.fillRect(x-13,y-18,26,37);ctx.strokeStyle='#63dd69';ctx.lineWidth=2;ctx.strokeRect(x-13,y-18,26,37);}
    const nowMs=performance.now();
    if(p.slideUntil>nowMs){
      const sx=p.slideDir?.x>=0?1:-1;
      ctx.save();ctx.translate(x,y+9);ctx.rotate(-sx*Math.PI/2);drawPlayerSprite(ctx,p,0,0);ctx.restore();
      ctx.fillStyle='rgba(222,205,160,.7)';
      for(let i=1;i<=4;i++)ctx.fillRect(Math.round(x-sx*(14+i*7)),Math.round(y+16-(i%2)*4),4+i%3,3);
    }else drawPlayerSprite(ctx, p, x, y);
    const label=`#${p.number} ${p.name}`;
    ctx.font='bold 7px monospace';ctx.textAlign='center';
    const labelWidth=Math.min(106,Math.max(38,Math.ceil(ctx.measureText(label).width+8)));
    const labelY=Math.max(2,y-(p.own?27:40));
    ctx.fillStyle='rgba(12,20,15,.84)';ctx.fillRect(x-labelWidth/2,labelY,labelWidth,11);
    ctx.strokeStyle=p.accent;ctx.lineWidth=1;ctx.strokeRect(x-labelWidth/2,labelY,labelWidth,11);
    ctx.fillStyle='#fff8e6';ctx.fillText(label,x,labelY+8,labelWidth-6);
    if(p.yellows){ctx.fillStyle='#ffd23f';ctx.fillRect(x+labelWidth/2+2,labelY,6,10);}
  }
  function drawReferee() {
    const ref=state.referee;
    if(!ref||performance.now()>ref.until)return;
    const colors={none:'#e8f0dd',yellow:'#ffd23f',red:'#e23d3d'};
    ctx.fillStyle='rgba(12,20,15,.9)';ctx.fillRect(280,60,400,44);
    ctx.strokeStyle=colors[ref.card];ctx.lineWidth=2;ctx.strokeRect(280,60,400,44);
    ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillStyle=colors[ref.card];
    ctx.fillText(ref.text,490,78);
    ctx.font='bold 10px monospace';ctx.fillStyle='#fff8e6';ctx.fillText(ref.detail,490,95);
    if(ref.card!=='none'&&ref.player){ctx.fillStyle=colors[ref.card];ctx.fillRect(Math.round(ref.player.x)-5,Math.round(ref.player.y)-62,10,14);}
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
      const scenario=getTrainingScenario(state.practiceScenario);
      if(scenario.id==='dribbling'){
      const cones=[[340,180],[480,302],[620,190]];cones.forEach(([x,y])=>{ctx.fillStyle='#e77948';ctx.fillRect(x-9,y-2,18,4);ctx.fillStyle='#f29a55';ctx.fillRect(x-6,y-13,12,11);ctx.fillRect(x-3,y-18,6,5);ctx.fillStyle='#ffe08a';ctx.fillRect(x-6,y-5,12,2);});
      [218,240,262].forEach(y=>{ctx.strokeStyle='#f4dc70';ctx.lineWidth=2;ctx.beginPath();ctx.arc(932,y,8,0,Math.PI*2);ctx.stroke();});
      ctx.fillStyle='#fff0a0';ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillText('DRIBBLE THROUGH THE CONES · FINISH ON TARGET',34,40);
      }else{ctx.fillStyle='#fff0a0';ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillText(`${scenario.label} · ${scenario.blurb}`,34,40);}
      const touches=document.querySelector('#practice-touches');if(touches)touches.textContent=state.practiceHits;
    }
    state.home.filter(p=>!p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>!p.keeper).forEach(p=>drawPlayer(p));state.home.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));
    {const sp=state.player;if(sp&&state.running&&state.mode!=='practice'&&!isCpuVsCpu()&&(sp.stamina??100)<99){const pct=(sp.stamina??100)/100;ctx.fillStyle='rgba(8,14,10,.75)';ctx.fillRect(sp.x-14,sp.y+17,28,4);ctx.fillStyle=pct>.5?'#d4e772':pct>.25?'#f0b43e':'#e4574d';ctx.fillRect(sp.x-13,sp.y+18,26*pct,2);}}
    const b=state.ball;ctx.fillStyle='rgba(16,27,20,.28)';ctx.fillRect(Math.round(b.x)-5,Math.round(b.y)+3,11,3);ctx.fillStyle='#fff8dc';ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,8,8);ctx.fillStyle='#232a25';ctx.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,3,3);ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,2,2);ctx.fillRect(Math.round(b.x)+2,Math.round(b.y)+2,2,2);
    if(!isCpuVsCpu()){
      if(state.chargingAction)state.charge=Math.min(1,(performance.now()-state.chargeStarted)/1300);
      const aim=state.aim;ctx.save();ctx.strokeStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillStyle=ctx.strokeStyle;ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(state.ball.x,state.ball.y);ctx.lineTo(aim.x,aim.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(aim.x,aim.y,9,0,Math.PI*2);ctx.moveTo(aim.x-15,aim.y);ctx.lineTo(aim.x+15,aim.y);ctx.moveTo(aim.x,aim.y-15);ctx.lineTo(aim.x,aim.y+15);ctx.stroke();if(state.chargingAction){ctx.fillStyle='#19251b';ctx.fillRect(aim.x-22,aim.y-23,44,5);ctx.fillStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillRect(aim.x-21,aim.y-22,42*state.charge,3);}ctx.restore();
    }
    drawReferee();
    if(state.replay){ctx.fillStyle='rgba(8,16,12,.18)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ff5a4f';ctx.fillRect(w-168,26,10,10);ctx.fillStyle='#fff6d6';ctx.font='bold 16px monospace';ctx.textAlign='left';ctx.fillText('INSTANT REPLAY',w-152,36);ctx.font='bold 10px monospace';ctx.fillText('CLICK TO SKIP',w-152,52);ctx.fillStyle='rgba(255,246,214,.7)';ctx.fillRect(0,h-4,w*(state.replay.progress||0),4);}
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
      x=player.homeX+direction*(player.index<=4?48+Math.max(-10,Math.min(70,progress*.22)):25+Math.max(-20,Math.min(45,progress*.12)));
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
  function resetAtCenter(keepPlayer=false) { state.exemptNextKick=true;state.offside=null;state.keeperPossession=null;state.possessionSide=null;state.possessionPlayer=null;state.lastShotBy=null;state.lastPassBy=null;state.lastAssistBy=null;state.agentPlan=null;state.homeAgentPlan=null;state.agentRequestedAt=0;state.homeAgentRequestedAt=0;state.agentActionId=0;state.homeAgentActionId=0;state.ball={x:480,y:240,vx:0,vy:0};state.home.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.away.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.player=keepPlayer?state.home[state.home.indexOf(state.player)]:state.mode==='practice'?(state.home.includes(state.practiceUser)?state.practiceUser:fieldOf('home')[0]||state.home[0]):state.home[state.mode==='career'?careerPlayerIndex():9];if(state.player.keeper&&state.mode!=='practice'){state.player.x=state.attackRight?42:918;state.player.y=240;}else{state.player.x=state.attackRight?418:542;state.player.y=240;}state.facing={x:state.attackRight?1:-1,y:0}; }
  function periodBreak(title,copy,buttonText,swap,logText){
    state.running=false;stopStadiumAmbience();state.halfToken++;
    addLog('time',logText);
    const substitutions=applyQueuedSubstitutions();
    if(substitutions.applied||substitutions.failed)toast(substitutions.failed?'SUBSTITUTION FAILED · CHECK TEAM MANAGEMENT':'SUBSTITUTION COMPLETE');
    playMatchEffect('halftimeWhistle', 0.75);
    if(swap){state.attackRight=!state.attackRight;[...state.home,...state.away].forEach(q=>{q.x=960-q.x;q.homeX=960-q.homeX;});}
    resetAtCenter(true);
    const overlay=document.querySelector('#game-overlay');overlay?.classList.remove('hidden');
    if(overlay?.querySelector('h2'))overlay.querySelector('h2').textContent=title;
    if(overlay?.querySelector('p'))overlay.querySelector('p').textContent=copy;
    const button=document.querySelector('#start-playing');if(button)button.innerHTML=`${buttonText} <span>→</span>`;
    showSubstitutions(substitutions.changes);
  }
  const shootoutDelay=(pens)=>pens?1500:2200;
  function endMatch(){
    state.running=false;state.fullTime=true;stopStadiumAmbience();
    const [h,a]=state.score,pens=state.shootout;
    if(h===a&&!pens)playCommentaryClip('fullTimeDraw');
    addLog('time',`Full time: ${state.homeTeam.name} ${h}–${a} ${state.awayTeam.name}${pens?` · ${pens.winner==='home'?state.homeTeam.name:state.awayTeam.name} win ${pens.goals[0]}–${pens.goals[1]} on penalties`:''}`);
    const interviewCtx=state.mode==='career'&&!state.career.resultPending?careerInterviewContext():null;
    completeCareerMatch();
    if(interviewCtx)setTimeout(()=>showInterview(buildPostInterview(interviewCtx),(tone)=>{const o=interviewCtx.won?'win':interviewCtx.goalsFor===interviewCtx.goalsAgainst&&!interviewCtx.shootout?'draw':'loss';state.career.fans=clampFans((state.career.fans??50)+fanRapportChange(tone,o));saveCareer();toast(`FAN RAPPORT ${fanRapportChange(tone,o)>=0?'+':''}${fanRapportChange(tone,o)} · ${state.career.fans}`);setTimeout(()=>runCareerStory(interviewCtx),1800);}),shootoutDelay(state.shootout));
    toast(`FULL TIME · ${h} – ${a}${pens?` (${pens.goals[0]}–${pens.goals[1]} pens)`:''}`);
    const overlay=document.querySelector('#game-overlay');overlay?.classList.remove('hidden');
    const button=document.querySelector('#start-playing');if(button)button.hidden=false;
    renderPauseHub('log');
  }
  function runShootout(){
    state.running=false;stopStadiumAmbience();
    const so={goals:[0,0],taken:[0,0],kicks:[[],[]],winner:null};state.shootout=so;
    addLog('time','Penalty shootout begins');
    const lists=[fieldOf('home').reverse(),fieldOf('away').reverse()];
    document.querySelector('#game-overlay')?.classList.add('hidden');
    const codes=[state.homeTeam.code,state.awayTeam.code];
    const banner=(text,taker)=>{state.referee={text:'PENALTY SHOOTOUT',detail:text,card:'none',player:taker,until:performance.now()+6000};};
    const animate=(duration,frame,done)=>{
      const begin=performance.now();
      const tick=()=>{
        if(!canvas.isConnected||state.screen!=='match')return;
        const k=Math.min(1,(performance.now()-begin)/duration);
        frame(k);
        if(k<1)requestAnimationFrame(tick);else done();
      };
      requestAnimationFrame(tick);
    };
    const step=()=>{
      if(!canvas.isConnected||state.screen!=='match')return;
      const idx=(so.taken[0]+so.taken[1])%2,side=idx?'away':'home',defSide=idx?'home':'away',list=lists[idx];
      const taker=list[so.taken[idx]%list.length];
      const chance=taker.isCareer?Math.min(.92,.72+state.career.level*.02):.76;
      const roll=Math.random(),outcome=roll<chance?'goal':roll<chance+.13?'saved':'missed';
      const goalLeft=defendsLeft(defSide),goalLineX=goalLeft?0:960,spotX=goalLeft?110:850,dirX=goalLeft?-1:1;
      const keeper=state[defSide].find((q)=>q.keeper);
      const parked=[...state.home,...state.away].filter((q)=>q!==taker&&!q.keeper);
      parked.forEach((q,i)=>{q.x=480+(q.own?-40:40);q.y=120+i*12;});
      taker.x=spotX-dirX*34;taker.y=240;
      if(keeper){keeper.x=goalLineX+(goalLeft?14:-14);keeper.y=240;}
      const b=state.ball;b.x=spotX;b.y=240;b.vx=0;b.vy=0;
      const side2=Math.random()<.5?-1:1;
      const targetY=outcome==='missed'?240+side2*(75+Math.random()*30):240+side2*(15+Math.random()*28);
      const diveY=outcome==='goal'?240-side2*(20+Math.random()*25):targetY;
      banner(`${taker.name.toUpperCase()} (${codes[idx]}) · ${codes[0]} ${so.goals[0]}–${so.goals[1]} ${codes[1]}`,taker);
      setTimeout(()=>{
        const runStart={x:taker.x};
        animate(250,(k)=>{taker.x=runStart.x+dirX*28*k;},()=>{
          playMatchEffect('halftimeWhistle',0.4);
          const kx=goalLineX-dirX*(outcome==='goal'?9:-8),ky=targetY,sx=b.x,sy=b.y,ky0=keeper?keeper.y:240;
          const stopX=outcome==='saved'?goalLineX+(goalLeft?26:-26):kx;
          animate(520,(k)=>{
            b.x=sx+(stopX-sx)*k;b.y=sy+(ky-sy)*k;
            if(keeper)keeper.y=ky0+(diveY-ky0)*Math.min(1,k*1.4);
          },()=>{
            if(outcome==='goal')so.goals[idx]++;
            so.taken[idx]++;so.kicks[idx].push(outcome==='goal'?'●':'✕');
            const verb=outcome==='goal'?'SCORES!':outcome==='saved'?'SAVED!':'MISSES!';
            addLog('pen',`Shootout (${codes[idx]}): ${taker.name} ${verb.toLowerCase().replace('!','')} · ${so.goals[0]}–${so.goals[1]}`);
            toast(`${taker.name.toUpperCase()} ${verb}`);
            banner(`${verb} ${codes[0]} ${so.kicks[0].join(' ')} (${so.goals[0]}) · ${codes[1]} ${so.kicks[1].join(' ')} (${so.goals[1]})`,taker);
            const winner=shootoutWinner(so.goals,so.taken);
            if(winner){so.winner=winner;setTimeout(()=>{if(canvas.isConnected&&state.screen==='match')endMatch();},2200);return;}
            setTimeout(step,1800);
          });
        });
      },1100);
    };
    setTimeout(step,1500);
  }
  function recordReplayFrame(t){
    if(state.mode==='practice')return;
    const buf=state.replayBuf;
    if(buf.length&&t-buf[buf.length-1].t<40)return;
    const b=state.ball;
    buf.push({t,b:[b.x,b.y],h:state.home.map((q)=>[q.x,q.y]),a:state.away.map((q)=>[q.x,q.y])});
    while(buf.length&&t-buf[0].t>5500)buf.shift();
  }
  function playReplay(done){
    const frames=state.replayBuf.slice();
    state.replayBuf=[];
    if(frames.length<12||reducedMotion.matches){done();return;}
    const keep={ball:state.ball,home:state.home.map((q)=>[q.x,q.y]),away:state.away.map((q)=>[q.x,q.y])};
    const overlay=document.querySelector('#game-overlay');
    overlay?.classList.add('hidden');
    const replay={skip:false};state.replay=replay;
    const skip=()=>{replay.skip=true;};
    canvas.addEventListener('pointerdown',skip);
    const speed=.7,total=frames[frames.length-1].t-frames[0].t,start=performance.now();
    const finish=()=>{
      canvas.removeEventListener('pointerdown',skip);
      state.replay=null;
      state.ball=keep.ball;
      state.home.forEach((q,i)=>{if(keep.home[i]){q.x=keep.home[i][0];q.y=keep.home[i][1];}});
      state.away.forEach((q,i)=>{if(keep.away[i]){q.x=keep.away[i][0];q.y=keep.away[i][1];}});
      overlay?.classList.remove('hidden');
      done();
    };
    const step=()=>{
      if(!canvas.isConnected||state.screen!=='match'){state.replay=null;return;}
      const elapsed=(performance.now()-start)*speed;
      if(replay.skip||elapsed>=total){finish();return;}
      const target=frames[0].t+elapsed;
      let i=frames.findIndex((f)=>f.t>=target);if(i<1)i=1;
      const f0=frames[i-1],f1=frames[i],k=Math.min(1,Math.max(0,(target-f0.t)/Math.max(1,f1.t-f0.t)));
      const lerp=(a,c)=>a+(c-a)*k;
      state.ball={x:lerp(f0.b[0],f1.b[0]),y:lerp(f0.b[1],f1.b[1]),vx:0,vy:0};
      if(f0.h.length===state.home.length&&f1.h.length===state.home.length)state.home.forEach((q,n)=>{q.x=lerp(f0.h[n][0],f1.h[n][0]);q.y=lerp(f0.h[n][1],f1.h[n][1]);});
      if(f0.a.length===state.away.length&&f1.a.length===state.away.length)state.away.forEach((q,n)=>{q.x=lerp(f0.a[n][0],f1.a[n][0]);q.y=lerp(f0.a[n][1],f1.a[n][1]);});
      replay.progress=elapsed/total;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function resetAfterGoal(team) {
    if (state.mode === 'practice') {
      if (team === 0) {
        state.practiceGoals++;
        const count = document.querySelector('#practice-goals');
        if (count) count.textContent = state.practiceGoals;
      }
      state.running = false;
      toast(team === 0 ? 'NICE FINISH · TARGET HIT!' : 'CONCEDED · RESETTING DRILL');
      setTimeout(() => {
        if (state.screen === 'match') {
          setupScenario();
          state.running = true;
        }
      }, 900);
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
    if (scorerPlayer && scorerPlayer === state.lastShotBy) scorerPlayer.bestGoalDistance = Math.max(scorerPlayer.bestGoalDistance || 0, scorerPlayer.awardShotDistance || 0);
    if (assister) recordMatchStat(side, assister, 'assists');
    state.lastAssistBy = null;
    state.possessionSide=null;
    state.possessionPlayer=null;
    const previousTeamScore = state.score[team];
    state.score[team]++;
    document.querySelector('#score-home').textContent = state.score[0];
    document.querySelector('#score-away').textContent = state.score[1];
    const scorerName = team === 0 ? state.homeTeam.name : state.awayTeam.name;
    addLog('goal', `GOAL ${state.score[0]}–${state.score[1]}: ${scorerPlayer?.name || scorerName}${assister ? ` (assist ${assister.name})` : ''} · ${scorerName}`);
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
      if (state.screen !== 'match' || state.fullTime) return;
      playReplay(() => afterGoal());
    }, 1250);
    const afterGoal = () => {
      if (state.screen !== 'match' || state.fullTime) return;
      const substitutions = applyQueuedSubstitutions();
      if (substitutions.applied || substitutions.failed) {
        toast(substitutions.failed ? 'SUBSTITUTION FAILED · CHECK TEAM MANAGEMENT' : 'SUBSTITUTION COMPLETE · KICKOFF');
      }
      resetAtCenter();
      if (state.mode === 'career' && team === 0) {
        state.career.goals++;
        saveCareer();
      }
      showSubstitutions(substitutions.changes, () => {
        state.running = true;
        startStadiumAmbience();
        overlay?.classList.add('hidden');
        if (button) button.innerHTML = 'RESUME MATCH <span>→</span>';
      });
    };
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
    state.lastPassBy=taker;state.offsideExempt=true;
    state.lastTouch=side;
    state.lastShot=performance.now();
    toast(`${kind==='CORNER'?'CORNER CROSSED':'THROW-IN PLAYED'} · ${state[`${side}Team`].name}`);
  }
  function restartSetPiece(kind,x,y,receiver){
    state.running=false;state.exemptNextKick=true;state.offside=null;
    const substitutions=applyQueuedSubstitutions();
    state.ball={x,y,vx:0,vy:0};
    const roster=receiver==='home'?state.home.filter(q=>!q.keeper):state.away.filter(q=>!q.keeper);
    const player=roster.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    if(!player){state.ball={x:480,y:240,vx:0,vy:0};state.running=true;return;}
    const dir=receiver==='home'?(state.attackRight?1:-1):(state.attackRight?-1:1);
    player.x=Math.max(30,Math.min(930,x-dir*14));
    player.y=Math.max(26,Math.min(454,y+(kind==='THROW-IN'?(y<240?9:-9):0)));
    if(receiver==='home'){
      if(allowsTeamControl())state.player=player;
    }else{
      player.x=x-dir*12;
      player.y=y;
    }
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
    const halfAtRestart=state.halfToken;
    showSubstitutions(substitutions.changes, () => {
      setTimeout(()=>{
        if(!canvas.isConnected||state.screen!=='match'||state.fullTime||state.halfToken!==halfAtRestart)return;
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
      if(!state.pendingSubs[side]&&state.mode!=='practice'&&(side==='away'||isCpuVsCpu())){
        const auto=chooseAutoSubstitution(state[side],state.bench[side],(q)=>calculatePerformanceRating(q.matchStats,q.minutesPlayed),(q)=>q.minutesPlayed,state.substitutionsUsed[side]);
        state.pendingSubs[side]=auto?{...auto,outPlayer:state[side][auto.outIndex]}:null;
      }
      const pending=state.pendingSubs[side];
      if(!pending)continue;
      state.pendingSubs[side]=null;
      const outIndex=pending.outPlayer?state[side].indexOf(pending.outPlayer):pending.outIndex;
      const substitution=outIndex>=0?applySubstitution(side,outIndex,pending.benchIndex):null;
      if(substitution){changes.push({ ...substitution, team: state[`${side}Team`] });addLog('sub',`Substitution (${state[`${side}Team`].code}): ${substitution.replacement.name} on for ${substitution.outgoing.name}`);}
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
  const dirOf=(side)=>side==='home'?(state.attackRight?1:-1):(state.attackRight?-1:1);
  const defendsLeft=(side)=>(side==='home')===state.attackRight;
  const fieldOf=(side)=>state[side].filter((q)=>!q.keeper);
  const nearestTo=(list,x,y)=>[...list].sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0];
  const placePlayer=(q,x,y)=>{q.x=Math.max(24,Math.min(936,x));q.y=Math.max(22,Math.min(458,y));};
  function keeperGuessY(q,b){
    const g=state.penaltyGuess;
    if(!g||g.keeper!==q||g.until<performance.now())return null;
    if(g.y===null){
      if(Math.hypot(b.vx,b.vy)<2)return 240;
      g.y=240+(Math.random()<.5?-1:1)*(34+Math.random()*12);
    }
    return g.y;
  }
  function arrangeDeadBall(kind,side,x,y,preferred){
    const dir=dirOf(side),other=side==='home'?'away':'home';
    const attackers=fieldOf(side),defenders=fieldOf(other);
    const goalX=dir>0?952:8;
    const spot=kind==='PENALTY'?{x:dir>0?850:110,y:240}:{x,y};
    const taker=preferred&&attackers.includes(preferred)?preferred:nearestTo(attackers,spot.x,spot.y);
    state.ball={x:spot.x,y:spot.y,vx:0,vy:0};
    if(!taker)return null;
    const ownKeeper=state[side].find((q)=>q.keeper&&q!==state.player),otherKeeper=state[other].find((q)=>q.keeper&&q!==state.player);
    if(ownKeeper)placePlayer(ownKeeper,dir>0?42:918,240);
    if(otherKeeper)placePlayer(otherKeeper,dir>0?918:42,240);
    placePlayer(taker,spot.x-dir*(kind==='PENALTY'||kind==='FREE KICK'?16:12),spot.y+(kind==='THROW-IN'?(spot.y<240?9:-9):0));
    const mates=attackers.filter((q)=>q!==taker);
    if(kind==='PENALTY'){
      const everyone=[...mates,...defenders];
      everyone.forEach((q,i)=>placePlayer(q,(dir>0?780:180)+(q.own===(side==='home')?0:dir*18),110+i*(260/Math.max(1,everyone.length-1))));
    }else if(kind==='FREE KICK'){
      const toGoal=Math.hypot(goalX-spot.x,240-spot.y)||1,ux=(goalX-spot.x)/toGoal,uy=(240-spot.y)/toGoal;
      const wall=[...defenders].sort((a,c)=>Math.hypot(a.x-spot.x,a.y-spot.y)-Math.hypot(c.x-spot.x,c.y-spot.y)).slice(0,toGoal>140?3:0);
      wall.forEach((q,i)=>placePlayer(q,spot.x+ux*64-uy*(i-1)*16,spot.y+uy*64+ux*(i-1)*16));
      mates.forEach((q,i)=>placePlayer(q,goalX-dir*(110+i*35),180+i*60));
      defenders.filter((q)=>!wall.includes(q)).forEach((q,i)=>placePlayer(q,goalX-dir*(70+i*30),170+i*70));
    }else if(kind==='CORNER'){
      mates.forEach((q,i)=>placePlayer(q,goalX-dir*(45+i*30),185+i*55));
      defenders.forEach((q,i)=>placePlayer(q,goalX-dir*(35+i*28),170+i*38));
    }else if(kind==='THROW-IN'){
      const top=spot.y<240;
      mates.forEach((q,i)=>placePlayer(q,spot.x+dir*(60+i*60),top?95+i*70:385-i*70));
      defenders.forEach((q,i)=>placePlayer(q,spot.x+dir*(40+i*50),top?130+i*70:350-i*70));
    }
    state.deadBall={kind,side,taker,spot,startedAt:performance.now()};
    state.penaltyGuess=kind==='PENALTY'&&otherKeeper&&side==='home'&&!isCpuVsCpu()?{keeper:otherKeeper,y:null,until:performance.now()+9000}:null;
    state.possessionSide=side;state.possessionPlayer=taker;
    state.lastShotBy=null;state.lastPassBy=null;state.lastAssistBy=null;
    state.lastTouch=other;
    state.keeperPossession=null;
    if(side==='home'&&allowsTeamControl()&&!isCpuVsCpu()){state.player=taker;state.facing={x:dir,y:0};}
    return taker;
  }
  function aiTakeDeadBall(kind,side,taker,indirect=false){
    const dir=dirOf(side),b=state.ball,goalX=dir>0?952:8;
    const shoot=(power)=>{
      const aimY=240+(Math.random()<.5?-1:1)*(25+Math.random()*30);
      const angle=Math.atan2(aimY-b.y,goalX-b.x);
      b.vx=Math.cos(angle)*power;b.vy=Math.sin(angle)*power;
      recordMatchStat(side,taker,'shots');
      state.lastShotBy=taker;state.lastPassBy=null;state.lastShot=performance.now();state.lastTouch=side;
    };
    if(kind==='PENALTY'||(!indirect&&kind==='FREE KICK'&&Math.abs(goalX-b.x)<340)){shoot(kind==='PENALTY'?9:8);return;}
    const receiver=nearestTo(fieldOf(side).filter((q)=>q!==taker),b.x+dir*140,240);
    if(!receiver){b.vx=dir*5;state.lastTouch=side;return;}
    const dx=receiver.x-b.x,dy=receiver.y-b.y,distance=Math.hypot(dx,dy)||1,power=Math.max(3.4,Math.min(7,distance*.03));
    b.vx=dx/distance*power;b.vy=dy/distance*power;
    recordMatchStat(side,taker,'passes');
    state.lastPassBy=taker;state.lastShotBy=null;state.lastTouch=side;state.lastShot=performance.now();
  }
  function sendOff(player,side){
    const index=state[side].indexOf(player);
    if(index>=0)state[side].splice(index,1);
    state.sentOff[side].push(player);
    state.agentPlan=null;state.homeAgentPlan=null;
    if(player.keeper){
      const benchIndex=state.bench[side].findIndex((q)=>!q.subbedOut&&/GK/.test(q.position));
      const outfield=state[side].filter((q)=>!q.keeper&&!q.isCareer);
      const sacrifice=outfield.sort((x,y)=>(calculatePerformanceRating(x.matchStats,x.minutesPlayed)??6)-(calculatePerformanceRating(y.matchStats,y.minutesPlayed)??6))[0];
      const swap=benchIndex>=0&&sacrifice&&state.substitutionsUsed[side]<5?applyPlayerSubstitution(state[side],state.bench[side],state[side].indexOf(sacrifice),benchIndex):null;
      if(swap){
        const keeper=swap.replacement;
        Object.assign(keeper,{keeper:true,position:'GK',goalkeeperKit:player.goalkeeperKit,color:player.color,accent:player.accent});
        state.substitutionsUsed[side]++;
        if(state.player===swap.outgoing)state.player=keeper;
        if(state.possessionPlayer===swap.outgoing)state.possessionPlayer=null;
        addLog('sub',`Goalkeeper change (${state[`${side}Team`].code}): ${keeper.name} on for ${swap.outgoing.name}`);
        toast(`GK ${keeper.name.toUpperCase()} COMES ON FOR ${swap.outgoing.name.toUpperCase()}`);
      }else{
        const goalX=defendsLeft(side)?0:960;
        const stand=state[side].filter((q)=>!q.keeper).sort((x,y)=>Math.abs(x.x-goalX)-Math.abs(y.x-goalX))[0];
        if(stand){stand.keeper=true;stand.position='GK';stand.goalkeeperKit=player.goalkeeperKit;stand.color=player.color;stand.accent=player.accent;}
      }
    }
    if(player.isCareer&&side==='home'){state.career.suspension=1;saveCareer();state.careerControlMode='team';}
    if(state.possessionPlayer===player)state.possessionPlayer=null;
    if(state.keeperPossession?.keeper===player)state.keeperPossession=null;
    if(state.player===player){
      const next=nearestTo(fieldOf('home'),state.ball.x,state.ball.y);
      if(next)state.player=next;
    }
    if(state.practiceUser===player)state.practiceUser=state.player;
  }
  function callFoul(fouler,victim,severity){
    const now=performance.now();
    if(!state.running||now-state.lastFoulAt<9000||!fouler||!victim||state.screen!=='match')return false;
    state.lastFoulAt=now;
    state.running=false;
    const foulSide=fouler.own?'home':'away',winSide=foulSide==='home'?'away':'home';
    let card=decideFoulCard(severity);
    fouler.fouls=(fouler.fouls||0)+1;
    let secondYellow=false;
    if(card==='yellow'){fouler.yellows=(fouler.yellows||0)+1;if(fouler.yellows>=2){card='red';secondYellow=true;}}
    recordMatchStat(foulSide,fouler,'fouls');
    if(card==='yellow'||secondYellow)recordMatchStat(foulSide,fouler,'yellowCards');
    if(card==='red')recordMatchStat(foulSide,fouler,'redCards');
    const spotX=Math.max(30,Math.min(930,victim.x)),spotY=Math.max(30,Math.min(450,victim.y));
    const penalty=isInPenaltyBox(spotX,spotY,defendsLeft(foulSide));
    const kind=penalty?'PENALTY':'FREE KICK';
    const cardText={none:'FOUL · NO CARD',yellow:'FOUL · YELLOW CARD',red:secondYellow?'SECOND YELLOW · RED CARD':'FOUL · RED CARD'}[card];
    state.referee={text:cardText,detail:`${fouler.name.toUpperCase()} · ${penalty?'PENALTY KICK':'FREE KICK'} ${winSide==='home'?state.homeTeam.code:state.awayTeam.code}`,card,player:fouler,until:now+2600};
    state.ball.vx=0;state.ball.vy=0;
    state.keeperPossession=null;
    addLog(card==='red'?'red':card==='yellow'?'yellow':'foul',`${card==='red'?(secondYellow?'Second yellow, red card':'Red card'):card==='yellow'?'Yellow card':'Foul'}: ${fouler.name} (${foulSide==='home'?state.homeTeam.code:state.awayTeam.code}) · ${penalty?'penalty':'free kick'}`);
    playMatchEffect('halftimeWhistle',0.5);
    setTimeout(()=>{
      if(!canvas.isConnected||state.screen!=='match'||state.fullTime)return;
      if(card==='red')sendOff(fouler,foulSide);
      const taker=arrangeDeadBall(kind,winSide,spotX,spotY,state.practiceUser&&winSide==='home'?state.practiceUser:undefined);
      if(!taker){state.running=true;return;}
      toast(`${kind} · ${winSide==='home'?state.homeTeam.name:state.awayTeam.name}`);
      setTimeout(()=>{
        if(!canvas.isConnected||state.screen!=='match'||state.fullTime)return;
        if(isCpuVsCpu()||taker!==state.player)aiTakeDeadBall(kind,winSide,taker);
        state.running=true;
      },900);
    },2300);
    return true;
  }
  function aiSlideStep(q,side,dt){
    const now=performance.now();
    if(q.slideUntil>now){
      const slow=Math.max(.35,(q.slideUntil-now)/420);
      q.x=Math.max(32,Math.min(928,q.x+q.slideDir.x*5.2*slow*dt));
      q.y=Math.max(27,Math.min(453,q.y+q.slideDir.y*5.2*slow*dt));
      resolveSlide(q,side);
      return true;
    }
    if(q.keeper||now<(q.slideReadyAt||0)||state.deadBall)return false;
    const carrier=state.possessionSide&&state.possessionSide!==side?state.possessionPlayer:null;
    if(!carrier||carrier.keeper)return false;
    const dx=carrier.x-q.x,dy=carrier.y-q.y,distance=Math.hypot(dx,dy);
    if(distance<22||distance>54||Math.random()>.003*dt)return false;
    Object.assign(q,{slideDir:{x:dx/distance,y:dy/distance},slideUntil:now+420,slideReadyAt:now+2800,slideHit:false});
    return true;
  }
  function tryAiFoul(q,side){
    const carrier=state.possessionSide&&state.possessionSide!==side?state.possessionPlayer:null;
    if(!carrier||carrier.keeper||Math.hypot(carrier.x-q.x,carrier.y-q.y)>34||Math.random()>.00025)return false;
    return callFoul(q,carrier,Math.random()<.15?'reckless':'normal');
  }
  function resolveSlide(p,side){
    if(p.slideHit)return;
    const opp=side==='home'?'away':'home',b=state.ball,dir=p.slideDir,now=performance.now();
    const victim=nearestTo(fieldOf(opp).filter((q)=>Math.hypot(q.x-p.x,q.y-p.y)<24),p.x,p.y);
    if(victim){
      p.slideHit=true;
      const carrying=Math.hypot(victim.x-b.x,victim.y-b.y)<30&&Math.hypot(b.vx,b.vy)<3.5;
      const fromBehind=carrying&&dir.x*dirOf(opp)>.5;
      if(!carrying&&Math.random()<.3)return;
      const cleanChance=side==='home'&&p===state.player&&state.mode==='career'?Math.max(.4,Math.min(.88,.62+(careerAttribute('DEFENDING',60)-60)/200)):.62;
      if(carrying&&!fromBehind&&Math.random()<cleanChance+.12){
        b.x=victim.x+dir.x*16;b.y=victim.y+dir.y*16;b.vx=dir.x*4.2;b.vy=dir.y*4.2;
        state.lastTouch=side;state.lastShotBy=null;state.lastPassBy=null;
        victim.stunUntil=now+800;
        recordMatchStat(side,p,'takeaways');
        toast('CLEAN TACKLE!');
      }else callFoul(p,victim,fromBehind||!carrying?'reckless':'normal');
    }else if(Math.hypot(b.x-p.x,b.y-p.y)<24&&Math.hypot(b.vx,b.vy)<5){
      p.slideHit=true;
      b.vx=dir.x*4.5;b.vy=dir.y*4.5;state.lastTouch=side;
    }
  }
  function offsideCall(q,side){
    const now=performance.now();
    if(!state.running||!q||state.screen!=='match')return false;
    state.lastFoulAt=now;state.running=false;state.offside=null;
    const winSide=side==='home'?'away':'home';
    const spotX=Math.max(30,Math.min(930,q.x)),spotY=Math.max(30,Math.min(450,q.y));
    state.referee={text:'OFFSIDE',detail:`${q.name.toUpperCase()} · INDIRECT FREE KICK ${winSide==='home'?state.homeTeam.code:state.awayTeam.code}`,card:'none',player:q,until:now+2600};
    state.ball.vx=0;state.ball.vy=0;state.keeperPossession=null;
    recordMatchStat(side,q,'offsides');
    addLog('offside',`Offside: ${q.name} (${side==='home'?state.homeTeam.code:state.awayTeam.code})`);
    playMatchEffect('halftimeWhistle',0.5);
    setTimeout(()=>{
      if(!canvas.isConnected||state.screen!=='match'||state.fullTime)return;
      const taker=arrangeDeadBall('FREE KICK',winSide,spotX,spotY);
      if(!taker){state.running=true;return;}
      toast(`OFFSIDE · ${winSide==='home'?state.homeTeam.name:state.awayTeam.name} FREE KICK`);
      setTimeout(()=>{
        if(!canvas.isConnected||state.screen!=='match'||state.fullTime)return;
        if(isCpuVsCpu()||taker!==state.player)aiTakeDeadBall('FREE KICK',winSide,taker,true);
        state.running=true;
      },900);
    },2300);
    return true;
  }
  function trackOffside(){
    const b=state.ball,speed=Math.hypot(b.vx,b.vy),prev=state.offsidePrev||0;
    state.offsidePrev=speed;
    if(state.mode==='practice'||state.deadBall||!state.running)return;
    const passer=state.lastPassBy,side=passer&&(passer.own?'home':'away');
    if(passer&&speed-prev>2.5&&state.lastTouch===side&&Math.hypot(passer.x-b.x,passer.y-b.y)<40){
      if(state.offsideExempt){state.offsideExempt=false;state.offside=null;return;}
      const dir=dirOf(side),opp=side==='home'?'away':'home';
      const depth=state[opp].map((q)=>dir*q.x).sort((x,y)=>y-x);
      const line=Math.max(depth[1]??depth[0]??480,dir*b.x);
      const half=dir>0?480:-480;
      const limit=Math.max(line,half);
      const set=new Set(state[side].filter((q)=>q!==passer&&dir*q.x>limit+4));
      state.offside=set.size?{side,set,until:performance.now()+4500}:null;
      return;
    }
    const o=state.offside;
    if(!o)return;
    if(performance.now()>o.until||state.lastTouch!==o.side||state.keeperPossession){state.offside=null;return;}
    const touch=state[o.side].find((q)=>Math.hypot(q.x-b.x,q.y-b.y)<18&&speed<7.5);
    if(!touch)return;
    if(o.set.has(touch))offsideCall(touch,o.side);else state.offside=null;
  }
  function setupScenario(){
    const scenario=getTrainingScenario(state.practiceScenario),user=state.practiceUser;
    state.home=scenario.home.map((i)=>allHome[i]);
    state.away=scenario.away.map((i)=>allAway[i]);
    if(user.keeper){user.homeX=state.attackRight?42:918;user.homeY=240;state.home=state.home.filter((q)=>q===user||!q.keeper);}
    [...state.home,...state.away].forEach((q)=>{q.x=q.homeX;q.y=q.homeY;q.slideUntil=0;q.stunUntil=0;q.yellows=0;q.fouls=0;});
    Object.assign(state,{keeperPossession:null,possessionSide:null,possessionPlayer:null,lastShotBy:null,lastPassBy:null,lastAssistBy:null,deadBall:null,referee:null,scenarioDeadline:0,scenarioClockStarted:false,player:user});
    const dir=state.attackRight?1:-1;
    state.ball={x:480,y:240,vx:0,vy:0};
    if(scenario.kickoff){placePlayer(user,dir>0?418:542,240);}
    else if(scenario.place){
      const spots=scenario.place;
      Object.entries(spots.home||{}).forEach(([i,pos])=>{if(state.home.includes(allHome[i]))placePlayer(allHome[i],...pos);});
      Object.entries(spots.away||{}).forEach(([i,pos])=>{if(state.away.includes(allAway[i]))placePlayer(allAway[i],...pos);});
      const carrier=allAway[spots.carrier];
      state.ball={x:carrier.x-13,y:carrier.y,vx:0,vy:0};
      state.possessionSide='away';state.possessionPlayer=carrier;state.lastTouch='away';
    }else if(scenario.deadBall){
      const d=scenario.deadBall;
      arrangeDeadBall(d.kind,d.side,d.x,d.y,user);
    }else placePlayer(user,dir>0?280:680,240);
    state.facing={x:dir,y:0};
  }
  if(state.mode==='practice')setupScenario();
  function update(t){
    if(state.screen!=='match')return;
    if(state.running){
      const cpuVsCpuMatch=isCpuVsCpu();
      if(state.mode==='practice'){
        const drill=getTrainingScenario(state.practiceScenario),clock=performance.now();
        if(!state.scenarioClockStarted&&!state.deadBall){state.scenarioClockStarted=true;if(drill.resetAfterMs)state.scenarioDeadline=clock+drill.resetAfterMs;}
        if((drill.solo||drill.deadBall)&&state.keeperPossession)state.scenarioDeadline=Math.min(state.scenarioDeadline||Infinity,clock+900);
        if(state.scenarioDeadline&&clock>state.scenarioDeadline){setupScenario();state.last=t;state.gameFrames[1]=requestAnimationFrame(update);return;}
      }
      recordReplayFrame(t);
      requestAgentPlan(t);
      if(cpuVsCpuMatch)requestAgentPlan(t,'home');
      const seconds=Math.min((t-(state.last||t))/1000,.05);
      const dt=seconds*60;
      const matchSeconds=state.mode==='practice'?seconds*15:matchClockAdvance(seconds,state.matchEnd);
      state.time+=matchSeconds;
      [...state.home,...state.away].forEach((player)=>{player.minutesPlayed+=matchSeconds/60;});
      const shown=Math.min(state.matchEnd,Math.floor(state.time));
      const mm=String(Math.floor(shown/60)).padStart(2,'0');
      const ss=String(shown%60).padStart(2,'0');
      const timeEl=document.querySelector('#match-time');
      if(timeEl)timeEl.textContent=`${mm}:${ss}`;
      const period=document.querySelector('.score-time small');
      if(period)period.textContent=state.matchEnd>5400?(state.matchEnd>6300?'ET 2ND HALF':'ET 1ST HALF'):state.halftimeReached?'2ND HALF':'1ST HALF';

      const b=state.ball;
      if(!cpuVsCpuMatch){
        const p=state.player;
        let dx=(state.input.ArrowRight||state.input.d?1:0)-(state.input.ArrowLeft||state.input.a?1:0)+state.joy.x;
        let dy=(state.input.ArrowDown||state.input.s?1:0)-(state.input.ArrowUp||state.input.w?1:0)+state.joy.y;
        const len=Math.max(1,Math.hypot(dx,dy));
        dx/=len;
        dy/=len;
        if(dx||dy)state.facing={x:dx,y:dy};
        updateStamina(p,Boolean(dx||dy)&&state.mode!=='practice',dt);
        const careerPace=(state.mode==='career'?(careerAttribute('PACE',careerAttribute('REFLEXES',80))/80):1)*(state.mode==='practice'?1:staminaFactor(p));
        const slideNow=performance.now();
        if(state.slideRequested){
          state.slideRequested=false;
          if(!p.keeper&&!(p.slideUntil>slideNow)&&!(p.stunUntil>slideNow)&&slideNow>=(p.slideReadyAt||0)){
            const heading=dx||dy?{x:dx,y:dy}:state.facing,headingLength=Math.hypot(heading.x,heading.y)||1;
            Object.assign(p,{slideDir:{x:heading.x/headingLength,y:heading.y/headingLength},slideUntil:slideNow+420,slideReadyAt:slideNow+1400,slideHit:false});
          }
        }
        const sliding=p.slideUntil>slideNow,stunned=p.stunUntil>slideNow;
        if(sliding){
          const slow=Math.max(.35,(p.slideUntil-slideNow)/420);
          p.x=Math.max(32,Math.min(928,p.x+p.slideDir.x*5.2*slow*dt));
          p.y=Math.max(27,Math.min(453,p.y+p.slideDir.y*5.2*slow*dt));
          resolveSlide(p,'home');
        }else if(stunned){
          p.x=p.x;
        }else if(p.keeper&&state.mode!=='practice'){
          p.x=state.attackRight?42:918;
          p.y=Math.max(174,Math.min(306,p.y+dy*3.4*dt*careerPace));
        }else{
          p.x=Math.max(32,Math.min(928,p.x+dx*2.25*dt*careerPace));
          p.y=Math.max(27,Math.min(453,p.y+dy*2.25*dt*careerPace));
        }
        if(!sliding&&!stunned&&Math.hypot(p.x-b.x,p.y-b.y)<19){
          if(Math.hypot(b.vx,b.vy)<2){
            const lead=state.mode==='career'?Math.max(10,Math.min(20,14+(80-careerAttribute('CONTROL',80))*.12)):14;
            b.x=p.x+state.facing.x*lead;
            b.y=p.y+state.facing.y*lead;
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
      const advanceHomeCarrier=(player)=>{
        move(player,Math.max(42,Math.min(918,b.x+homeDirection*100)),b.y+(240-b.y)*.18,settings.speed*.82);
        b.x=player.x+homeDirection*13;
        b.y=player.y;
        b.vx=0;
        b.vy=0;
        state.lastTouch='home';
        if((homeDirection>0?player.x>670:player.x<290)&&performance.now()-state.lastShot>1500){
          const goalX=homeDirection>0?952:8;
          const angle=Math.atan2(240-b.y,goalX-b.x);
          b.vx=Math.cos(angle)*settings.speed*4;
          b.vy=Math.sin(angle)*settings.speed*4;
          recordMatchStat('home',player,'shots');
          state.lastShotBy=player;
          state.lastPassBy=null;
          state.lastShot=performance.now();
        }
      };
      const passHomeCarrier=(passer,receiver,power)=>{
        if(!receiver||receiver===passer)return false;
        const passDistance=Math.hypot(receiver.x-b.x,receiver.y-b.y)||1;
        b.vx=(receiver.x-b.x)/passDistance*power;
        b.vy=(receiver.y-b.y)/passDistance*power;
        recordMatchStat('home',passer,'passes');
        state.lastShotBy=null;
        state.lastPassBy=passer;
        state.lastTouch='home';
        state.lastPass=performance.now();
        return true;
      };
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
      if(state.deadBall){
        const d=state.deadBall;
        if(ballSpeed>=2||Math.hypot(b.x-d.spot.x,b.y-d.spot.y)>45||performance.now()-d.startedAt>15000)state.deadBall=null;
      }
      const deadBallHold=!!state.deadBall;
      const canAiPress=performance.now()>=state.aiPressPausedUntil;
      const careerTacticalPlan=(isPlayerOnlyCareer()||cpuVsCpuMatch)&&homeHasBall&&state.home.length===11&&state.away.length===11?createAgentPlan({
        ball:{x:b.x,y:b.y,vx:b.vx,vy:b.vy},
        home:state.away.map(({x,y,homeX,homeY})=>({x,y,homeX,homeY})),
        away:state.home.map(({x,y,homeX,homeY})=>({x,y,homeX,homeY})),
        attackRight:!state.attackRight,
        score:state.score,
        time:state.time,
        difficulty:state.difficulty,
      }):null;
      const homeTacticalPlan=careerTacticalPlan||state.homeAgentPlan;
      const homePlannedPlayer=Number.isInteger(homeTacticalPlan?.chaserIndex)&&homeTacticalPlan.chaserIndex>0&&homeTacticalPlan.chaserIndex<state.home.length
        ?state.home[homeTacticalPlan.chaserIndex]:null;
      if(cpuVsCpuMatch)state.player=homePlannedPlayer||nearestHome||state.home[9];
      else if(allowsTeamControl()&&homeHasBall&&nearestHome!==state.player&&!state.deadBall)state.player=nearestHome;
      const homeChaser=homeField.filter((q)=>q!==state.player).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      const homeAttacking=homeHasBall||state.keeperPossession?.team==='home'||(state.lastTouch==='home'&&ballSpeed>=2.5)||['attack','shoot','pass'].includes(homeTacticalPlan?.action);
      const tacticalPlan=state.agentPlan;
      const plannedPlayer=tacticalPlan?state.away[tacticalPlan.chaserIndex]:null;
      const awayAttacking=awayHasBall||state.keeperPossession?.team==='away'||(state.lastTouch==='away'&&ballSpeed>=2.5)||['attack','shoot','pass'].includes(tacticalPlan?.action);

      state.home.forEach((q)=>{
        if(q.stunUntil>performance.now()||(deadBallHold&&!q.keeper))return;
        if((q!==state.player||cpuVsCpuMatch)&&aiSlideStep(q,'home',dt))return;
        if(q===state.player){
          if(!cpuVsCpuMatch)return;
          if(moveForKeeperPossession(q,'home',homeDirection))return;
          const distance=Math.hypot(q.x-b.x,q.y-b.y);
          const playerHasBall=!state.keeperPossession&&distance<27&&ballSpeed<3;
          if(homeTacticalPlan&&q===homePlannedPlayer){
            if(homeTacticalPlan.action==='pass'&&playerHasBall&&(careerTacticalPlan!==null||state.homeAgentActionId!==state.homeAgentRequestedAt)){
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
            }else if(homeTacticalPlan.action==='shoot'&&playerHasBall&&(careerTacticalPlan!==null||state.homeAgentActionId!==state.homeAgentRequestedAt)&&homeTacticalPlan.aim){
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
                  if(tryAiFoul(q,'home'))return;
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
            advanceHomeCarrier(q);
          }else if(canAiPress){
            move(q,b.x,b.y,settings.speed*settings.press);
            if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
              if(tryAiFoul(q,'home'))return;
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
          const predictedY=keeperGuessY(q,b)??b.y+b.vy*2.5;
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
        if(isPlayerOnlyCareer()&&homeHasBall&&q===nearestHome){
          const passRequestActive=state.careerPassRequestedAt&&performance.now()-state.careerPassRequestedAt<5000;
          if(passRequestActive){
            const passDistance=Math.hypot(state.player.x-b.x,state.player.y-b.y)||1;
            const passPower=Math.max(4,Math.min(9,passDistance*.025));
            passHomeCarrier(q,state.player,passPower);
            state.careerPassRequestedAt=0;
            state.homeAgentActionId=state.homeAgentRequestedAt;
            toast('TEAMMATE PASSES TO YOU');
          }else if(homeTacticalPlan&&q===homePlannedPlayer){
            let planApplied=false;
            const planActionReady=careerTacticalPlan!==null||state.homeAgentActionId!==state.homeAgentRequestedAt;
            if(homeTacticalPlan.action==='pass'&&planActionReady){
              const receiver=state.home[homeTacticalPlan.receiverIndex];
              planApplied=passHomeCarrier(q,receiver,homeTacticalPlan.power);
              if(planApplied&&!careerTacticalPlan)state.homeAgentActionId=state.homeAgentRequestedAt;
            }else if(homeTacticalPlan.action==='shoot'&&planActionReady&&homeTacticalPlan.aim){
              const angle=Math.atan2(homeTacticalPlan.aim.y-b.y,homeTacticalPlan.aim.x-b.x);
              b.vx=Math.cos(angle)*homeTacticalPlan.power;
              b.vy=Math.sin(angle)*homeTacticalPlan.power;
              recordMatchStat('home',q,'shots');
              state.lastShotBy=q;
              state.lastPassBy=null;
              state.lastTouch='home';
              state.lastShot=performance.now();
              if(!careerTacticalPlan)state.homeAgentActionId=state.homeAgentRequestedAt;
              planApplied=true;
            }else if(homeTacticalPlan.action==='attack'&&homeTacticalPlan.target){
              move(q,homeTacticalPlan.target.x,homeTacticalPlan.target.y,settings.speed*.9);
              b.x=q.x+homeDirection*13;
              b.y=q.y;
              b.vx=0;
              b.vy=0;
              state.lastTouch='home';
              planApplied=true;
            }
            if(!planApplied)advanceHomeCarrier(q);
          }else{
            state.careerPassRequestedAt=0;
            advanceHomeCarrier(q);
          }
          return;
        }
        if(q===homeChaser&&!homeAttacking&&canAiPress){
          move(q,b.x,b.y,settings.speed*settings.press*1.08);
          if(Math.hypot(q.x-b.x,q.y-b.y)<14&&ballSpeed<3){
            if(tryAiFoul(q,'home'))return;
            b.x=q.x+homeDirection*12;b.y=q.y;b.vx=0;b.vy=0;state.lastTouch='home';
          }
          return;
        }
        const target=offBallTarget(q,homeDirection,homeAttacking,b);
        move(q,target.x,target.y,settings.speed*(homeAttacking?.82:.74));
        if(distance<18&&homeAttacking&&ballSpeed<2.5)state.lastTouch='home';
      });

      state.away.forEach((q)=>{
        if(q.stunUntil>performance.now()||(deadBallHold&&!q.keeper))return;
        if(aiSlideStep(q,'away',dt))return;
        if(q.keeper){
          const goalX=awayDirection>0?42:918;
          const threat=awayDirection>0?b.x<270:b.x>690;
          const predictedY=keeperGuessY(q,b)??b.y+b.vy*2.5;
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
                if(tryAiFoul(q,'away'))return;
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
              if(tryAiFoul(q,'away'))return;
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
      {
        const keepers=['home','away'].map((team)=>({player:state[team].find((q)=>q.keeper),team})).filter((entry)=>entry.player);
        for(const {player:keeper,team} of keepers){
          const isLeftGoal=(team==='home')===state.attackRight;
          const nearGoal=isLeftGoal?b.x<=68&&b.vx<0:b.x>=892&&b.vx>0;
          const userKeeper=keeper===state.player&&state.mode==='career';
          const reach=userKeeper?settings.keeperReach*(1+(careerAttribute('POSITIONING',80)-80)/200+(Math.abs(b.x-(isLeftGoal?0:960))<220?(careerAttribute('1 v 1',80)-80)/300:0)):settings.keeperReach;
          if(!nearGoal||Math.abs(b.y-keeper.y)>=reach)continue;
          recordMatchStat(team,keeper,'saves');
          state.aiPressPausedUntil=performance.now()+1200;
          if(keeper!==state.player){
            const direction=team==='home'?homeDirection:awayDirection;
            state.keeperPossession={team,keeper,startedAt:performance.now()};
            state.possessionSide=team;
            state.possessionPlayer=keeper;
            b.x=Math.max(18,Math.min(942,keeper.x+direction*12));b.y=keeper.y;b.vx=0;b.vy=0;
          }else{
            const parry=userKeeper?Math.max(.55,1.5-careerAttribute('HANDLING',80)/100):1;
            b.vx=(isLeftGoal?1:-1)*Math.max(3.2,Math.abs(b.vx)*.55)*parry;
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
      trackOffside();
      if(b.y>GOAL_TOP&&b.y<GOAL_BOTTOM){if(state.attackRight&&b.x>943)resetAfterGoal(0);else if(state.attackRight&&b.x<17)resetAfterGoal(1);else if(!state.attackRight&&b.x<17)resetAfterGoal(0);else if(!state.attackRight&&b.x>943)resetAfterGoal(1);}
      if(state.mode==='practice'&&state.running&&getTrainingScenario(state.practiceScenario).solo&&(b.y<16||b.y>464||b.x<16||b.x>944)){setupScenario();toast('BALL RESET · KEEP GOING');}
      else if(state.mode==='practice'&&state.running&&getTrainingScenario(state.practiceScenario).deadBall&&!state.deadBall&&(b.x<16||b.x>944||b.y<16||b.y>464)){setupScenario();toast(b.x<16||b.x>944?'SAVED / OUT · DRILL RESET':'OUT OF PLAY · DRILL RESET');}
      else if(state.running&&(b.y<16||b.y>464)){const y=b.y<16?26:454;restartSetPiece('THROW-IN',Math.max(30,Math.min(930,b.x)),y,state.lastTouch==='home'?'away':'home');}
      else if(state.running&&(b.x<16||b.x>944)){const left=b.x<16;const attackTeam=(left?!state.attackRight:state.attackRight)?'home':'away';const lastTouch=state.lastTouch;const kind=lastTouch===attackTeam?'GOAL KICK':'CORNER';const receiver=kind==='CORNER'?attackTeam:(attackTeam==='home'?'away':'home');const x=kind==='CORNER'?(left?28:932):(left?52:908);const y=kind==='CORNER'?(b.y<240?28:452):240;restartSetPiece(kind,x,y,receiver);}
      if(state.time>=2700&&!state.halftimeReached&&!state.mode.includes('practice')){
        state.halftimeReached=true;
        periodBreak('HALF TIME.','Switching ends. Second half kickoff.','START SECOND HALF',true,'Half time');
        window.setTimeout(()=>{
          if(state.screen!=='match'||!state.sound)return;
          if(state.score[0]!==state.score[1])playCommentaryClip('halftimeLead');
        },1100);
      }else if(state.time>=state.matchEnd&&!state.fullTime&&!state.mode.includes('practice')){
        const tied=state.score[0]===state.score[1];
        if(state.matchEnd===5400&&state.knockout&&tied){
          state.matchEnd=EXTRA_TIME_HALF;
          periodBreak('EXTRA TIME.','All square after 90. Two 15-minute halves.','START EXTRA TIME',false,'Full time · extra time begins');
        }else if(state.matchEnd===EXTRA_TIME_HALF){
          state.matchEnd=EXTRA_TIME_END;
          periodBreak('ET HALF TIME.','Switching ends. Extra time second half.','START ET 2ND HALF',true,'Extra time half time');
        }else if(state.matchEnd>=EXTRA_TIME_END&&tied){
          runShootout();
        }else endMatch();
      }
    }state.last=t;state.gameFrames[1]=requestAnimationFrame(update);}
  draw();state.gameFrames[1]=requestAnimationFrame(update);
  document.querySelector('#start-playing').addEventListener('click',()=>{
    if(document.querySelector('#substitution-screen:not([hidden])'))return;
    if(state.fullTime){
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
    if(button.hasAttribute('data-pause-sim')){
      const substitutions=applyQueuedSubstitutions();
      if(substitutions.failed){toast('SUBSTITUTION FAILED · CHECK TEAM MANAGEMENT');renderPauseHub('team');return;}
      const previousHomeScore=state.score[0];
      simulateRemainingMatch(state);
      if(state.mode==='career')state.career.goals+=state.score[0]-previousHomeScore;
      document.querySelector('#score-home').textContent=state.score[0];
      document.querySelector('#score-away').textContent=state.score[1];
      document.querySelector('#match-time').textContent=`${Math.floor(state.time/60)}:00`;
      document.querySelector('.score-time small').textContent='FULL TIME';
      endMatch();
      return;
    }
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
    if(action){window.dispatchEvent(new KeyboardEvent('keydown',touchKeyFor(action.dataset.touchAction)));}
  });
  document.querySelector('#touch-controls').addEventListener('pointerup',(event)=>{
    const move=event.target.closest('[data-move]'),action=event.target.closest('[data-touch-action]');
    if(move)state.input[move.dataset.move]=false;
    if(action){window.dispatchEvent(new KeyboardEvent('keyup',touchKeyFor(action.dataset.touchAction)));}
  });
  document.querySelector('#touch-controls').addEventListener('pointercancel',(event)=>{
    const move=event.target.closest('[data-move]'),action=event.target.closest('[data-touch-action]');
    if(move)state.input[move.dataset.move]=false;
    if(action){window.dispatchEvent(new KeyboardEvent('keyup',touchKeyFor(action.dataset.touchAction)));}
  });
  canvas.setAttribute('tabindex','0');
  if (state.mode !== 'practice') showMatchIntro();
}

app.addEventListener('input',(event)=>{
  const control=event.target;
  if (control.matches('[data-news-league]') && state.screen === 'news') {
    if (![...DOMESTIC_LEAGUES, ...SECOND_DIVISIONS].includes(control.value)) throw new Error(`Unknown news league: ${control.value}`);
    state.newsLeague = control.value;
    newsScreen();
    return;
  }
  if(state.screen!=='career')return;
  if(control.matches('[data-career-name]')){
    const name=control.value.replace(/[<>]/g,'').slice(0,18);
    if(name!==control.value)control.value=name;
    state.career.name=name;
    if(name.trim())saveCareer();
    updateCareerIdentityPreview();
    return;
  }
  if(control.matches('[data-career-nationality]')){
    if(!teams.international.some(team=>team.code===control.value && !team.name.endsWith(' W'))) throw new Error(`Unknown player nationality: ${control.value}`);
    state.career.nationality=control.value;
    saveCareer();
    renderScreen();
    return;
  }
  const appearanceKey=control.dataset.careerAppearance;
  if(!appearanceKey)return;
  if(appearanceKey==='hairStyle'){
    if(!careerHairStyles.includes(control.value))return;
  }else if(appearanceKey==='facialHair'){
    if(!careerFacialHairStyles.includes(control.value))return;
  }else if(!['skinTone','hairColor'].includes(appearanceKey)||!/^#[\da-f]{6}$/i.test(control.value)){
    return;
  }
  state.career.appearance[appearanceKey]=control.value;
  saveCareer();
  updateCareerIdentityPreview();
});
app.addEventListener('change',(event)=>{
  const control=event.target;
  if (control.matches('[data-kit-mode][data-kit-side]')) {
    const mode = control.dataset.kitMode, side = control.dataset.kitSide;
    if (!['exhibition', 'career'].includes(mode) || !['home', 'away'].includes(side)) throw new Error('Invalid kit selection');
    const home = mode === 'career' ? (state.career.international ? careerNationalTeam() : careerClub()) : state.homeTeam;
    const away = mode === 'career' ? opponentTeamFor() : state.awayTeam;
    const choices = kitChoices(mode, home, away);
    if (control.value !== 'auto' && !availableKits(side === 'home' ? home : away).some((kit) => kit.id === control.value)) throw new Error(`Unknown kit: ${control.value}`);
    choices[side] = control.value;
    if (mode === 'exhibition') updateTeamDisplay();
    else {
      view.querySelector('.kit-selector').outerHTML = kitSelector(mode, home, away);
      updateCareerIdentityPreview();
    }
    view.querySelector(`[data-kit-mode="${mode}"][data-kit-side="${side}"]`).focus();
    return;
  }
  if (control.matches('[data-stadium]')) {
    if (!Object.hasOwn(stadiumConditions, control.value)) throw new Error(`Unknown stadium condition: ${control.value}`);
    state.stadium = control.value;
    saveSettings();
    updateStadiumDisplay();
    return;
  }
  if (state.screen === 'practice') {
    if (control.matches('[data-lineup-category]')) {
      if (!['international','women','clubs','restOfWorld'].includes(control.value)) throw new Error(`Unknown lineup category: ${control.value}`);
      state.practiceCategory=control.value;
      state.practiceTeam=teams[control.value][0].code;
      state.practicePlayer=0;
      practiceScreen();
    } else if (control.matches('[data-lineup-team]')) {
      if (!teams[state.practiceCategory].some((team)=>team.code===control.value)) throw new Error(`Unknown lineup team: ${control.value}`);
      state.practiceTeam=control.value;
      practiceScreen();
    } else if (control.matches('[data-exhibition-lineup-slot]')) {
      const slot=Number(control.dataset.exhibitionLineupSlot),team=teams[state.practiceCategory].find((item)=>item.code===state.practiceTeam);
      const fullSquad=[...playerRosters[team.code],...playerBenches[team.code]],current=exhibitionSquad(team).starterIndices,index=Number(control.value);
      if(!Number.isInteger(slot)||slot<0||slot>=11||!Number.isInteger(index)||!fullSquad[index]||fullSquad[index].position!==playerRosters[team.code][slot].position||current.some((value,other)=>other!==slot&&value===index))throw new Error('Invalid exhibition lineup selection');
      current[slot]=index;
      state.exhibitionLineups[team.code]=current;
      saveExhibitionLineups();
      practiceScreen();
    } else if (control.matches('[data-practice-category]')) {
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
  if(control.matches('[data-records-season]')){
    state.recordsSeason=Number(control.value);
    const records=view.querySelector('.career-records');
    records.outerHTML=renderCareerRecords(state.career, state.recordsSeason, awardRivals(), seasonClubs(state.recordsSeason || state.career.season), careerWorldCupRecordContext());
    view.querySelector('.career-records').open=true;
    view.querySelector('[data-records-season]').focus();
  }else if(control.matches('[data-career-club]')){
    if(!availableCareerClubs().some((team)=>team.name===control.value))throw new Error(`Unknown career club: ${control.value}`);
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
    if(control.value===''||!Number.isInteger(number)||number<1||number>99||takenCareerShirtNumbers(careerNumberSquad()).has(number)){
      control.value=String(state.career.number);
      toast('SHIRT NUMBER UNAVAILABLE');
      return;
    }
    control.removeAttribute('aria-invalid');
    view.querySelector('#career-number-note').textContent='Numbers already assigned to this club are unavailable.';
    state.career.number=number;
    saveCareer();
    updateCareerIdentityPreview();
  }
});
app.addEventListener('click',(e)=>{
  const practiceTab=e.target.closest('[data-practice-tab]');
  if(practiceTab&&state.screen==='practice'){
    if(!['drills','lineups'].includes(practiceTab.dataset.practiceTab))throw new Error('Unknown training tab');
    state.practiceTab=practiceTab.dataset.practiceTab;
    practiceScreen();
    return;
  }
  const resetLineup=e.target.closest('[data-lineup-reset]');
  if(resetLineup&&state.screen==='practice'){
    delete state.exhibitionLineups[state.practiceTeam];
    saveExhibitionLineups();
    practiceScreen();
    return;
  }
  const fixtureChoice=e.target.closest('[data-career-fixture]');
  if(fixtureChoice && state.screen==='career'){
    const fixture=fixtureChoice.dataset.careerFixture;
    if(!['club','international'].includes(fixture) || !state.career.internationalCalled || !FULL_SEASON_BREAKS.includes(state.career.matchday)) throw new Error('Invalid career fixture selection');
    if(fixture==='international'&&worldCupFixtureUnavailable())return;
    state.career.international=fixture==='international';
    saveCareer();renderScreen();return;
  }
  const careerControlChoice=e.target.closest('[data-career-control]');
  if(careerControlChoice){
    const controlMode=careerControlChoice.dataset.careerControl;
    if(!['player','team'].includes(controlMode))throw new Error(`Unknown career control mode: ${controlMode}`);
    state.careerControlMode=controlMode;
    document.querySelectorAll('[data-career-control]').forEach((button)=>{
      const selected=button===careerControlChoice;
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    return;
  }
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
  const newCareer=e.target.closest('[data-career-new]'),loadSave=e.target.closest('[data-career-load]'),deleteSave=e.target.closest('[data-career-delete]');
  if(newCareer||loadSave||deleteSave){
    if(deleteSave){
      const id=deleteSave.dataset.careerDelete;
      if(id!==activeCareerId()){localStorage.setItem('ppc-career-slots',JSON.stringify(readCareerSlots().filter((slot)=>slot.id!==id)));toast('SAVE DELETED');renderScreen();}
      return;
    }
    saveCareer();
    if(newCareer){
      if(readCareerSlots().length>=MAX_CAREER_SLOTS){toast(`SAVE SLOTS FULL (${MAX_CAREER_SLOTS}) · DELETE ONE FIRST`);return;}
      localStorage.setItem('ppc-career-active',`career-${Date.now().toString(36)}`);
      state.career=loadCareer('{}');
      toast('NEW CAREER STARTED');
    }else{
      const slot=readCareerSlots().find((entry)=>entry.id===loadSave.dataset.careerLoad);
      if(!slot)return;
      localStorage.setItem('ppc-career-active',slot.id);
      state.career=loadCareer(JSON.stringify(slot.career));
      toast('CAREER LOADED');
    }
    normalizeCareerState();saveCareer();renderScreen();
    return;
  }
  const upgradeChoice=e.target.closest('[data-career-upgrade]');
  if(upgradeChoice){
    const name=upgradeChoice.dataset.careerUpgrade,index=careerBuilds[state.career.role].stats.indexOf(name);
    const next=index<0?null:upgradeAttribute({level:state.career.level,upgrades:state.career.upgrades,base:selectedCareerProfile().values[index],name});
    if(next){state.career.upgrades=next;saveCareer();toast(`${name} +2`);renderScreen();}
    return;
  }
  const roleChoice=e.target.closest('[data-career-role]'),positionChoice=e.target.closest('[data-career-position]'),styleChoice=e.target.closest('[data-career-style]');
  if(roleChoice){state.career.role=roleChoice.dataset.careerRole;state.career.position=careerBuilds[state.career.role].positions[0];state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();return;}
  if(positionChoice){const role=Object.entries(careerBuilds).find(([,build])=>build.positions.includes(positionChoice.dataset.careerPosition));if(role){state.career.role=role[0];state.career.position=positionChoice.dataset.careerPosition;state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();}return;}
  if(styleChoice){state.career.style=styleChoice.dataset.careerStyle;saveCareer();renderScreen();return;}
  const scenarioChoice=e.target.closest('[data-practice-scenario]');
  if(scenarioChoice&&state.screen==='practice'){state.practiceScenario=getTrainingScenario(scenarioChoice.dataset.practiceScenario).id;practiceScreen();return;}
  const awardButton=e.target.closest('[data-award-ceremony]');
  if(awardButton&&state.screen==='career'){showPendingAwards(()=>{careerScreen();const records=view.querySelector('.career-records');records.open=true;});return;}
  const nav=e.target.closest('[data-nav]'),action=e.target.closest('[data-action]'),diff=e.target.closest('[data-difficulty]');if(nav){state.screen=nav.dataset.nav;renderScreen();}if(action){const a=action.dataset.action;if(a==='close-settings')settingsDialog.close();if(a==='career'){state.screen='career';renderScreen();}if(a==='practice'){state.screen='practice';renderScreen();}if(a==='quick'){startGame('exhibition');}if(a==='kickoff'){startGame('exhibition',state.exhibitionMode);}if(a==='career-match'){beginCareerMatch();}if(a==='practice-start'){startGame('practice');}}if(diff){state.difficulty=diff.dataset.difficulty;saveSettings();document.querySelectorAll('[data-difficulty]').forEach(b=>b.classList.toggle('selected',b===diff));}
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
const touchKeyFor=(action)=>action==='shot'?{key:' ',code:'Space'}:action==='slide'?{key:'c',code:'KeyC'}:{key:'x',code:'KeyX'};
const actionForKey=(e)=>e.code==='Space'||e.key===' '||e.key==='Spacebar'?'shot':e.key.toLowerCase()==='x'?'pass':null;
window.addEventListener('keydown',(e)=>{
  if(document.querySelector('#match-intro[open]'))return;
  if(e.key==='Escape'&&state.screen==='match'&&!state.fullTime){e.preventDefault();toggleGamePause();return;}
  if(state.screen==='match'&&isCpuVsCpu()){
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    return;
  }
  if(e.key==='Tab'&&state.screen==='match'&&allowsTeamControl()&&state.running){e.preventDefault();const roster=state.home.filter((player)=>!player.keeper);state.player=roster[(roster.indexOf(state.player)+1)%roster.length];return;}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  state.input[e.key]=true;
  if(e.key.toLowerCase()==='c'&&state.screen==='match'&&state.running&&!e.repeat)state.slideRequested=true;
  if(e.key.toLowerCase()==='r'&&state.screen==='match'&&state.mode==='practice'&&state.running&&!e.repeat)state.scenarioDeadline=1;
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
    if(action==='pass'&&isPlayerOnlyCareer()&&state.possessionSide==='home'&&state.possessionPlayer!==p){
      state.careerPassRequestedAt=performance.now();
      toast('CALLING FOR A PASS');
    }else if(distance<82){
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
        launchBall((5.2+charge*9.3)*shotFactor*(.9+.1*((p.stamina??100)/100)),state.aim.x,state.aim.y,careerAimSpread('FINISHING'));
        toast(charge>.72?'POWER SHOT!':'SHOT!');
      }else{
        recordMatchStat('home',p,'passes');
        state.lastShotBy=null;
        state.lastPassBy=p;
        launchBall((3+charge*5)*passFactor,state.aim.x,state.aim.y,careerAimSpread('PASSING','VISION'));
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
