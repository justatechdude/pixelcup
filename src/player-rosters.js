import { additionalClubSquads } from './european-clubs.js';
import { additionalInternationalSquads } from './international-teams.js';
import { leagueClubSquads } from './league-clubs.js';
import { restOfWorldSquads } from './rest-of-world.js';
import { secondDivisionSquads } from './second-division-clubs.js';
import { worldCupSquads, worldCupSubstitutes } from './world-cup-teams.js';

const appearancePresets = {
  A: { skinTone: '#e8c4a4', hairColor: '#a8753c', hairStyle: 'short' },
  B: { skinTone: '#d9b08f', hairColor: '#34261e', hairStyle: 'short' },
  C: { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' },
  D: { skinTone: '#a67353', hairColor: '#211815', hairStyle: 'fade' },
  E: { skinTone: '#744a37', hairColor: '#201815', hairStyle: 'short' },
  F: { skinTone: '#986044', hairColor: '#201714', hairStyle: 'curls' },
  G: { skinTone: '#573a2d', hairColor: '#181413', hairStyle: 'curls' },
  H: { skinTone: '#80513a', hairColor: '#171312', hairStyle: 'braids' },
  I: { skinTone: '#e6bca5', hairColor: '#8d4a32', hairStyle: 'short' },
  J: { skinTone: '#cda582', hairColor: '#1c1917', hairStyle: 'long' },
  K: { skinTone: '#eed0ad', hairColor: '#d5b17b', hairStyle: 'ponytail' },
  L: { skinTone: '#a97a5d', hairColor: '#32241c', hairStyle: 'curls' },
  M: { skinTone: '#87563d', hairColor: '#231713', hairStyle: 'fade' },
  N: { skinTone: '#503729', hairColor: '#171312', hairStyle: 'braids' },
  O: { skinTone: '#c19774', hairColor: '#313131', hairStyle: 'shaved' },
  P: { skinTone: '#e1b395', hairColor: '#7d5032', hairStyle: 'curls' },
  Q: { skinTone: '#e7c7ac', hairColor: '#594536', hairStyle: 'ponytail' },
  R: { skinTone: '#c8a07d', hairColor: '#26201d', hairStyle: 'long' },
};

const knownPlayerLooks = {
  'Erling Haaland': { hairStyle: 'long', hairColor: '#cfb47b', facialHair: 'short-beard' }, Haaland: { hairStyle: 'long', hairColor: '#cfb47b', facialHair: 'short-beard' },
  'Kylian Mbappé': { hairStyle: 'buzz-cut', hairColor: '#211815', facialHair: 'goatee' }, Mbappé: { hairStyle: 'buzz-cut', hairColor: '#211815', facialHair: 'goatee' },
  'Harry Kane': { hairStyle: 'short', hairColor: '#9b7653', facialHair: 'short-beard' }, Kane: { hairStyle: 'short', hairColor: '#9b7653', facialHair: 'short-beard' },
  'Mohamed Salah': { hairStyle: 'curls', hairColor: '#241a15', facialHair: 'full-beard' }, Salah: { hairStyle: 'curls', hairColor: '#241a15', facialHair: 'full-beard' },
  'Cristiano Ronaldo': { hairStyle: 'fade', hairColor: '#211815', facialHair: 'clean-shaven' }, Ronaldo: { hairStyle: 'fade', hairColor: '#211815', facialHair: 'clean-shaven' },
  'Lionel Messi': { hairStyle: 'short', hairColor: '#573a2d', facialHair: 'full-beard' }, Messi: { hairStyle: 'short', hairColor: '#573a2d', facialHair: 'full-beard' },
  'Neymar Jr.': { hairStyle: 'curls', hairColor: '#231815', facialHair: 'stubble' }, Neymar: { hairStyle: 'curls', hairColor: '#231815', facialHair: 'stubble' },
  'Vinícius Jr.': { hairStyle: 'twists', hairColor: '#181413', facialHair: 'stubble' }, Vinícius: { hairStyle: 'twists', hairColor: '#181413', facialHair: 'stubble' },
  Bellingham: { hairStyle: 'fade', hairColor: '#171312', facialHair: 'mustache' }, 'Jude Bellingham': { hairStyle: 'fade', hairColor: '#171312', facialHair: 'mustache' },
  'Kevin De Bruyne': { hairStyle: 'short', hairColor: '#b67445', facialHair: 'light-stubble' }, 'De Bruyne': { hairStyle: 'short', hairColor: '#b67445', facialHair: 'light-stubble' },
  'Sadio Mané': { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' }, Mané: { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' },
  'Son Heung-min': { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' }, Son: { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Luka Modrić': { hairStyle: 'long', hairColor: '#b28c63', facialHair: 'light-stubble' }, Modrić: { hairStyle: 'long', hairColor: '#b28c63', facialHair: 'light-stubble' },
  'Antoine Griezmann': { hairStyle: 'short', hairColor: '#b88f5c', facialHair: 'short-beard' }, Griezmann: { hairStyle: 'short', hairColor: '#b88f5c', facialHair: 'short-beard' },
  'Robert Lewandowski': { hairStyle: 'short', hairColor: '#463323', facialHair: 'short-beard' }, Lewandowski: { hairStyle: 'short', hairColor: '#463323', facialHair: 'short-beard' },
  'Julián Alvarez': { hairStyle: 'short', hairColor: '#34261e', facialHair: 'short-beard' },
  'Julián Álvarez': { hairStyle: 'short', hairColor: '#34261e', facialHair: 'short-beard' },
  'Achraf Hakimi': { hairStyle: 'short', hairColor: '#201714', facialHair: 'short-beard' }, 'Bukayo Saka': { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Cole Palmer': { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' }, 'Jamal Musiala': { hairStyle: 'curls', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Pedri': { hairStyle: 'short', hairColor: '#241a15', facialHair: 'clean-shaven' }, 'Lamine Yamal': { hairStyle: 'curls', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Virgil van Dijk': { hairStyle: 'curls', hairColor: '#171312', facialHair: 'full-beard' },
  'Riyad Mahrez': { hairStyle: 'fade', hairColor: '#211815', facialHair: 'short-beard' }, Mahrez: { hairStyle: 'fade', hairColor: '#211815', facialHair: 'short-beard' },
  'Alphonso Davies': { hairStyle: 'twists', hairColor: '#171312', facialHair: 'stubble' }, Davies: { hairStyle: 'twists', hairColor: '#171312', facialHair: 'stubble' },
  'Jonathan David': { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' }, 'Cyle Larin': { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' },
  'David Alaba': { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' }, Alaba: { hairStyle: 'short', hairColor: '#171312', facialHair: 'short-beard' },
  'Declan Rice': { hairStyle: 'short', hairColor: '#9b7653', facialHair: 'clean-shaven' }, Rice: { hairStyle: 'short', hairColor: '#9b7653', facialHair: 'clean-shaven' },
  'Bukayo Saka': { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' }, Saka: { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Phil Foden': { hairStyle: 'buzz-cut', hairColor: '#8a6b4a', facialHair: 'light-stubble' }, Foden: { hairStyle: 'buzz-cut', hairColor: '#8a6b4a', facialHair: 'light-stubble' },
  'Ousmane Dembélé': { hairStyle: 'short', hairColor: '#171312', facialHair: 'stubble' }, Dembélé: { hairStyle: 'short', hairColor: '#171312', facialHair: 'stubble' },
  'N’Golo Kanté': { hairStyle: 'short', hairColor: '#171312', facialHair: 'clean-shaven' },
  'Lautaro Martínez': { hairStyle: 'short', hairColor: '#211815', facialHair: 'short-beard' }, Lautaro: { hairStyle: 'short', hairColor: '#211815', facialHair: 'short-beard' },
  'Ángel Di María': { hairStyle: 'long', hairColor: '#b88f5c', facialHair: 'short-beard' }, 'Di María': { hairStyle: 'long', hairColor: '#b88f5c', facialHair: 'short-beard' },
  'Nicolás Otamendi': { hairStyle: 'shaved', hairColor: '#39291f', facialHair: 'full-beard' }, Otamendi: { hairStyle: 'shaved', hairColor: '#39291f', facialHair: 'full-beard' },
  'Joško Gvardiol': { hairStyle: 'short', hairColor: '#513a2c', facialHair: 'stubble' }, Gvardiol: { hairStyle: 'short', hairColor: '#513a2c', facialHair: 'stubble' },
  'Federico Valverde': { hairStyle: 'short', hairColor: '#34261e', facialHair: 'short-beard' }, Valverde: { hairStyle: 'short', hairColor: '#34261e', facialHair: 'short-beard' },
  'Rodri': { hairStyle: 'short', hairColor: '#34261e', facialHair: 'short-beard' }, 'Gavi': { hairStyle: 'short', hairColor: '#34261e', facialHair: 'clean-shaven' },
  'Florian Wirtz': { hairStyle: 'short', hairColor: '#795a3f', facialHair: 'light-stubble' },
  'Bruno Fernandes': { hairStyle: 'short', hairColor: '#39291f', facialHair: 'short-beard' }, 'João Félix': { hairStyle: 'short', hairColor: '#39291f', facialHair: 'mustache' },
  'Federico Chiesa': { hairStyle: 'short', hairColor: '#513a2c', facialHair: 'light-stubble' },
};

const rosterData = {
  USA: {
    names: ['Turner', 'Robinson', 'Richards', 'Ream', 'Dest', 'Adams', 'McKennie', 'Pulisic', 'Weah', 'Reyna', 'Balogun'],
    numbers: [1, 5, 3, 13, 2, 4, 8, 10, 21, 7, 20],
    looks: 'AEHABFFAEBG',
  },
  BRA: {
    names: ['Alisson', 'Danilo', 'Marquinhos', 'Gabriel Magalhães', 'Alex Sandro', 'Casemiro', 'Bruno Guimarães', 'Raphinha', 'Vinícius Jr.', 'Neymar', 'Endrick'],
    numbers: [1, 13, 4, 3, 6, 5, 8, 11, 7, 10, 19],
    looks: 'CBBFFCCFGBF',
  },
  JPN: {
    names: ['Suzuki', 'Sugawara', 'Taniguchi', 'Itakura', 'Tomiyasu', 'Machino', 'Doan', 'Kamada', 'Kubo', 'Maeda', 'Ueda'],
    numbers: [1, 2, 3, 4, 22, 6, 10, 15, 8, 11, 18],
    looks: 'BBBBBCBBBAB',
  },
  FRA: {
    names: ['Maignan', 'Koundé', 'Saliba', 'Konaté', 'Theo Hernández', 'Tchouaméni', 'Manu Koné', 'Rabiot', 'Olise', 'Dembélé', 'Mbappé'],
    numbers: [16, 5, 17, 15, 19, 8, 6, 14, 11, 7, 10],
    looks: 'FFEGAFFAFGF',
  },
  ENG: {
    names: ['Pickford', 'Konsa', 'Stones', 'Guéhi', "O'Reilly", 'Rice', 'Bellingham', 'Saka', 'Rashford', 'Eze', 'Kane'],
    numbers: [1, 2, 5, 6, 3, 4, 10, 7, 11, 21, 9],
    looks: 'ABAFAAFFFFA',
  },
  MEX: {
    names: ['Ochoa', 'Gallardo', 'Montes', 'Vásquez', 'Jorge Sánchez', 'Álvarez', 'Chávez', 'Pineda', 'Vega', 'Quiñones', 'Giménez'],
    numbers: [13, 23, 3, 5, 2, 4, 24, 17, 10, 16, 11],
    looks: 'ABBBCCBBCFB',
  },
  NGA: {
    names: ['Nwabali', 'Aina', 'Bassey', 'Troost-Ekong', 'Sanusi', 'Ndidi', 'Iwobi', 'Chukwueze', 'Lookman', 'Boniface', 'Osimhen'],
    numbers: [23, 2, 21, 5, 3, 4, 17, 11, 7, 22, 9],
    looks: 'GFGFGGFFFGG',
  },
  ESP: {
    names: ['Unai Simón', 'Carvajal', 'Laporte', 'Le Normand', 'Cucurella', 'Rodri', 'Pedri', 'Fabián Ruiz', 'Lamine Yamal', 'Nico Williams', 'Morata'],
    numbers: [1, 2, 14, 3, 24, 16, 20, 8, 19, 17, 7],
    looks: 'AABAABABFFA',
  },

  USW: {
    names: ['Naeher', 'Fox', 'Girma', 'Davidson', 'Dunn', 'Coffey', 'Lavelle', 'Horan', 'Swanson', 'Rodman', 'Wilson'],
    numbers: [1, 2, 4, 3, 19, 6, 8, 7, 9, 5, 11],
    looks: 'AAFAFAAAAFF',
  },
  BRW: {
    names: ['Lorena', 'Yasmim', 'Rafaelle', 'Antônia', 'Tamires', 'Duda Sampaio', 'Adriana', 'Marta', 'Kerolin', 'Gabi Portilho', 'Gabi Nunes'],
    numbers: [1, 2, 4, 13, 6, 8, 11, 10, 7, 18, 9],
    looks: 'BBBFBFBFFFF',
  },
  JPW: {
    names: ['Yamashita', 'Shimizu', 'Kumagai', 'Minami', 'Sugita', 'Hasegawa', 'Miyazawa', 'Nagano', 'Fujino', 'Tanaka', 'Ueki'],
    numbers: [1, 2, 4, 5, 8, 14, 6, 10, 15, 11, 9],
    looks: 'BBBBABBBBCB',
  },
  FRW: {
    names: ['Peyraud-Magnin', 'Karchaoui', 'Mbock', 'De Almeida', 'Bacha', 'Geyoro', 'Toletti', 'Majri', 'Cascarino', 'Diani', 'Katoto'],
    numbers: [16, 7, 19, 5, 13, 8, 6, 10, 20, 11, 12],
    looks: 'QHGFHFAAAFG',
  },
  ENW: {
    names: ['Hampton', 'Bronze', 'Williamson', 'Greenwood', 'Carter', 'Walsh', 'Stanway', 'Toone', 'Mead', 'Hemp', 'Russo'],
    numbers: [1, 2, 6, 5, 16, 4, 8, 10, 9, 11, 23],
    looks: 'ABAFAAAAAAA',
  },
  ESW: {
    names: ['Cata Coll', 'Batlle', 'Paredes', 'Olga Carmona', 'María Méndez', 'Guijarro', 'Bonmatí', 'Putellas', 'Caldentey', 'Paralluelo', 'Esther'],
    numbers: [13, 2, 4, 7, 5, 12, 6, 11, 8, 18, 9],
    looks: 'ABAAABABABA',
  },
  CAW: {
    names: ['Sheridan', 'Lawrence', 'Gilles', 'Buchanan', 'Zadorsky', 'Fleming', 'Quinn', 'Grosso', 'Prince', 'Olivia Smith', 'Viens'],
    numbers: [1, 12, 14, 3, 4, 17, 5, 8, 16, 11, 9],
    looks: 'AAFFAABAFFA',
  },
  DEW: {
    names: ['Berger', 'Gwinn', 'Hendrich', 'Knaak', 'Wamser', 'Minge', 'Lohmann', 'Brand', 'Bühl', 'Schüller', 'Dallmann'],
    numbers: [1, 7, 3, 4, 5, 6, 8, 22, 19, 11, 16],
    looks: 'AAABAAABAAA',
  },

  MCI: {
    names: ['Donnarumma', 'Dias', 'Gvardiol', 'Guéhi', "O'Reilly", 'Anderson', 'Cherki', 'Doku', 'Foden', 'Semenyo', 'Haaland'],
    numbers: [1, 3, 24, 6, 33, 5, 10, 11, 47, 42, 9],
    looks: 'ABAFAABFAFA',
  },
  RMA: {
    names: ['Courtois', 'Cucurella', 'Militão', 'Rüdiger', 'Alexander-Arnold', 'Valverde', 'Tchouaméni', 'Camavinga', 'Bellingham', 'Vinícius Jr.', 'Mbappé'],
    numbers: [1, 17, 3, 22, 12, 8, 14, 6, 5, 7, 10],
    looks: 'AAFGABFFFGF',
  },
  BAR: {
    names: ['Joan García', 'Balde', 'Cubarsí', 'Eric García', 'Koundé', 'Rodri', 'Pedri', 'Frenkie de Jong', 'Fermín', 'Raphinha', 'Yamal'],
    numbers: [1, 3, 5, 24, 23, 16, 8, 21, 7, 11, 10],
    looks: 'AFAAFFAAAFF',
  },
  PSG: {
    names: ['Chevalier', 'Hakimi', 'Marquinhos', 'Pacho', 'Nuno Mendes', 'Vitinha', 'João Neves', 'Fabián Ruiz', 'Désiré Doué', 'Kvaratskhelia', 'Dembélé'],
    numbers: [30, 2, 5, 51, 25, 17, 87, 8, 14, 7, 10],
    looks: 'ABBFBAAFFAG',
  },
  ARS: {
    names: ['Raya', 'Timber', 'Saliba', 'Gabriel', 'Konsa', 'Rice', 'Ødegaard', 'Zubimendi', 'Guimarães', 'Saka', 'Gyökeres'],
    numbers: [22, 12, 2, 6, 4, 41, 8, 36, 39, 7, 14],
    looks: 'AAFFBAAABFA',
  },
  BAY: {
    names: ['Neuer', 'Davies', 'Upamecano', 'Tah', 'Laimer', 'Kimmich', 'Musiala', 'Pavlović', 'Luis Díaz', 'Olise', 'Kane'],
    numbers: [1, 19, 2, 4, 27, 6, 10, 45, 14, 17, 9],
    looks: 'AFFBAAFAFFA',
  },
};

const starterPositions = {
  USA: ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'CM', 'LW', 'RW', 'AM', 'ST'],
  BRA: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'RW', 'LW', 'AM', 'ST'],
  JPN: ['GK', 'RB', 'CB', 'CB', 'LB', 'ST', 'AM', 'CM', 'RW', 'LW', 'ST'],
  FRA: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'CM', 'RW', 'LW', 'ST'],
  ENG: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'RW', 'LW', 'AM', 'ST'],
  MEX: ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'CM', 'AM', 'LW', 'RW', 'ST'],
  NGA: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'RW', 'LW', 'ST', 'ST'],
  ESP: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'CM', 'RW', 'LW', 'ST'],
  USW: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'CM', 'LW', 'RW', 'ST'],
  BRW: ['GK', 'LB', 'CB', 'RB', 'LB', 'CM', 'CM', 'RW', 'AM', 'LW', 'ST'],
  JPW: ['GK', 'RB', 'CB', 'CB', 'LB', 'CM', 'DM', 'CM', 'RW', 'LW', 'ST'],
  FRW: ['GK', 'LB', 'CB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'],
  ENW: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'],
  ESW: ['GK', 'RB', 'CB', 'LB', 'CB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'],
  CAW: ['GK', 'RB', 'CB', 'CB', 'LB', 'CM', 'DM', 'CM', 'RW', 'LW', 'ST'],
  DEW: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'AM', 'LW', 'ST', 'CM'],
  MCI: ['GK', 'CB', 'CB', 'CB', 'LB', 'DM', 'AM', 'LW', 'AM', 'RW', 'ST'],
  RMA: ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'DM', 'CM', 'AM', 'LW', 'ST'],
  BAR: ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'CM', 'CM', 'AM', 'RW', 'LW'],
  PSG: ['GK', 'RB', 'CB', 'CB', 'LB', 'CM', 'CM', 'CM', 'AM', 'LW', 'RW'],
  ARS: ['GK', 'RB', 'CB', 'CB', 'LB', 'DM', 'CM', 'DM', 'CM', 'RW', 'ST'],
  BAY: ['GK', 'LB', 'CB', 'CB', 'RB', 'DM', 'AM', 'CM', 'LW', 'RW', 'ST'],
};

