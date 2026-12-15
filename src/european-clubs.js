// Club selections are based on the 10 December 2026 UEFA ranking, with Juventus in place of Brugge.
export const additionalClubs = [
  { name: 'Inter Milan', code: 'INT', color: '#2355a0', accent: '#181d27', flag: '🇮🇹', stars: 5 },
  { name: 'Liverpool', code: 'LIV', color: '#cc2531', accent: '#f5f1e5', flag: '🏴', stars: 5 },
  { name: 'Borussia Dortmund', code: 'BVB', color: '#f4d535', accent: '#222222', flag: '🇩🇪', stars: 4 },
  { name: 'Bayer Leverkusen', code: 'LEV', color: '#d52e35', accent: '#202020', flag: '🇩🇪', stars: 4 },
  { name: 'Atlético Madrid', code: 'ATM', color: '#d8353c', accent: '#f5f1e5', flag: '🇪🇸', stars: 5 },
  { name: 'Aston Villa', code: 'AVL', color: '#7b294d', accent: '#8ac5e5', flag: '🏴', stars: 4 },
  { name: 'Roma', code: 'ROM', color: '#9c2933', accent: '#e8b44b', flag: '🇮🇹', stars: 4 },
  { name: 'Porto', code: 'POR', color: '#2d59a4', accent: '#f4f2e7', flag: '🇵🇹', stars: 4 },
  { name: 'Benfica', code: 'BEN', color: '#d9343b', accent: '#f4f2e7', flag: '🇵🇹', stars: 4 },
  { name: 'Sporting CP', code: 'SCP', color: '#278452', accent: '#f4f2e7', flag: '🇵🇹', stars: 4 },
  { name: 'Juventus', code: 'JUV', color: '#f2f0e5', accent: '#222222', flag: '🇮🇹', stars: 5 },
  { name: 'Real Betis', code: 'BET', color: '#248956', accent: '#f4f2e7', flag: '🇪🇸', stars: 4 },
  { name: 'Tottenham Hotspur', code: 'TOT', color: '#f2f0e5', accent: '#26375c', flag: '🏴', stars: 4 },
  { name: 'Fiorentina', code: 'FIO', color: '#715096', accent: '#f4f2e7', flag: '🇮🇹', stars: 4 },
];

