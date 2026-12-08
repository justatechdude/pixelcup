import './style.css';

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
  ],
  clubs: [
    { name: 'Harbor City', code: 'HBC', color: '#36bd88', accent: '#15231c', flag: '⚓', stars: 3 },
    { name: 'Neon Rovers', code: 'NVR', color: '#d856c9', accent: '#f2f0e5', flag: '✦', stars: 4 },
    { name: 'Metro FC', code: 'MFC', color: '#458bea', accent: '#f2f0e5', flag: 'M', stars: 4 },
    { name: 'Cinder Town', code: 'CDT', color: '#e07740', accent: '#f0d94e', flag: '♨', stars: 3 },
    { name: 'Golden State', code: 'GLD', color: '#e0bd45', accent: '#344a82', flag: '☼', stars: 5 },
    { name: 'Northstar', code: 'NTH', color: '#f0eee3', accent: '#47abc8', flag: '✧', stars: 4 },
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
  [0.5,0.94],[0.2,0.78],[0.4,0.8],[0.6,0.8],[0.8,0.78],[0.12,0.56],[0.34,0.58],[0.5,0.62],[0.66,0.58],[0.88,0.56],[0.5,0.34],
];
const state = {
  screen: 'home', mode: 'exhibition', category: 'international', homeTeam: teams.international[0], awayTeam: teams.international[1],
  difficulty: 'pro', player: { x: 215, y: 270, vx: 0, vy: 0 }, ball: { x: 235, y: 273, vx: 0, vy: 0 },
  aim: { x: 810, y: 240 }, charge: 0, chargingAction: null, chargeStarted: 0, facing: { x: 1, y: 0 },
  home: [], away: [], score: [0, 0], time: 0, running: false, last: 0, input: {}, lastPass: 0, attackRight: true, halftimeReached: false, lastTouch: 'away',
  career: JSON.parse(localStorage.getItem('ppc-career') || '{"name":"Rookie","club":"Harbor City","level":1,"xp":20,"goals":0,"role":"attacker","position":"ST","style":"st-0","season":1,"matchday":1,"appearances":0,"international":false,"internationalCaps":0,"storyBeat":0,"careerStats":{"keyPasses":0,"clearances":0,"saves":0}}'),
  toast: '', toastTimer: 0, lastShot: 0, practiceHits: 0, practiceGoals: 0, gameFrames: [null, null],
};

state.career.role = careerBuilds[state.career.role] ? state.career.role : 'attacker';
if (!state.career.position) state.career.position = 'ST';
if (!careerBuilds[state.career.role].positions.includes(state.career.position)) state.career.position = careerBuilds[state.career.role].positions[0];
if (!profilesForCareerPosition(state.career.position).some((profile) => profile.id === state.career.style)) state.career.style = profilesForCareerPosition(state.career.position)[0].id;
state.career.season ||= 1; state.career.matchday ||= 1; state.career.appearances ||= 0; state.career.internationalCaps ||= 0; state.career.storyBeat ||= 0;
state.career.careerStats = {keyPasses:0,clearances:0,saves:0,...(state.career.careerStats||{})};
function callupCriterion(){const criteria={attacker:{label:'GOALS',value:state.career.goals,required:2},midfielder:{label:'KEY PASSES',value:state.career.careerStats.keyPasses,required:8},defender:{label:'CLEARANCES',value:state.career.careerStats.clearances,required:5},goalkeeper:{label:'SAVES',value:state.career.careerStats.saves,required:4}};return criteria[state.career.role];}
function selectedCareerProfile() { const profiles=profilesForCareerPosition(state.career.position);return profiles.find((profile) => profile.id === state.career.style) || profiles[0]; }
function saveCareer() { localStorage.setItem('ppc-career', JSON.stringify(state.career)); }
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
      <header class="topbar"><div class="breadcrumb"><span>PIXEL PITCH CLUB</span><b>/</b><strong id="crumb">HOME</strong></div><div class="profile"><span class="profile-xp">LV ${state.career.level} <i>✦</i></span><div class="avatar">${state.career.name.slice(0,1)}</div><span class="profile-name">${state.career.name}<small>${state.career.position} · ${selectedCareerProfile().name.toUpperCase()}</small></span><button class="more-btn" aria-label="Profile menu">•••</button></div></header>
      <section id="view"></section>
      <footer><span>PIXEL PITCH CLUB</span><span>BUILT FOR THE LOVE OF THE GAME <b>♥</b></span><span>VER. 1.0.26</span></footer>
    </main>
  </div>
  <div id="toast" class="toast"></div>