const benchData = {
  USA: [
    ['Ethan Horvath', 18, 'A'], ['Joe Scally', 22, 'B'], ['Mark McKenzie', 14, 'F'],
    ['Johnny Cardoso', 15, 'B'], ['Yunus Musah', 6, 'B'], ['Haji Wright', 19, 'F'], ['Ricardo Pepi', 9, 'B'],
  ],
  BRA: [
    ['Bento', 12, 'B'], ['Ederson', 23, 'B'], ['Lucas Beraldo', 14, 'B'],
    ['André', 18, 'C'], ['João Gomes', 15, 'F'], ['Gabriel Martinelli', 22, 'B'], ['Savinho', 20, 'F'],
  ],
  JPN: [
    ['Keisuke Osako', 23, 'B'], ['Hidemasa Morita', 5, 'B'], ['Hiroki Ito', 14, 'B'],
    ['Kaoru Mitoma', 7, 'B'], ['Ao Tanaka', 17, 'B'], ['Keito Nakamura', 13, 'B'], ['Takuma Asano', 19, 'B'],
  ],
  FRA: [
    ['Alphonse Areola', 23, 'A'], ['Brice Samba', 1, 'F'], ['Benjamin Pavard', 2, 'A'],
    ['Ferland Mendy', 21, 'F'], ['Randal Kolo Muani', 12, 'F'], ['Marcus Thuram', 9, 'F'], ['Bradley Barcola', 20, 'F'],
  ],
  ENG: [
    ['Aaron Ramsdale', 13, 'A'], ['Nick Pope', 22, 'A'], ['Dean Henderson', 8, 'A'],
    ['Jarrad Branthwaite', 12, 'A'], ['Conor Gallagher', 16, 'A'], ['Ollie Watkins', 19, 'B'], ['Harvey Elliott', 20, 'A'],
  ],
  MEX: [
    ['Luis Malagón', 1, 'B'], ['Gerardo Arteaga', 6, 'B'], ['Luis Romo', 7, 'B'],
    ['Roberto Alvarado', 25, 'B'], ['César Huerta', 21, 'C'], ['Henry Martín', 9, 'B'], ['Érick Sánchez', 8, 'B'],
  ],
  NGA: [
    ['Francis Uzoho', 16, 'G'], ['Semi Ajayi', 6, 'F'], ['Joe Aribo', 10, 'F'],
    ['Kelechi Iheanacho', 14, 'G'], ['Moses Simon', 15, 'F'], ['Raphael Onyedika', 18, 'F'], ['Terem Moffi', 20, 'G'],
  ],
  ESP: [
    ['Álex Remiro', 13, 'A'], ['Pau Torres', 4, 'A'], ['Gavi', 9, 'A'],
    ['Ferran Torres', 11, 'A'], ['Mikel Oyarzabal', 21, 'A'], ['Dani Olmo', 10, 'A'], ['Martín Zubimendi', 18, 'A'],
  ],
  USW: [
    ['Casey Murphy', 18, 'A'], ['Emily Sonnett', 14, 'A'], ['Casey Krueger', 20, 'A'],
    ['Hal Hershfelt', 15, 'A'], ['Jaelin Howell', 16, 'A'], ['Catarina Macario', 13, 'A'], ['Jaedyn Shaw', 24, 'F'],
  ],
  BRW: [
    ['Tainá', 12, 'B'], ['Tarciane', 3, 'F'], ['Lauren', 14, 'F'],
    ['Luana', 5, 'B'], ['Julia Bianchi', 20, 'B'], ['Geyse', 19, 'F'], ['Bia Zaneratto', 16, 'B'],
  ],
  JPW: [
    ['Chika Hirao', 18, 'B'], ['Rion Ishikawa', 3, 'B'], ['Yuka Momiki', 13, 'B'],
    ['Kiko Seike', 19, 'B'], ['Maika Hamano', 20, 'B'], ['Hana Takahashi', 16, 'B'], ['Miyabi Moriya', 17, 'B'],
  ],
  FRW: [
    ['Constance Picaud', 1, 'A'], ['Maëlle Lakrar', 2, 'F'], ['Laurina Fazer', 14, 'A'],
    ['Sandy Baltimore', 17, 'F'], ['Vicki Becho', 22, 'F'], ['Ouleymata Sarr', 9, 'F'], ['Eve Périsset', 21, 'A'],
  ],
  ENW: [
    ['Ellie Roebuck', 13, 'A'], ['Niamh Charles', 3, 'A'], ['Rachel Daly', 17, 'A'],
    ['Grace Clinton', 19, 'A'], ['Chloe Kelly', 18, 'A'], ['Beth England', 12, 'A'], ['Jessica Park', 14, 'A'],
  ],
  ESW: [
    ['Misa Rodríguez', 1, 'A'], ['Teresa Abelleira', 3, 'A'], ['Ivana Andrés', 14, 'A'],
    ['Alba Redondo', 17, 'A'], ['Vicky López', 19, 'A'], ['Eva Navarro', 22, 'A'], ['Athenea del Castillo', 21, 'A'],
  ],
  CAW: [
    ['Sabrina D’Angelo', 18, 'A'], ['Deanne Rose', 2, 'F'], ['Nichelle Prince', 15, 'F'],
    ['Cloé Lacasse', 20, 'A'], ['Julia Grosso', 6, 'A'], ['Jordyn Huitema', 21, 'A'], ['Sophie Schmidt', 22, 'A'],
  ],
  DEW: [
    ['Merle Frohms', 12, 'A'], ['Marina Hegering', 2, 'A'], ['Lena Lattwein', 14, 'A'],
    ['Nicole Anyomi', 9, 'F'], ['Laura Freigang', 10, 'A'], ['Selina Cerci', 20, 'A'], ['Sjoeke Nüsken', 21, 'A'],
  ],
  MCI: [
    ['Stefan Ortega', 18, 'A'], ['Rico Lewis', 82, 'F'], ['Tijjani Reijnders', 4, 'A'],
    ['Mateo Kovačić', 8, 'A'], ['Omar Marmoush', 7, 'F'], ['Savinho', 26, 'F'], ['Nico González', 14, 'A'],
  ],
  RMA: [
    ['Andriy Lunin', 13, 'A'], ['Fran García', 20, 'A'], ['Raúl Asencio', 35, 'A'],
    ['Dani Ceballos', 19, 'A'], ['Arda Güler', 15, 'B'], ['Brahim Díaz', 21, 'B'], ['Gonzalo García', 16, 'A'],
  ],
  BAR: [
    ['Wojciech Szczęsny', 25, 'A'], ['Ronald Araújo', 4, 'F'], ['Andreas Christensen', 15, 'A'],
    ['Gavi', 6, 'A'], ['Dani Olmo', 20, 'A'], ['Robert Lewandowski', 9, 'A'], ['Marc Casadó', 17, 'A'],
  ],
  PSG: [
    ['Matvey Safonov', 39, 'A'], ['Lucas Hernández', 21, 'A'], ['Lucas Beraldo', 4, 'B'],
    ['Warren Zaïre-Emery', 33, 'F'], ['Lee Kang-in', 19, 'B'], ['Gonçalo Ramos', 9, 'A'], ['Bradley Barcola', 29, 'F'],
  ],
  ARS: [
    ['Kepa Arrizabalaga', 13, 'A'], ['Myles Lewis-Skelly', 49, 'F'], ['Christian Nørgaard', 16, 'A'],
    ['Kai Havertz', 29, 'A'], ['Gabriel Martinelli', 11, 'F'], ['Leandro Trossard', 19, 'A'], ['Noni Madueke', 20, 'F'],
  ],
  BAY: [
    ['Sven Ulreich', 26, 'A'], ['Hiroki Ito', 21, 'B'], ['Sacha Boey', 23, 'B'],
    ['Raphaël Guerreiro', 22, 'A'], ['Leon Goretzka', 8, 'A'], ['Serge Gnabry', 7, 'F'], ['Nicolas Jackson', 11, 'F'],
  ],
};

