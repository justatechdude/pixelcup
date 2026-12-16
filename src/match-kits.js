import { restOfWorldClubs } from './rest-of-world.js';
import { secondDivisionClubs } from './second-division-clubs.js';
import { worldCupTeams } from './world-cup-teams.js';

// Shirt colors are simplified pixel-art interpretations of the sources in README.
const verifiedKits = {
  ARS: [['#ee1c25','#ffffff'], ['#152354','#e7d33c'], ['#eee9ad','#182645']],
  AVL: [['#762843','#88bada'], ['#414245','#c5a54f'], ['#a8c9dd','#762843']],
  AFC: [['#bb2435','#17191c'], ['#774a91','#f1f1e8'], ['#f0ebdd','#263650']],
  BRE: [['#dc2834','#f3f1e8'], ['#17243c','#e7ddc5']],
  BRI: [['#2357ac','#f3f1e8'], ['#f3f1e8','#2357ac'], ['#145b64','#59b8bb']],
  CHE: [['#2252b7','#c5a345'], ['#1b1b20','#c5a345']],
  COV: [['#79b9de','#f3f1e8'], ['#efeade','#233b62']],
  CRY: [['#f1efe6','#ce3440'], ['#1b1c20','#be3443']],
  EVE: [['#2458b5','#e7c84c'], ['#f1efe6','#263b60']],
  FUL: [['#f1efe6','#202428'], ['#bd2937','#1b1c20'], ['#8cc6e6','#e85d9b']],
  HUL: [['#d99435','#202126'], ['#f1efe6','#242426'], ['#285bb1','#f1efe8']],
  IPS: [['#2158b4','#f2f1e9'], ['#eae2ca','#253b60']],
  LEE: [['#f2f0e7','#3263aa'], ['#d3a82b','#eee7ce']],
  LIV: [['#9d2533','#f0ece4'], ['#f1efe6','#c43239']],
  MCI: [['#8cc4e3','#f2f1eb'], ['#1d1e20','#c9a840']],
  MAN: [['#d42731','#f2efe8'], ['#285ab3','#f0ede7']],
  NEW: [['#f1efe7','#202125'], ['#263858','#b4d9c7'], ['#c5b5d4','#57417c']],
  NOT: [['#c82b37','#f0ece3'], ['#214d3d','#d3343a']],
  SUN: [['#d62d39','#f1eee5'], ['#eca3bb','#202127']],
  TOT: [['#f1efe6','#283b5d'], ['#242c51','#e777ad'], ['#78569a','#f0ede6']],

  BAY: [['#a92235','#c9a246'], ['#f1efe7','#aa2735'], ['#19263e','#b52b39']],
  FCA: [['#eae4d7','#9c3740'], ['#266b67','#d4b65f'], ['#a5353d','#255b49']],
  BVB: [['#f0ce35','#222429'], ['#222328','#e8ca35'], ['#744e99','#d7e74e']],
  LEV: [['#c92d37','#212227'], ['#f2f0e8','#6db7d5'], ['#f2f0e8','#bd3039']],
  BOR: [['#f0efe7','#318452'], ['#212326','#388a5a'], ['#82bce0','#328656']],
  FCK: [['#f1efe6','#cb303b'], ['#cb303b','#f2efe7'], ['#23334e','#f2efe7']],
  SVW: [['#2f8853','#f1efe7'], ['#205641','#df8c4c'], ['#e991a3','#226c68']],
  HAM: [['#e7eef0','#283448'], ['#275db2','#f1efe8'], ['#223452','#be333d']],
  RBL: [['#f2f0e8','#ce3640'], ['#c92f39','#e1bf3c'], ['#24324e','#cc3440']],
  FCU: [['#d72f39','#f0efe7'], ['#42464a','#c8343d'], ['#f0efe8','#dfcf88']],
  EIN: [['#242528','#c4323b'], ['#f0eee6','#242528'], ['#87979f','#242528']],
  FSV: [['#cf303b','#f0eee6'], ['#f0eee6','#cf303b'], ['#454648','#c7a69d']],
  SCF: [['#cc303a','#f1efe7'], ['#f1efe7','#cc303a'], ['#202124','#c32e38']],
  VFB: [['#f1efe7','#c82c38'], ['#c82c38','#f1efe7'], ['#c8af79','#222326']],
  TSG: [['#295ba9','#f1efe7'], ['#ebe7da','#243956'], ['#694d89','#ddd6e6']],
  FCS: [['#2758a9','#f1efe7'], ['#f1efe7','#293a58'], ['#a4d943','#2857a4']],
  SC1: [['#202126','#2d60b0'], ['#bf3039','#d9b04c'], ['#67bfc5','#253855']],
  SVE: [['#f1efe7','#232428'], ['#242528','#d3b35d'], ['#cb303a','#f1efe7']],

  ATA: [['#2459a6','#202126'], ['#f1efe8','#255ba6'], ['#d9c6a5','#232428']],
  BOL: [['#22335b','#bd303a'], ['#f1efe8','#ad303c']],
  CAG: [['#be303b','#23375d'], ['#f1efe8','#bd303a'], ['#d6c3a0','#222326']],
  COM: [['#295eae','#f1efe8'], ['#f1efe8','#243a5d']],
  FIO: [['#70498a','#f1efe8'], ['#f1efe8','#70498a'], ['#26365c','#f1efe8']],
  FRO: [['#ead03b','#2e569d'], ['#f1efe8','#283d63'], ['#263a60','#ead03b']],
  GEN: [['#bd303b','#24375d'], ['#f1efe8','#bd303b'], ['#24375d','#bd303b']],
  INT: [['#2358a7','#202126'], ['#f1efe8','#252c39'], ['#a8abad','#285ba9']],
  JUV: [['#f1efe8','#202126'], ['#e9b5c3','#202126'], ['#202126','#c8ab56']],
  SSL: [['#8bbde0','#f1efe8'], ['#f1efe8','#8bbde0'], ['#253858','#8bbde0']],
  USL: [['#e7c83d','#c3333d'], ['#f1efe8','#c3333d'], ['#24375c','#e7c83d']],
  AC1: [['#202126','#be303b'], ['#f1efe8','#bd303a'], ['#202126','#e34249']],
  ACM: [['#ca303a','#f1efe8'], ['#f1efe8','#ca303a'], ['#202126','#ca303a']],
  SSC: [['#87bee4','#f1efe8'], ['#f1efe8','#87bee4'], ['#c42d3a','#f1efe8']],
  PA1: [['#f1efe8','#202126'], ['#e8c837','#2853a0'], ['#202126','#e3a9c1']],
  ROM: [['#a22c36','#e3b63e'], ['#eee7d9','#a22c36'], ['#45474a','#a22c36']],
  USS: [['#278552','#202126'], ['#f1efe8','#278552'], ['#2858b4','#f1efe8']],
  TOR: [['#782d3e','#f1efe8'], ['#f1efe8','#be303b'], ['#263858','#54b1ba']],
  UDI: [['#f1efe8','#202126'], ['#263858','#d6bd50'], ['#eee6d4','#202126']],
  VEN: [['#202126','#db803e'], ['#eee9dd','#202126'], ['#be303b','#202126']],

  ATH: [['#f1efe8','#cf303a'], ['#202126','#cf303a'], ['#8fc5e1','#f1efe8']],
  ATM: [['#d02f3a','#f1efe8'], ['#202126','#b0e343'], ['#d4d7d4','#c72f3a']],
  BAR: [['#a32943','#294d99'], ['#30263c','#c3a447'], ['#80c2b9','#307a78']],
  BET: [['#288452','#f1efe8'], ['#25653f','#d3b352'], ['#285db4','#202126']],
  RMA: [['#f1efe8','#295244'], ['#254d3f','#e9e8dc'], ['#e45c98','#eee9db']],
  VAL: [['#f1efe8','#a72f3a'], ['#244d7c','#db8243'], ['#e8a4b9','#a22e3c']],
  VIL: [['#ebd138','#315a9d'], ['#d4d4d0','#72b4d7'], ['#2b8a83','#d6e33e']],
  CAO: [['#c9303b','#263858'], ['#eee9df','#263858'], ['#222326','#be303b']],
  CEL: [['#8cc6e3','#c9303b'], ['#253858','#ede5d7'], ['#c9303b','#8cc6e3']],
  DEP: [['#2b5ba7','#f1efe8'], ['#202126','#2b5ba7'], ['#f1efe8','#8cc6e3']],
  DE1: [['#2b5ba7','#f1efe8'], ['#202126','#2b5ba7'], ['#f1efe8','#8cc6e3']],
  ELC: [['#f1efe8','#288452'], ['#79538f','#c6aed3'], ['#202126','#288452']],
  GET: [['#285bb1','#f1efe8'], ['#7c293e','#c9303b'], ['#f1efe8','#8cc6e3']],
  LE1: [['#bb303b','#263858'], ['#202126','#eee9df'], ['#298452','#263858']],
  MAL: [['#f1efe8','#8cc6e3'], ['#bf7758','#e6dac4'], ['#202126','#e8a4ba']],
  RCD: [['#285bb1','#f1efe8'], ['#c9303b','#f1efe8'], ['#d5e83e','#202126']],
  RAC: [['#f1efe8','#288452'], ['#27543d','#c5a54f']],
  RAY: [['#f1efe8','#c9303b'], ['#c9303b','#f1efe8'], ['#7c293e','#c6a54f']],
  REA: [['#285bb1','#f1efe8'], ['#202126','#f1efe8'], ['#7c293e','#c5a54f']],
  SEV: [['#f1efe8','#c9303b'], ['#c9303b','#202126'], ['#202126','#e4b7c8']],

  AJA: [['#f1efe8','#285bb1'], ['#202126','#285bb1'], ['#285bb1','#f1efe8']],
  ASM: [['#c9303b','#f1efe8'], ['#7c293e','#c5a54f'], ['#b4d9c7','#f1efe8']],
  ANG: [['#202126','#f1efe8'], ['#e9e6de','#aeb3b1']],
  FCL: [['#e17e36','#263858'], ['#eee5d3','#263858'], ['#263858','#285bb1']],
  LEH: [['#8cc6e3','#263858'], ['#eee9df','#263858']],
  LEM: [['#c9303b','#c5a54f'], ['#e8c936','#c9303b'], ['#288452','#f1efe8']],
  LIL: [['#c9303b','#263858'], ['#f1efe8','#c9303b'], ['#263858','#f1efe8']],
  OGC: [['#c9303b','#202126'], ['#f1efe8','#202126'], ['#d8c38b','#202126']],
  OLY: [['#f1efe8','#285bb1'], ['#c9303b','#7c293e'], ['#202126','#aeb3b1']],
  OL1: [['#f1efe8','#8cc6e3'], ['#263858','#328b89'], ['#b6aed4','#8cc6e3']],
  PAR: [['#263858','#8cc6e3'], ['#8cc6e3','#263858']],
  PSG: [['#285bb1','#ce3441'], ['#f1efe8','#cf3441']],
  RCL: [['#e8c936','#c9303b'], ['#202126','#288452'], ['#f1efe8','#c9303b']],
  RA1: [['#285bb1','#f1efe8'], ['#f1efe8','#8cc6e3'], ['#202126','#263858']],
  STA: [['#c9303b','#f1efe8'], ['#f1efe8','#263858'], ['#263858','#c5a54f']],
  ST1: [['#c9303b','#202126'], ['#f1efe8','#202126'], ['#e8a4ba','#202126']],
  TOU: [['#79538f','#f1efe8'], ['#f1efe8','#e8a4ba']],
  TRO: [['#285bb1','#f1efe8'], ['#eee5d3','#263858']],

  ACA: [['#202126','#f1efe8'], ['#f1efe8','#7c293e'], ['#7c293e','#f1efe8']],
  CAS: [['#202126','#c9303b'], ['#f1efe8','#202126']],
  CDN: [['#202126','#f1efe8'], ['#c5a54f','#f1efe8'], ['#79538f','#e8a4ba']],
  CDS: [['#c9303b','#f1efe8'], ['#f1efe8','#8cc6e3'], ['#285bb1','#f1efe8']],
  GDE: [['#e8c936','#285bb1'], ['#56bdb6','#202126'], ['#263858','#c5a54f']],
  CFE: [['#7c293e','#288452'], ['#f1efe8','#288452'], ['#285bb1','#288452']],
  FC1: [['#285bb1','#c9303b'], ['#f1efe8','#c9303b'], ['#202126','#f1efe8']],
  FC2: [['#e8c936','#285bb1'], ['#285bb1','#f1efe8'], ['#202126','#aeb3b1']],
  FCF: [['#f1efe8','#263858'], ['#263858','#f1efe8'], ['#b4d9c7','#c5a54f']],
  POR: [['#285bb1','#f1efe8'], ['#7c293e','#c9303b'], ['#8cc6e3','#263858']],
  GIL: [['#285bb1','#f1efe8'], ['#f1efe8','#c9303b'], ['#202126','#e8a4ba']],
  CSM: [['#c9303b','#288452'], ['#f1efe8','#288452'], ['#7c293e','#f1efe8']],
  MOR: [['#288452','#f1efe8'], ['#e8c936','#288452']],
  RIO: [['#288452','#f1efe8'], ['#263858','#8cc6e3']],
  SCB: [['#c9303b','#f1efe8'], ['#56bdb6','#263858'], ['#7c293e','#c5a54f']],
  BEN: [['#c9303b','#f1efe8'], ['#f1efe8','#c9303b'], ['#202126','#c9303b']],
  SCP: [['#288452','#f1efe8'], ['#c5a54f','#202126']],
  VIT: [['#f1efe8','#202126'], ['#202126','#f1efe8'], ['#e8c936','#202126']],

  BRA: [['#efce39','#4fa8a7'], ['#285bb1','#202126']],
  FRA: [['#2859ae','#b57850'], ['#c5e1d3','#b57850']],
  NED: [['#e97c2e','#f0eee6'], ['#f0eee6','#e97c2e']],
  NGA: [['#2c8654','#f0eee6'], ['#f0eee6','#2c8654']],
  NOR: [['#d1323b','#263858'], ['#202126','#aeb3b1']],
  URU: [['#8cc6e3','#f1efe8'], ['#263858','#285bb1']],
  ENG: [['#f0eee6','#263858'], ['#d12e39','#263858']],
  USA: [['#f0eee6','#d12e39'], ['#252629','#f0eee6']],
};