`;

const view = document.querySelector('#view');
const crumb = document.querySelector('#crumb');
const toastEl = document.querySelector('#toast');

function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300); }
function launchBall(power, aimX, aimY) { const ball=state.ball;const angle=Math.atan2(aimY-ball.y,aimX-ball.x);ball.vx=Math.cos(angle)*power;ball.vy=Math.sin(angle)*power;state.lastShot=performance.now();state.lastTouch='home'; }
function teamCard(team, side) { return `<div class="team-badge ${side}" style="--kit:${team.color};--trim:${team.accent}"><span class="badge-symbol">${team.flag}</span><span class="badge-name">${team.code}</span></div>`; }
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
            <div class="setup-row team-setup"><label>TEAM CATEGORY<select id="category"><option value="international">MEN'S INTERNATIONAL</option><option value="women">WOMEN'S INTERNATIONAL</option><option value="clubs">PIXEL LEAGUE CLUBS</option></select></label><label>HOME TEAM<select id="home-team"></select></label><label>AWAY TEAM<select id="away-team"></select></label></div>
            <div class="difficulty-row"><span>AI DIFFICULTY</span><div class="difficulty-switch">${['rookie','pro','legend'].map((d)=>`<button data-difficulty="${d}" class="${d===state.difficulty?'selected':''}">${d==='rookie'?'ROOKIE':d==='pro'?'PRO':'LEGEND'}</button>`).join('')}</div></div>
            <button class="pixel-button kickoff-button" data-action="kickoff">KICK OFF <span>→</span></button>
          </article><div class="mode-strip"><button data-action="practice"><span>◉</span><b>FREE PRACTICE</b><small>NO PRESSURE</small><i>↗</i></button><button data-action="career"><span>♟</span><b>MY CAREER</b><small>WRITE YOUR STORY</small><i>↗</i></button></div>
        </section>
      </div>
      <div class="ticker"><span>✳ NEXT UP</span><b>THE PIXEL CUP</b><i>—</i><span>GROUP STAGE</span><i>·</i><span>3 DAYS</span><b class="ticker-right">ALL TEAMS. ALL DREAMS. &nbsp; →</b></div>
    </div>`;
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
  const stage=state.career.season===1?'ACADEMY TRIALS':state.career.season===2?'HARBOR CITY FIRST TEAM':'PIXEL CUP & CONTINENTAL TOUR';
  const story=state.career.international?'The national team has noticed your rise. Keep performing to earn a place in the starting eleven.':state.career.level>=3||state.career.goals>=2?'The coach is impressed. Keep delivering and national team scouts may come calling.':'A local scout invited you to Harbor City’s academy. Earn minutes, build your reputation, and climb toward the first team.';
  const builder=`<section class="player-builder"><div class="builder-heading"><div><span class="eyebrow">BUILD YOUR PLAYER</span><h2>CHOOSE YOUR GAME.</h2></div><span class="builder-save">SAVED TO CAREER <i>●</i></span></div><div class="builder-label">POSITION GROUP</div><div class="builder-tabs">${Object.entries(careerBuilds).map(([id,item])=>`<button class="builder-tab ${id===state.career.role?'selected':''}" data-career-role="${id}">${item.label}</button>`).join('')}</div><div class="builder-label position-label">POSITION</div><div class="position-tabs">${role.positions.map(pos=>`<button class="position-tab ${pos===state.career.position?'selected':''}" data-career-position="${pos}">${pos}</button>`).join('')}</div><div class="builder-label style-label">${state.career.position} PLAYSTYLE PROFILES <small>THREE CAREER BUILDS FOR THIS POSITION</small></div><div class="profile-options">${profiles.map((item,index)=>`<button class="profile-option ${item.id===state.career.style?'selected':''}" data-career-style="${item.id}"><span class="profile-option-top"><small>STYLE 0${index+1}</small><i>${item.id===state.career.style?'SELECTED':'PICK STYLE'}</i></span><b>${item.name}</b><span class="profile-tagline">${item.tagline}</span><span class="profile-highlights">${role.stats.slice(0,3).map((stat,i)=>`<i>${stat.slice(0,3)} ${item.values[i]}</i>`).join('')}</span></button>`).join('')}</div></section>`;
  const reputation=Math.min(100,state.career.level*12+state.career.goals*8);
  view.innerHTML=`<div class="sub-screen career-screen"><div class="sub-heading"><div><div class="eyebrow">YOUR STORY, YOUR WAY</div><h1>ONE KICK AT A TIME.</h1><p>Season ${state.career.season} · Matchday ${state.career.matchday} · ${stage}</p></div><span class="sub-stamp">SZN<br><b>${String(state.career.season).padStart(2,'0')}</b></span></div>${builder}<div class="career-overview"><article class="player-card"><span class="card-tag">PLAYER PROFILE <b>ACTIVE</b></span><div class="big-avatar">${state.career.name.slice(0,1)}</div><h2>${state.career.name.toUpperCase()}</h2><span class="player-position">${state.career.position} <i>·</i> ${profile.name.toUpperCase()}</span><span class="player-club">${state.career.international?'🇺🇸 NATIONAL TEAM · ':''}${state.career.club.toUpperCase()}</span><div class="career-attributes">${role.stats.map((label,i)=>`<div class="career-attribute"><span>${label}</span><div class="attribute-meter"><i style="width:${profile.values[i]}%"></i></div><b>${profile.values[i]}</b></div>`).join('')}</div><div class="level-line"><span>LEVEL ${state.career.level}</span><span>${state.career.xp} / 100 XP</span></div><div class="xp-track"><i style="width:${state.career.xp}%"></i></div><p class="career-record">${state.career.appearances} APPS · ${state.career.goals} GOALS · ${state.career.internationalCaps} CAPS</p></article><div class="career-right"><article class="objective-card"><div class="objective-label"><span>✳ &nbsp; THE STORY SO FAR</span><span>${stage}</span></div><h2>${state.career.international?'A CALL FROM THE NATIONAL TEAM.':'A CITY, A CLUB, A DREAM.'}</h2><p>${story}</p><div class="objective-progress"><span>CALL-UP TARGET · ${criterion.label}</span><b>${Math.min(criterion.value,criterion.required)} <i>/ ${criterion.required}</i></b></div><div class="progress-track"><i style="width:${Math.min(100,criterion.value/criterion.required*100)}%"></i></div><div class="objective-progress"><span>LEVEL 3 · THREE APPEARANCES</span><b>LV ${state.career.level} <i>· ${state.career.appearances}/3 APP</i></b></div></article><article class="journey-card"><span class="card-tag">SEASON ${state.career.season} · ${state.career.club.toUpperCase()}</span><div class="journey-stages"><div class="stage ${state.career.season===1?'active':''}"><b>01</b><span>ACADEMY</span><i>${state.career.season>1?'COMPLETE':'8 MATCHDAYS'}</i></div><div class="stage ${state.career.season===2?'active':''}"><b>02</b><span>FIRST TEAM</span><i>SEASON 2</i></div><div class="stage ${state.career.season>=3?'active':''}"><b>03</b><span>PIXEL CUP</span><i>SEASON 3</i></div><div class="stage ${state.career.international?'active':''}"><b>★</b><span>INTERNATIONAL</span><i>${state.career.international?'CALLED UP':`LV 3 + 3 APPS + ${criterion.required} ${criterion.label}`}</i></div></div></article><button class="pixel-button career-match-button" data-action="career-match">${state.career.international?'PLAY INTERNATIONAL MATCH':'PLAY CLUB MATCH'} <span>→</span></button></div></div></div>`;
}
function practiceScreen() {
  crumb.textContent = 'TRAINING GROUND';
  view.innerHTML = `<div class="sub-screen practice-intro"><div class="sub-heading"><div><div class="eyebrow">NO CROWD. NO PRESSURE.</div><h1>JUST YOU & THE BALL.</h1><p>Find your rhythm in the training ground. Move, pass, and take your shot.</p></div><span class="sub-stamp boot-stamp">✳<br><b>DRILL 01</b></span></div><div class="practice-card"><div class="practice-art"><div class="practice-ball">⚽</div><div class="practice-cone cone-one"></div><div class="practice-cone cone-two"></div><div class="practice-cone cone-three"></div><div class="practice-sun">☼</div></div><div class="practice-info"><span class="card-tag">FREE PLAY <b>READY</b></span><h2>FIRST TOUCH<br><em>FUNDAMENTALS.</em></h2><p>Get comfortable on the ball. There is no clock and no wrong way to play.</p><ul><li><b>01</b> Move through the cones</li><li><b>02</b> Work on your passing</li><li><b>03</b> Put a shot on target</li></ul><button class="pixel-button" data-action="practice-start">ENTER TRAINING <span>→</span></button></div></div></div>`;
}
function matchScreen() {
  crumb.textContent = state.mode === 'practice' ? 'TRAINING GROUND' : state.mode === 'career' ? 'MY CAREER / MATCHDAY 04' : 'FRIENDLY / PIXEL PARK';
  const practice = state.mode === 'practice';
  const scoreboard = practice
    ? `<div class="training-banner"><span>TRAINING GROUND</span><b>FREE PRACTICE</b><div><strong id="practice-goals">${state.practiceGoals}</strong> GOALS <i>·</i> <strong id="practice-touches">${state.practiceHits}</strong> TOUCHES</div></div>`
    : `<div class="scoreboard"><div class="score-team left"><span class="score-dot" style="--kit:${state.homeTeam.color}"></span><span>${state.homeTeam.code}</span></div><div class="score-numbers"><b id="score-home">${state.score[0]}</b><i>:</i><b id="score-away">${state.score[1]}</b></div><div class="score-time"><span id="match-time">00:00</span><small>1ST HALF</small></div><div class="score-team right"><span>${state.awayTeam.code}</span><span class="score-dot" style="--kit:${state.awayTeam.color}"></span></div></div>`;
  view.innerHTML = `<div class="game-screen"><div class="game-heading"><div><div class="eyebrow"><span class="live-pixel"></span> ${practice?'TRAINING GROUND · FREE PLAY':state.mode==='career'?'MY CAREER · ACADEMY CUP':'FRIENDLY · PIXEL PARK'}</div><h1>${practice?'KEEP THE BALL MOVING.':'MATCHDAY.'}</h1></div><button class="exit-match" data-action="exit">✕ &nbsp; EXIT MATCH</button></div>${scoreboard}<div class="canvas-wrap"><canvas id="pitch" width="960" height="480" aria-label="Pixel art soccer field"></canvas><div class="game-overlay" id="game-overlay"><div class="overlay-card"><span class="overlay-whistle">✳</span><small>${practice?'TRAINING GROUND':'PIXEL PARK · DAYTIME'}</small><h2>${practice?'YOUR SESSION.':'READY, PLAYER?'}</h2><p>${practice?'Work on your touch. Take all the time you need.':'A big little match is waiting for you.'}</p><button class="pixel-button" id="start-playing">${practice?'START TRAINING':'START MATCH'} <span>→</span></button></div></div><div class="goal-flash" id="goal-flash">GOAL!!</div></div><div class="controls-bar"><div class="control-hint"><span class="keycap">W</span><span class="keycap horizontal">A</span><span class="keycap">S</span><span class="keycap horizontal">D</span><small>MOVE</small></div><div class="control-hint"><span class="keycap wide">SPACE</span><small>HOLD · AIM · SHOOT</small></div><div class="control-hint"><span class="keycap">X</span><small>HOLD · AIM · PASS</small></div><div class="control-hint"><span class="keycap">TAB</span><small>SWITCH</small></div><span class="controls-note">${practice?'PRACTICE THE TOUCH · AIM WITH THE MOUSE':'AIM WITH YOUR MOUSE · LONGER HOLD = MORE POWER'}</span><button class="pause-button" id="pause-game">Ⅱ</button></div></div>`;
  setupGame();
}
function renderScreen() {
  document.querySelectorAll('.rail-button').forEach(el=>el.classList.toggle('active', el.dataset.nav===state.screen || (state.screen==='match'&&['career','practice'].includes(state.mode)&&el.dataset.nav===state.mode)));
  if (state.screen==='home') homeScreen(); else if (state.screen==='career') careerScreen(); else if (state.screen==='practice') practiceScreen(); else matchScreen();
}
function startGame(mode) { state.mode=mode; if(mode==='career'){if(state.career.international){state.homeTeam=teams.international[0];state.awayTeam=teams.international[(state.career.season+state.career.matchday)%teams.international.length];}else{state.homeTeam=teams.clubs[0];state.awayTeam=teams.clubs[(state.career.matchday%(teams.clubs.length-1))+1];}} state.screen='match'; state.running=false; state.score=[0,0]; state.time=0; state.practiceHits=0; state.practiceGoals=0; state.attackRight=true; state.halftimeReached=false; state.lastTouch='away'; state.career.resultPending=false; renderScreen(); }
function setupGame() {
  state.gameFrames.forEach((id) => { if (id !== null) cancelAnimationFrame(id); });
  const canvas=document.querySelector('#pitch'); const ctx=canvas.getContext('2d'); ctx.imageSmoothingEnabled=false;
  const makePlayers=(team, own)=>formations.map((p,i)=>({x:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),y:i===0?240:40+p[1]*400,homeX:i===0?(own?42:918):(own?84+p[0]*330:876-p[0]*330),homeY:i===0?240:40+p[1]*400,team,index:i,color:team.color,accent:team.accent, number:i===0?'1':String(i+1), keeper:i===0}));
  state.home=makePlayers(state.homeTeam,true); state.away=makePlayers(state.awayTeam,false);state.player=state.mode==='career'?state.home[careerPlayerIndex()]:state.home[9];if(state.mode!=='career')state.player.x=418;state.ball={x:480,y:240,vx:0,vy:0};state.running=false;
  function drawPlayer(p, selected=false) {
    const x=Math.round(p.x), y=Math.round(p.y), isKeeper=p.keeper;
    if(selected){ctx.fillStyle='rgba(255,228,91,.25)';ctx.fillRect(x-13,y+10,26,5);ctx.fillStyle='#f3d650';ctx.fillRect(x-2,y+17,4,3);}
    ctx.fillStyle='#131916';ctx.fillRect(x-6,y+10,12,4);ctx.fillStyle='#e3c299';ctx.fillRect(x-4,y-9,8,7);
    ctx.fillStyle=p.color;ctx.fillRect(x-7,y-2,14,12);ctx.fillRect(x-9,y+1,3,6);ctx.fillRect(x+6,y+1,3,6);
    ctx.fillStyle=p.accent;ctx.fillRect(x-7,y+5,14,2);ctx.fillRect(x-2,y-2,4,9);
    ctx.fillStyle='#292a29';ctx.fillRect(x-6,y+10,5,6);ctx.fillRect(x+1,y+10,5,6);ctx.fillStyle='#f1eee2';ctx.fillRect(x-7,y+15,6,2);ctx.fillRect(x+1,y+15,7,2);
    if(isKeeper){ctx.fillStyle='#f0ca4b';ctx.fillRect(x-6,y-2,12,3);}
    ctx.fillStyle='#fff7df';ctx.font='bold 6px monospace';ctx.textAlign='center';ctx.fillText(p.number,x,y+5);
    if(isKeeper){ctx.strokeStyle='#f4dc70';ctx.lineWidth=2;ctx.strokeRect(x-10,y-11,20,30);ctx.fillStyle='#f4dc70';ctx.fillRect(x-2,y-16,4,3);}
  }
  function draw() {
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#378351';ctx.fillRect(0,0,w,h);
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#388953':'#3d9057';ctx.fillRect(18+i*92,16,92,h-32);}
    ctx.fillStyle='rgba(18,47,32,.32)';ctx.fillRect(0,0,w,16);ctx.fillRect(0,h-16,w,16);
    ctx.strokeStyle='rgba(222,236,201,.82)';ctx.lineWidth=3;ctx.strokeRect(18,16,w-36,h-32);ctx.beginPath();ctx.moveTo(w/2,16);ctx.lineTo(w/2,h-16);ctx.stroke();ctx.beginPath();ctx.arc(w/2,h/2,59,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#e4edca';ctx.fillRect(w/2-2,h/2-2,4,4);
    ctx.strokeRect(18,h*.27,122,h*.46);ctx.strokeRect(18,h*.39,49,h*.22);ctx.strokeRect(w-140,h*.27,122,h*.46);ctx.strokeRect(w-67,h*.39,49,h*.22);ctx.strokeRect(18,h*.43,9,h*.14);ctx.strokeRect(w-27,h*.43,9,h*.14);
    ctx.fillStyle='rgba(20,47,34,.23)';ctx.fillRect(19,h*.43,9,h*.14);ctx.fillRect(w-28,h*.43,9,h*.14);
    const crowd=['#f4cd4d','#f5efe0','#e77566','#477dce','#e6e6c7'];for(let i=0;i<120;i++){const x=(i*79)%w;ctx.fillStyle=crowd[(i*17)%crowd.length];ctx.fillRect(x,4+(i%3)*4,4,4);ctx.fillRect(x,h-12+(i%2)*4,4,4);}
    if(state.mode==='practice'){
      drawPlayer(state.player,true);
      const cones=[[340,180],[480,302],[620,190]];cones.forEach(([x,y])=>{ctx.fillStyle='#e77948';ctx.fillRect(x-9,y-2,18,4);ctx.fillStyle='#f29a55';ctx.fillRect(x-6,y-13,12,11);ctx.fillRect(x-3,y-18,6,5);ctx.fillStyle='#ffe08a';ctx.fillRect(x-6,y-5,12,2);});
      [218,240,262].forEach(y=>{ctx.strokeStyle='#f4dc70';ctx.lineWidth=2;ctx.beginPath();ctx.arc(932,y,8,0,Math.PI*2);ctx.stroke();});
      ctx.fillStyle='#fff0a0';ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillText('DRIBBLE THROUGH THE CONES · FINISH ON TARGET',34,40);
      const touches=document.querySelector('#practice-touches');if(touches)touches.textContent=state.practiceHits;
    }else{state.home.filter(p=>!p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>!p.keeper).forEach(p=>drawPlayer(p));state.home.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));state.away.filter(p=>p.keeper).forEach(p=>drawPlayer(p,p===state.player));}
    const b=state.ball;ctx.fillStyle='rgba(16,27,20,.28)';ctx.fillRect(Math.round(b.x)-5,Math.round(b.y)+3,11,3);ctx.fillStyle='#fff8dc';ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,8,8);ctx.fillStyle='#232a25';ctx.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,3,3);ctx.fillRect(Math.round(b.x)-4,Math.round(b.y)-4,2,2);ctx.fillRect(Math.round(b.x)+2,Math.round(b.y)+2,2,2);
    if(state.chargingAction)state.charge=Math.min(1,(performance.now()-state.chargeStarted)/1300);
    const aim=state.aim;ctx.save();ctx.strokeStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillStyle=ctx.strokeStyle;ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(state.ball.x,state.ball.y);ctx.lineTo(aim.x,aim.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(aim.x,aim.y,9,0,Math.PI*2);ctx.moveTo(aim.x-15,aim.y);ctx.lineTo(aim.x+15,aim.y);ctx.moveTo(aim.x,aim.y-15);ctx.lineTo(aim.x,aim.y+15);ctx.stroke();if(state.chargingAction){ctx.fillStyle='#19251b';ctx.fillRect(aim.x-22,aim.y-23,44,5);ctx.fillStyle=state.chargingAction==='pass'?'#92e8cf':'#ffe277';ctx.fillRect(aim.x-21,aim.y-22,42*state.charge,3);}ctx.restore();
    state.gameFrames[0]=requestAnimationFrame(draw);
  }
  function resetAtCenter(keepPlayer=false) { state.ball={x:480,y:240,vx:0,vy:0};state.home.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.away.forEach(p=>{p.x=p.homeX;p.y=p.homeY});state.player=keepPlayer?state.home[state.home.indexOf(state.player)]:state.home[state.mode==='career'?careerPlayerIndex():9];if(state.player.keeper){state.player.x=state.attackRight?42:918;state.player.y=240;}else{state.player.x=state.attackRight?418:542;state.player.y=240;}state.facing={x:state.attackRight?1:-1,y:0}; }
  function resetAfterGoal(team) { if(state.mode==='practice'){state.practiceGoals++;const count=document.querySelector('#practice-goals');if(count)count.textContent=state.practiceGoals;state.running=false;toast('NICE FINISH · TARGET HIT!');setTimeout(()=>{if(state.screen==='match'){resetAtCenter();state.running=true;}},700);return;}state.score[team]++;document.querySelector('#score-home').textContent=state.score[0];document.querySelector('#score-away').textContent=state.score[1];const flash=document.querySelector('#goal-flash');flash.classList.add('show');setTimeout(()=>flash.classList.remove('show'),1600);state.running=false;const overlay=document.querySelector('#game-overlay');overlay?.classList.remove('hidden');const title=overlay?.querySelector('h2');if(title)title.textContent='GOAL!';const copy=overlay?.querySelector('p');if(copy)copy.textContent=`${team===0?state.homeTeam.name:state.awayTeam.name} scores. Kickoff from the center.`;const button=document.querySelector('#start-playing');if(button)button.innerHTML='KICK OFF <span>→</span>';setTimeout(()=>{if(state.screen!=='match'||state.time>=5400)return;resetAtCenter();if(state.mode==='career'&&team===0){state.career.goals++;state.career.xp=Math.min(100,state.career.xp+30);if(state.career.xp>=100){state.career.level++;state.career.xp-=100;}localStorage.setItem('ppc-career',JSON.stringify(state.career));}state.running=true;overlay?.classList.add('hidden');if(button)button.innerHTML='RESUME MATCH <span>→</span>';},1250);}
  function restartSetPiece(kind,x,y,receiver){state.running=false;state.ball={x,y,vx:0,vy:0};const roster=receiver==='home'?state.home.filter(q=>!q.keeper):state.away.filter(q=>!q.keeper);const player=roster.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];const dir=receiver==='home'?(state.attackRight?1:-1):(state.attackRight?-1:1);player.x=Math.max(30,Math.min(930,x-dir*14));player.y=Math.max(26,Math.min(454,y+(kind==='THROW-IN'?(y<240?9:-9):0)));if(receiver==='home')state.player=player;else{player.x=x-dir*12;player.y=y;}state.lastTouch=receiver==='home'?'away':'home';toast(`${kind} · ${receiver==='home'?state.homeTeam.name:state.awayTeam.name}`);setTimeout(()=>{if(state.screen==='match'&&state.time<5400)state.running=true;},500);}
  function update(t){if(state.running){const seconds=Math.min((t-(state.last||t))/1000,.05);const dt=seconds*60;state.time+=seconds*15;const shown=Math.min(5400,Math.floor(state.time));const mm=String(Math.floor(shown/60)).padStart(2,'0'),ss=String(shown%60).padStart(2,'0');const timeEl=document.querySelector('#match-time');if(timeEl)timeEl.textContent=`${mm}:${ss}`;const period=document.querySelector('.score-time small');if(period)period.textContent=state.halftimeReached?'2ND HALF':'1ST HALF';
      const p=state.player,b=state.ball;let dx=(state.input.ArrowRight||state.input.d?1:0)-(state.input.ArrowLeft||state.input.a?1:0),dy=(state.input.ArrowDown||state.input.s?1:0)-(state.input.ArrowUp||state.input.w?1:0);const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;if(dx||dy)state.facing={x:dx,y:dy};const careerPace=state.mode==='career'?(careerAttribute('PACE',careerAttribute('REFLEXES',80))/80):1;if(p.keeper){p.x=state.attackRight?42:918;p.y=Math.max(174,Math.min(306,p.y+dy*3.4*dt*careerPace));}else{p.x=Math.max(32,Math.min(928,p.x+dx*2.25*dt*careerPace));p.y=Math.max(27,Math.min(453,p.y+dy*2.25*dt*careerPace));}
      if(Math.hypot(p.x-b.x,p.y-b.y)<19){if(Math.hypot(b.vx,b.vy)<2){b.x=p.x+state.facing.x*14;b.y=p.y+state.facing.y*14;state.lastTouch='home';}else if(state.mode==='practice'&&performance.now()-state.lastPass>700){state.practiceHits++;state.lastPass=performance.now();}}
      const settings={rookie:{speed:1.55,press:.65},pro:{speed:2.0,press:1},legend:{speed:2.55,press:1.35}}[state.difficulty];
      const move=(q,tx,ty,speed)=>{const vx=tx-q.x,vy=ty-q.y,d=Math.hypot(vx,vy)||1,step=Math.min(d,speed*dt);q.x+=vx/d*step;q.y+=vy/d*step;};
      const homeChaser=state.home.filter(q=>q!==p&&!q.keeper).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      state.home.forEach((q,i)=>{if(state.mode==='practice'||q===p)return;if(q.keeper){const goalX=state.attackRight?42:918,threat=state.attackRight?b.x<270:b.x>690,predictedY=b.y+b.vy*2.5;move(q,goalX,Math.max(174,Math.min(306,threat?predictedY:240)),settings.speed*(threat?2.1:.65));return;}const dist=Math.hypot(q.x-b.x,q.y-b.y);if(q===homeChaser&&dist<240){move(q,b.x,b.y,settings.speed*.92);}else{const toward=b.x-480,side=b.y-240;const tx=q.homeX+toward*(q.homeX<480?.2:.08),ty=q.homeY+side*.12;move(q,tx,ty,settings.speed*.42);}});
      const awayChaser=state.away.filter(q=>!q.keeper).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
      const awayDirection=state.attackRight?-1:1;
      const awayCarrier=Math.hypot(awayChaser.x-b.x,awayChaser.y-b.y)<16&&Math.hypot(b.vx,b.vy)<3;
      state.away.forEach((q,i)=>{if(state.mode==='practice')return;if(q.keeper){const goalX=state.attackRight?918:42,threat=state.attackRight?b.x>690:b.x<270,predictedY=b.y+b.vy*2.5;move(q,goalX,Math.max(174,Math.min(306,threat?predictedY:240)),settings.speed*(threat?2.1:.65));return;}const dist=Math.hypot(q.x-b.x,q.y-b.y);if(q===awayChaser){if(awayCarrier){move(q,Math.max(42,Math.min(918,q.x+awayDirection*120)),240,settings.speed*.8);b.x=q.x+awayDirection*13;b.y=q.y;b.vx=0;b.vy=0;if((awayDirection<0?q.x<290:q.x>670)&&performance.now()-state.lastShot>1500){const ang=Math.atan2(240-b.y,(awayDirection<0?4:956)-b.x);b.vx=Math.cos(ang)*(settings.speed*3.1);b.vy=Math.sin(ang)*(settings.speed*3.1);state.lastShot=performance.now();state.lastTouch='away';}}else if(dist<280){move(q,b.x,b.y,settings.speed*settings.press);}else move(q,q.homeX+(b.x-480)*.1,q.homeY+(b.y-240)*.12,settings.speed*.5);}else{move(q,q.homeX+(b.x-480)*.2,q.homeY+(b.y-240)*.16,settings.speed*.45);}if(!awayCarrier&&q===awayChaser&&dist<13&&performance.now()-state.lastPass>800){b.vx=awayDirection*settings.speed*1.5;b.vy=(Math.random()-.5)*settings.speed;state.lastPass=performance.now();state.lastTouch='away';}});
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(state.mode!=='practice'){
        const keepers=[{player:state.home[0],team:'home'},{player:state.away[0],team:'away'}];
        for(const {player:keeper,team} of keepers){const isLeftGoal=(team==='home')===state.attackRight,nearGoal=isLeftGoal?b.x<=68&&b.vx<0:b.x>=892&&b.vx>0;if(nearGoal&&Math.abs(b.y-keeper.y)<23){b.vx=isLeftGoal?Math.max(3.2,Math.abs(b.vx)*.55):-Math.max(3.2,Math.abs(b.vx)*.55);b.vy=(b.y-keeper.y)*.22+(Math.random()-.5)*1.5;b.x=isLeftGoal?69:891;b.y=Math.max(24,Math.min(456,b.y));state.lastTouch=team;if(keeper===state.player){if(state.mode==='career'){state.career.careerStats.saves++;saveCareer();}toast('SAVE! CLEAR THE BALL');}break;}}
      }
      b.vx*=Math.pow(.985,dt);b.vy*=Math.pow(.985,dt);
      if(b.y>206&&b.y<274){if(state.attackRight&&b.x>943)resetAfterGoal(0);else if(state.attackRight&&b.x<17)resetAfterGoal(1);else if(!state.attackRight&&b.x<17)resetAfterGoal(0);else if(!state.attackRight&&b.x>943)resetAfterGoal(1);}
      if(state.mode==='practice'&&(b.y<16||b.y>464||b.x<16||b.x>944)){resetAtCenter();toast('BALL RESET · KEEP GOING');}
      else if(state.running&&(b.y<16||b.y>464)){const y=b.y<16?26:454;restartSetPiece('THROW-IN',Math.max(30,Math.min(930,b.x)),y,state.lastTouch==='home'?'away':'home');}
      else if(state.running&&(b.x<16||b.x>944)){const left=b.x<16;const attackTeam=(left?!state.attackRight:state.attackRight)?'home':'away';const lastTouch=state.lastTouch;const kind=lastTouch===attackTeam?'GOAL KICK':'CORNER';const receiver=kind==='CORNER'?attackTeam:(attackTeam==='home'?'away':'home');const x=kind==='CORNER'?(left?28:932):(left?52:908);const y=kind==='CORNER'?(b.y<240?28:452):240;restartSetPiece(kind,x,y,receiver);}
      if(state.time>=2700&&!state.halftimeReached&&!state.mode.includes('practice')){state.halftimeReached=true;state.running=false;state.attackRight=!state.attackRight;[...state.home,...state.away].forEach(q=>{q.x=960-q.x;q.homeX=960-q.homeX;});resetAtCenter(true);const overlay=document.querySelector('#game-overlay');overlay?.classList.remove('hidden');if(overlay?.querySelector('h2'))overlay.querySelector('h2').textContent='HALF TIME.';if(overlay?.querySelector('p'))overlay.querySelector('p').textContent='Switching ends. Second half kickoff.';const button=document.querySelector('#start-playing');if(button)button.innerHTML='START SECOND HALF <span>→</span>';}
      if(state.time>=5400&&!state.mode.includes('practice')){state.running=false;completeCareerMatch();toast(`FULL TIME · ${state.score[0]} – ${state.score[1]}`);document.querySelector('#game-overlay')?.classList.remove('hidden');const title=document.querySelector('#game-overlay h2');if(title)title.textContent='FULL TIME.';const copy=document.querySelector('#game-overlay p');if(copy)copy.textContent=`Final score: ${state.score[0]} – ${state.score[1]}.`;const button=document.querySelector('#start-playing');if(button)button.innerHTML='VIEW RESULTS <span>→</span>';}
    }state.last=t;state.gameFrames[1]=requestAnimationFrame(update);}
  draw();state.gameFrames[1]=requestAnimationFrame(update);
  document.querySelector('#start-playing').addEventListener('click',()=>{if(state.time>=5400){state.running=false;state.screen=state.mode==='career'?'career':state.mode==='practice'?'practice':'home';renderScreen();return;}state.running=true;document.querySelector('#game-overlay').classList.add('hidden');canvas.focus();});
  document.querySelector('#pause-game').addEventListener('click',()=>{state.running=!state.running;document.querySelector('#game-overlay').classList.toggle('hidden',state.running);document.querySelector('#start-playing').textContent=state.running?'RESUME':'RESUME MATCH →';});
  document.querySelector('[data-action="exit"]').addEventListener('click',()=>{state.running=false;state.screen=state.mode==='career'?'career':state.mode==='practice'?'practice':'home';renderScreen();});
  canvas.addEventListener('pointermove',(e)=>{const r=canvas.getBoundingClientRect();state.aim={x:Math.max(20,Math.min(940,(e.clientX-r.left)*canvas.width/r.width)),y:Math.max(20,Math.min(460,(e.clientY-r.top)*canvas.height/r.height))};});
  canvas.setAttribute('tabindex','0');
}