const benchPositions = {
  USA: ['GK', 'RB', 'CB', 'CM', 'CM', 'ST', 'ST'],
  BRA: ['GK', 'GK', 'CB', 'DM', 'CM', 'LW', 'RW'],
  JPN: ['GK', 'DM', 'CB', 'LB', 'RW', 'CM', 'ST'],
  FRA: ['GK', 'GK', 'RB', 'LB', 'ST', 'ST', 'LW'],
  ENG: ['GK', 'GK', 'GK', 'CB', 'CM', 'ST', 'AM'],
  MEX: ['GK', 'LB', 'CM', 'RW', 'LW', 'ST', 'CM'],
  NGA: ['GK', 'CB', 'CM', 'AM', 'LW', 'DM', 'ST'],
  ESP: ['GK', 'CB', 'CM', 'LW', 'RW', 'AM', 'DM'],
  USW: ['GK', 'CB', 'CB', 'CM', 'CM', 'AM', 'LW'],
  BRW: ['GK', 'CB', 'CB', 'CM', 'CM', 'LW', 'ST'],
  JPW: ['GK', 'RB', 'AM', 'RW', 'LW', 'CB', 'CM'],
  FRW: ['GK', 'CB', 'CB', 'AM', 'LW', 'ST', 'RB'],
  ENW: ['GK', 'LB', 'LW', 'AM', 'RW', 'ST', 'AM'],
  ESW: ['GK', 'DM', 'CB', 'ST', 'AM', 'RW', 'RW'],
  CAW: ['GK', 'LW', 'RW', 'AM', 'CM', 'ST', 'CM'],
  DEW: ['GK', 'CB', 'DM', 'CM', 'ST', 'AM', 'DM'],
  MCI: ['GK', 'RB', 'CM', 'CM', 'AM', 'LW', 'CM'],
  RMA: ['GK', 'GK', 'LB', 'CB', 'CM', 'AM', 'ST'],
  BAR: ['GK', 'CB', 'CB', 'DM', 'AM', 'ST', 'CM'],
  PSG: ['GK', 'CB', 'CB', 'CM', 'AM', 'ST', 'LW'],
  ARS: ['GK', 'LB', 'CM', 'AM', 'LW', 'LW', 'RW'],
  BAY: ['GK', 'CB', 'RB', 'LB', 'CM', 'RW', 'ST'],
};