const shirtPatterns = {
  AJA:['solid','center-stripe'], ARS:['solid','solid'], ATM:['vertical-stripes','solid'], AVL:['solid','halves'], BAR:['vertical-stripes','quarters'], BAY:['solid','solid'],
  BEN:['solid','solid'], BEL:['vertical-stripes','solid'], BVB:['solid','solid'], BRA:['solid','solid'], CRO:['checkered','solid'],
  ENG:['solid','cross'], FRA:['solid','solid'], GER:['solid','pinstripes'], JPN:['solid','solid'],
  LIV:['solid','solid'], MCI:['solid','solid'], MEX:['solid','solid'], MIL:['vertical-stripes','solid'],
  NED:['solid','solid'], NEW:['vertical-stripes','solid'], PSG:['center-stripe','solid'], RMA:['solid','solid'],
  USA:['vertical-stripes','solid'], CEL:['hoops','solid'], INT:['vertical-stripes','solid'], JUV:['vertical-stripes','solid'],
  SCP:['hoops','solid'], POR:['vertical-stripes','solid'], SSC:['solid','solid'],
  AEK:['solid','solid'], BRU:['vertical-stripes','solid'], SHK:['solid','solid'], BDG:['solid','solid'],
  FEN:['vertical-stripes','solid'], FEY:['halves','solid'], GAL:['halves','solid'], PSV:['vertical-stripes','solid'],
  LASK:['solid','solid'], SLP:['halves','solid'], SAB:['solid','solid'], VIK:['vertical-stripes','solid'], SLB:['halves','solid'],
};