app.addEventListener('click',(e)=>{
  const roleChoice=e.target.closest('[data-career-role]'),positionChoice=e.target.closest('[data-career-position]'),styleChoice=e.target.closest('[data-career-style]');
  if(roleChoice){state.career.role=roleChoice.dataset.careerRole;state.career.position=careerBuilds[state.career.role].positions[0];state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();return;}
  if(positionChoice){const role=Object.entries(careerBuilds).find(([,build])=>build.positions.includes(positionChoice.dataset.careerPosition));if(role){state.career.role=role[0];state.career.position=positionChoice.dataset.careerPosition;state.career.style=profilesForCareerPosition(state.career.position)[0].id;saveCareer();renderScreen();}return;}
  if(styleChoice){state.career.style=styleChoice.dataset.careerStyle;saveCareer();renderScreen();return;}
  const nav=e.target.closest('[data-nav]'),action=e.target.closest('[data-action]'),diff=e.target.closest('[data-difficulty]');if(nav){state.screen=nav.dataset.nav;renderScreen();}if(action){const a=action.dataset.action;if(a==='career'){state.screen='career';renderScreen();}if(a==='practice'){state.screen='practice';renderScreen();}if(a==='quick'){startGame('exhibition');}if(a==='kickoff'){startGame('exhibition');}if(a==='career-match'){startGame('career');}if(a==='practice-start'){startGame('practice');}}if(diff){state.difficulty=diff.dataset.difficulty;document.querySelectorAll('[data-difficulty]').forEach(b=>b.classList.toggle('selected',b===diff));}
});
const actionForKey=(e)=>e.code==='Space'||e.key===' '||e.key==='Spacebar'?'shot':e.key.toLowerCase()==='x'?'pass':null;
window.addEventListener('keydown',(e)=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();state.input[e.key]=true;const action=actionForKey(e);if(action&&state.screen==='match'&&state.running&&!e.repeat){state.chargingAction=action;state.chargeStarted=performance.now();state.charge=0;}});
window.addEventListener('keyup',(e)=>{state.input[e.key]=false;const action=actionForKey(e);if(action&&state.chargingAction===action){const charge=Math.min(1,(performance.now()-state.chargeStarted)/1300);state.charge=charge;const b=state.ball,p=state.player;const distance=Math.hypot(p.x-b.x,p.y-b.y);const shotFactor=state.mode==='career'?.78+careerAttribute('FINISHING',careerAttribute('REFLEXES',80))/360:1;const passFactor=state.mode==='career'?.78+careerAttribute('PASSING',careerAttribute('KICKING',80))/360:1;if(distance<82){if(distance>19&&Math.hypot(b.vx,b.vy)<2){b.x=p.x+state.facing.x*14;b.y=p.y+state.facing.y*14;}if(state.mode==='career'){if(state.career.role==='midfielder'&&action==='pass')state.career.careerStats.keyPasses++;if(state.career.role==='defender'&&((state.attackRight&&b.x<480)||(!state.attackRight&&b.x>480)))state.career.careerStats.clearances++;saveCareer();}if(action==='shot'){launchBall((4.2+charge*7.8)*shotFactor,state.aim.x,state.aim.y);toast(charge>.72?'POWER SHOT!':'SHOT!');}else{const next=state.home.filter(q=>q!==p&&!q.keeper).sort((a,c)=>Math.hypot(a.x-state.aim.x,a.y-state.aim.y)-Math.hypot(c.x-state.aim.x,c.y-state.aim.y))[0];launchBall((3+charge*5)*passFactor,state.aim.x,state.aim.y);state.lastPass=performance.now();if(next)state.player=next;toast('PASS!');}}else toast('GET TO THE BALL FIRST');state.chargingAction=null;setTimeout(()=>{state.charge=0;},100);}});
renderScreen();