const validPositions = new Set(['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST']);

function createPlayers(teamCode, players, positions) {
  if (!positions || positions.length !== players.length) {
    throw new Error(`Incomplete player positions for ${teamCode}`);
  }

  return players.map(([name, number, look], index) => {
    const appearance = appearancePresets[look];
    if (!appearance) throw new Error(`Unknown appearance preset for ${teamCode} player ${name}`);
    const position = positions[index];
    if (!validPositions.has(position)) throw new Error(`Invalid player position for ${teamCode} player ${name}`);
    return { name, number, appearance: { ...appearance, facialHair: 'clean-shaven', ...(knownPlayerLooks[name] || {}) }, position };
  });
}

export const playerRosters = Object.fromEntries(
  Object.entries(rosterData).map(([teamCode, { names, numbers, looks }]) => {
    if (names.length !== numbers.length || names.length !== looks.length) {
      throw new Error(`Incomplete player metadata for ${teamCode}`);
    }

    return [
      teamCode,
      createPlayers(teamCode, names.map((name, index) => [name, numbers[index], looks[index]]), starterPositions[teamCode]),
    ];
  }),
);

export const playerBenches = Object.fromEntries(
  Object.entries(benchData).map(([teamCode, players]) => [teamCode, createPlayers(teamCode, players, benchPositions[teamCode])]),
);