// National home/away palettes for every participant in the expanded finals.
// The pixel uniforms use national colors; they do not reproduce garment artwork.
const existingNationalPalettes = {
  USA:['#bf2436','#263a60'], BRA:['#e9cc31','#286647'], JPN:['#bc2433','#f4f1e8'], FRA:['#263f82','#f4f1e8'],
  ENG:['#f4f1e8','#cf303b'], MEX:['#26784c','#f4f1e8'], ESP:['#c93238','#e7c644'], ARG:['#85c4e2','#f4f1e8'],
  PRT:['#c32f3b','#28804d'], MAR:['#c72f3c','#28804d'], BEL:['#d52e38','#e7c841'], NED:['#e97e2d','#f4f1e8'],
  COL:['#e9c933','#263e84'], GER:['#f4f1e8','#222429'], SUI:['#cf303b','#f4f1e8'], CRO:['#f4f1e8','#d62f3b'],
  SEN:['#23814e','#f4f1e8'], URU:['#8bc6e3','#f4f1e8'], NOR:['#d1323b','#263858'],
};
for (const [name, code, color, accent] of worldCupTeams) {
  const home = color;
  const away = color.toLowerCase() === '#f4f1e8' ? '#202126' : '#f4f1e8';
  verifiedKits[code] = [[home, accent], [away, home]];
}
for (const [code, [home, accent]] of Object.entries(existingNationalPalettes)) {
  verifiedKits[code] ??= [[home, accent], [accent, home]];
}