// Each squad lists eleven starters followed by seven substitutes.
export const additionalClubSquads = {
  INT: [
    ['Josep Martínez',1,'A','GK'],['Pavard',28,'A','RB'],['Akanji',25,'F','CB'],['Bastoni',95,'A','CB'],['Dimarco',32,'A','LB'],['Çalhanoğlu',20,'B','DM'],['Barella',23,'A','CM'],['Mkhitaryan',22,'B','CM'],['Luis Henrique',11,'F','RW'],['Thuram',9,'F','ST'],['Lautaro Martínez',10,'B','ST'],
    ['Ivan Provedel',49,'A','GK'],['John Stones',6,'A','CB'],['Carlos Augusto',30,'B','LB'],['Yann Bisseck',31,'F','CB'],['Piotr Zieliński',7,'A','CM'],['Curtis Jones',21,'F','CM'],['Pio Esposito',94,'A','ST'],
  ],
  LIV: [
    ['Alisson',1,'B','GK'],['Frimpong',30,'F','RB'],['Van Dijk',4,'F','CB'],['Jacquet',5,'F','CB'],['Kerkez',6,'A','LB'],['Gravenberch',38,'F','DM'],['Mac Allister',10,'A','CM'],['Szoboszlai',8,'A','CM'],['Wirtz',7,'A','AM'],['Gakpo',18,'F','LW'],['Isak',9,'F','ST'],
    ['Mamardashvili',25,'B','GK'],['Joe Gomez',2,'F','CB'],['Conor Bradley',12,'A','RB'],['Ronald Araújo',33,'F','CB'],['Trey Nyoni',42,'F','CM'],['Hugo Ekitiké',22,'F','ST'],['Bradley Barcola',29,'F','LW'],
  ],
  BVB: [
    ['Kobel',1,'A','GK'],['Ryerson',26,'A','RB'],['Anton',3,'A','CB'],['Schlotterbeck',4,'A','CB'],['Bensebaini',5,'B','LB'],['Nmecha',8,'F','DM'],['Jobe Bellingham',7,'F','CM'],['Sabitzer',20,'A','CM'],['Nwaneri',18,'F','AM'],['Beier',14,'A','LW'],['Guirassy',9,'F','ST'],
    ['Patrick Drewes',30,'A','GK'],['Emre Can',23,'B','CB'],['Daniel Svensson',24,'A','LB'],['Joey Veerman',25,'A','CM'],['Carney Chukwuemeka',17,'F','AM'],['Konstantinos Karetsas',19,'A','AM'],['Fábio Silva',21,'A','ST'],
  ],
  LEV: [
    ['Flekken',1,'A','GK'],['Doué',20,'F','RB'],['Quansah',4,'F','CB'],['Tapsoba',12,'F','CB'],['Gutiérrez',3,'A','LB'],['Andrich',8,'A','DM'],['Aleix García',24,'A','CM'],['Tillman',10,'F','AM'],['Maza',30,'B','AM'],['Diaby',19,'F','LW'],['Schick',14,'A','ST'],
    ['Janis Blaswich',28,'A','GK'],['Facundo Medina',2,'B','CB'],['Loïc Badé',5,'F','CB'],['Lucas Vázquez',17,'A','RB'],['Equi Fernández',6,'B','CM'],['Nathan Tella',23,'F','RW'],['Victor Boniface',22,'F','ST'],
  ],
  ATM: [
    ['Oblak',13,'A','GK'],['Pubill',18,'A','RB'],['Romero',21,'B','CB'],['Hancko',17,'A','CB'],['Grimaldo',22,'A','LB'],['Hjulmand',23,'A','DM'],['Barrios',8,'A','CM'],['Llorente',14,'A','CM'],['Baena',10,'A','AM'],['Lookman',11,'F','LW'],['Julián Alvarez',19,'B','ST'],
    ['Juan Musso',1,'A','GK'],['Robin Le Normand',24,'A','CB'],['Johnny Cardoso',5,'B','DM'],['Koke',6,'A','CM'],['Lee Kang-in',7,'B','AM'],['Alexander Sørloth',9,'A','ST'],['Jonathan David',15,'F','ST'],
  ],
  AVL: [
    ['Suzuki',1,'B','GK'],['Cash',2,'A','RB'],['Harwood-Bellis',4,'A','CB'],['Pau Torres',14,'A','CB'],['Maatsen',22,'F','LB'],['Kamara',8,'F','DM'],['Onana',24,'F','CM'],['McGinn',7,'A','CM'],['Buendía',10,'B','AM'],['Garnacho',17,'A','LW'],['Nicolas Jackson',11,'F','ST'],
    ['Marco Bizot',40,'A','GK'],['Tyrone Mings',5,'F','CB'],['Matteo Ruggeri',13,'A','LB'],['Aaron Wan-Bissaka',29,'F','RB'],['Leon Goretzka',27,'A','CM'],['João Gomes',35,'F','CM'],['Tammy Abraham',18,'F','ST'],
  ],
  ROM: [
    ['Svilar',99,'A','GK'],['Rensch',2,'F','RB'],['Mancini',23,'A','CB'],['Ndicka',5,'F','CB'],['Hermoso',22,'A','LB'],['Cristante',4,'A','DM'],['Koné',17,'F','CM'],['Pisilli',61,'A','CM'],['Dybala',21,'A','AM'],['Soulé',18,'B','RW'],['Castro',9,'B','ST'],
    ['Pierluigi Gollini',95,'A','GK'],['Koulierakis',3,'A','CB'],['Nahuel Molina',20,'B','RB'],['Leonardo Balerdi',26,'B','CB'],['Lorenzo Pellegrini',7,'A','CM'],['Rodrigo Mora',86,'A','AM'],['Donyell Malen',14,'F','ST'],
  ],
  POR: [
    ['Diogo Costa',99,'A','GK'],['Alberto Costa',20,'A','RB'],['Kiwior',4,'A','CB'],['Bednarek',5,'A','CB'],['Moura',74,'B','LB'],['Varela',22,'B','DM'],['Hwang In-beom',16,'B','CM'],['Gabri Veiga',10,'A','AM'],['Pepê',11,'F','RW'],['William Gomes',7,'F','LW'],['Samu Aghehowa',9,'F','ST'],
    ['Cláudio Ramos',14,'A','GK'],['Nehuén Pérez',18,'B','CB'],['Zaidu Sanusi',12,'F','LB'],['Martim Fernandes',52,'A','RB'],['Seko Fofana',42,'F','CM'],['André Silva',19,'A','ST'],['Santiago Giménez',29,'B','ST'],
  ],
  BEN: [
    ['Trubin',1,'A','GK'],['Bah',6,'F','RB'],['Lenglet',2,'A','CB'],['Circati',3,'A','CB'],['Dahl',26,'A','LB'],['Palhinha',36,'A','DM'],['Aursnes',8,'A','CM'],['Sudakov',10,'A','AM'],['Lukébakio',11,'F','RW'],['Schjelderup',21,'A','LW'],['Pavlidis',14,'A','ST'],
    ['Samuel Soares',24,'A','GK'],['Tomás Araújo',44,'A','CB'],['El Karouani',34,'B','LB'],['Manu Silva',16,'A','CM'],['Leandro Barreiro',18,'A','CM'],['Rafa Silva',27,'A','AM'],['Jhon Durán',22,'F','ST'],
  ],
  SCP: [
    ['Rui Silva',1,'A','GK'],['Vagiannidis',13,'A','RB'],['Debast',6,'A','CB'],['Inácio',25,'A','CB'],['Nuno Santos',11,'A','LB'],['Altimira',5,'A','DM'],['Zalazar',17,'A','CM'],['Pedro Lima',21,'B','CM'],['Catamo',10,'F','RW'],['Maxi Araújo',20,'B','LW'],['Luis Suárez',97,'B','ST'],
    ['Diego Callai',41,'A','GK'],['Ousmane Diomande',26,'F','CB'],['Iván Fresneda',22,'A','RB'],['João Simões',8,'A','CM'],['Giorgi Kochorashvili',14,'A','CM'],['Fotis Ioannidis',7,'A','ST'],['Rafael Nel',9,'F','ST'],
  ],
  JUV: [
    ['Vicario',25,'A','GK'],['Çelik',2,'B','RB'],['Bremer',3,'F','CB'],['Kalulu',15,'F','CB'],['Cambiaso',20,'A','LB'],['Locatelli',5,'A','DM'],['McKennie',22,'F','CM'],['Koopmeiners',8,'A','CM'],['Conceição',7,'B','RW'],['Yıldız',10,'B','LW'],['Kolo Muani',9,'F','ST'],
    ['Kamil Grabara',1,'A','GK'],['Federico Gatti',4,'A','CB'],['Lloyd Kelly',6,'F','CB'],['Juan Cabal',32,'B','LB'],['Douglas Luiz',12,'F','CM'],['Pape Matar Sarr',29,'F','CM'],['Nick Woltemade',27,'A','ST'],
  ],
  BET: [
    ['Valles',1,'A','GK'],['Bellerín',2,'A','RB'],['Bartra',5,'A','CB'],['Natan',4,'F','CB'],['Firpo',23,'F','LB'],['Roca',21,'A','DM'],['Lo Celso',20,'A','CM'],['Fornals',8,'A','CM'],['Isco',22,'A','AM'],['Antony',7,'F','RW'],['Cucho Hernández',9,'B','ST'],
    ['Diego Conde',13,'A','GK'],['Diego Llorente',3,'A','CB'],['Fran García',11,'A','LB'],['Dani Ceballos',25,'A','CM'],['Rodrigo Riquelme',17,'A','AM'],['Abde Ezzalzouli',10,'B','LW'],['Troy Parrott',19,'A','ST'],
  ],
  TOT: [
    ['Kinsky',31,'A','GK'],['Porro',23,'A','RB'],['Van de Ven',37,'A','CB'],['Van Hecke',6,'A','CB'],['Udogie',13,'F','LB'],['Tonali',16,'A','DM'],['Gallagher',8,'A','CM'],['Maddison',10,'A','AM'],['Kudus',20,'F','RW'],['Simons',7,'F','LW'],['Solanke',19,'F','ST'],
    ['Martin Dúbravka',39,'A','GK'],['Andy Robertson',3,'A','LB'],['Tosin Adarabioyo',4,'F','CB'],['Archie Gray',14,'A','CM'],['Lucas Bergvall',15,'A','CM'],['Mathys Tel',11,'F','ST'],['Omar Marmoush',22,'B','ST'],
  ],
  FIO: [
    ['De Gea',43,'A','GK'],['Dodô',2,'F','RB'],['Drăgușin',3,'A','CB'],['Ranieri',6,'A','CB'],['Parisi',65,'A','LB'],['Ndour',27,'F','DM'],['Fagioli',44,'A','CM'],['Mandragora',8,'A','CM'],['Pedro Gonçalves',28,'A','AM'],['Gudmundsson',11,'A','LW'],['Kean',9,'F','ST'],
    ['Luca Lezzerini',19,'A','GK'],['Marin Pongračić',5,'A','CB'],['João Mário',17,'A','RB'],['Marco Brescianini',4,'A','CM'],['Franco Mastantuono',30,'A','AM'],['Wilfried Gnonto',29,'F','LW'],['Mateo Pellegrino',32,'A','ST'],
  ],
};