for (const [teamCode, squad] of Object.entries({ ...additionalClubSquads, ...additionalInternationalSquads, ...leagueClubSquads, ...restOfWorldSquads, ...secondDivisionSquads })) {
  const players = createPlayers(teamCode, squad, squad.map((player) => player[3]));
  if (players.length !== 18) throw new Error(`Incomplete squad for ${teamCode}`);
  playerRosters[teamCode] = players.slice(0, 11);
  playerBenches[teamCode] = players.slice(11);
}

// Real international starters for the 29 participating nations added for the
// 48-team World Cup. Existing 18-player national squads remain intact.
const worldCupPositions = ['GK','RB','CB','CB','LB','DM','CM','CM','RW','LW','ST'];
const worldCupReservePositions = ['GK','CB','RB','LB','DM','CM','ST'];
const worldCupComplexions = {
  ALG:'C', AUS:'B', AUT:'B', BIH:'B', CPV:'G', CAN:'B', COD:'G', CIV:'G', CUW:'C', CZE:'B',
  ECU:'C', EGY:'C', GHA:'G', HAI:'G', IRN:'C', IRQ:'D', JOR:'C', KOR:'B', NZL:'B', PAN:'C',
  PAR:'C', QAT:'C', KSA:'C', SCO:'B', RSA:'G', SWE:'B', TUN:'C', TUR:'C', UZB:'C',
};
for (const [code, names] of Object.entries(worldCupSquads)) {
  const reserves = worldCupSubstitutes[code] || [];
  if (names.length !== 11 || reserves.length !== 7 || new Set([...names, ...reserves]).size !== 18) throw new Error(`Incomplete World Cup squad for ${code}`);
  const squad = [...names, ...reserves];
  const baseLook=worldCupComplexions[code]||'C';
  const players = createPlayers(code, squad.map((name, index) => [name, index + 1, baseLook]), [...worldCupPositions, ...worldCupReservePositions]);
  playerRosters[code] = players.slice(0, 11);
  playerBenches[code] = players.slice(11);
}