const names = ['HOME', 'AWAY', 'THIRD'];
const MIN_DISTANCE = 180;
const sourceClubKits = new Map([...restOfWorldClubs, ...secondDivisionClubs].map((team) => {
  const homeColor = team.color;
  const homeAccent = team.accent;
  const awayColor = kitDistance(homeColor, homeAccent) >= MIN_DISTANCE
    ? homeAccent
    : (kitDistance(homeColor, '#f1efe7') >= MIN_DISTANCE ? '#f1efe7' : '#202126');
  const awayAccent = kitDistance(awayColor, homeColor) >= MIN_DISTANCE ? homeColor : '#f1efe7';
  return [team.code, [[homeColor, homeAccent], [awayColor, awayAccent]]];
}));

export function availableKits(team) {
  return (verifiedKits[team.code] || sourceClubKits.get(team.code) || []).flatMap((colors, index) =>
    colors ? [{ id: names[index].toLowerCase(), label: names[index], color: colors[0], accent: colors[1], pattern: shirtPatterns[team.code]?.[index] || 'solid', verified: true }] : []);
}

export function kitDistance(a, b) {
  const rgb = (color) => [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b);
  const meanRed = (r1 + r2) / 2;
  return Math.sqrt((2 + meanRed / 256) * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + (2 + (255 - meanRed) / 256) * (b1 - b2) ** 2);
}

export function selectMatchKits(home, away, choices = {}) {
  const options = (team, choice) => {
    const kits = availableKits(team);
    if (choice && choice !== 'auto') {
      const selected = kits.find((kit) => kit.id === choice);
      if (!selected) throw new Error(`Unknown kit ${choice} for ${team.code}`);
      return [selected];
    }
    return kits.length ? kits : [{ id: 'existing', label: 'CURRENT GAME COLORS', color: team.color, accent: team.accent, verified: false }];
  };
  const homeKits = options(home, choices.home);
  const awayKits = options(away, choices.away);
  const pairs = homeKits.flatMap((homeKit) => awayKits.map((awayKit) => ({
    home: homeKit, away: awayKit, distance: kitDistance(homeKit.color, awayKit.color),
  })));
  const chosen = pairs.find((pair) => pair.distance >= MIN_DISTANCE)
    || pairs.reduce((best, pair) => pair.distance > best.distance ? pair : best);
  return { ...chosen, clash: chosen.distance < MIN_DISTANCE };
}
