// Men's FIFA World Cup 2026 participants. National-kit colors are simplified
// from the countries' official home/away palettes; roster names are current
// international players and may differ from the final match-day squad.
export const worldCupTeams = [
  ['Algeria','ALG','#16834a','#f4f1e8','🇩🇿',4],['Australia','AUS','#e6bf32','#267949','🇦🇺',4],['Austria','AUT','#c9343d','#f4f1e8','🇦🇹',4],
  ['Bosnia and Herzegovina','BIH','#2755a2','#e9d64a','🇧🇦',3],['Cabo Verde','CPV','#254d87','#d83a45','🇨🇻',3],['Canada','CAN','#cf303b','#f4f1e8','🇨🇦',4],
  ['Congo DR','COD','#2863a9','#edbd35','🇨🇩',3],['Côte d’Ivoire','CIV','#e9822d','#f4f1e8','🇨🇮',4],['Curaçao','CUW','#3159a5','#f4f1e8','🇨🇼',3],
  ['Czechia','CZE','#d43842','#28529b','🇨🇿',4],['Ecuador','ECU','#e9c52f','#315395','🇪🇨',4],['Egypt','EGY','#c9303a','#222429','🇪🇬',4],
  ['Ghana','GHA','#d5363e','#f1cb3c','🇬🇭',4],['Haiti','HAI','#2856a0','#d33a43','🇭🇹',3],['IR Iran','IRN','#248253','#d63840','🇮🇷',4],
  ['Iraq','IRQ','#21814d','#f1f1e8','🇮🇶',3],['Jordan','JOR','#d53942','#f2f0e8','🇯🇴',3],['Korea Republic','KOR','#d53440','#2854a2','🇰🇷',4],
  ['New Zealand','NZL','#202126','#f2f0e8','🇳🇿',3],['Panama','PAN','#d53641','#f1f0e8','🇵🇦',3],['Paraguay','PAR','#d1323b','#f2f0e8','🇵🇾',3],
  ['Qatar','QAT','#781d3c','#f1eee6','🇶🇦',3],['Saudi Arabia','KSA','#21814d','#f2f0e8','🇸🇦',3],['Scotland','SCO','#2860a8','#f1f0e8','\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}',4],
  ['South Africa','RSA','#27844d','#f0cf35','🇿🇦',3],['Sweden','SWE','#e9c932','#28569c','🇸🇪',4],['Tunisia','TUN','#d6303a','#f3f0e6','🇹🇳',3],
  ['Türkiye','TUR','#d3313c','#f1eee8','🇹🇷',4],['Uzbekistan','UZB','#2a64a0','#f1f0e8','🇺🇿',3],
];
export const WORLD_CUP_CODES = new Set([...worldCupTeams.map((team) => team[1]), 'USA','BRA','JPN','FRA','ENG','MEX','ESP','ARG','PRT','MAR','BEL','NED','COL','GER','SUI','CRO','SEN','NOR','URU']);

export const worldCupSquads = {
  ALG:['Riyad Mahrez','Mohamed Amoura','Amine Gouiri','Houssem Aouar','Ismaël Bennacer','Ramy Bensebaini','Rayan Aït-Nouri','Youcef Atal','Aïssa Mandi','Anthony Mandrea','Luca Zidane'],
  AUS:['Mathew Ryan','Harry Souttar','Kye Rowles','Aziz Behich','Nathaniel Atkinson','Jackson Irvine','Ajdin Hrustic','Aiden O’Neill','Martin Boyle','Nestory Irankunda','Mitchell Duke'],
  AUT:['Heinz Lindner','David Alaba','Konrad Laimer','Marcel Sabitzer','Christoph Baumgartner','Xaver Schlager','Kevin Danso','Philipp Lienhart','Marko Arnautović','Michael Gregoritsch','Patrick Wimmer'],
  BIH:['Nikola Vasilj','Amar Dedić','Sead Kolašinac','Tarik Muharemović','Jusuf Gazibegović','Amir Hadžiahmetović','Benjamin Tahirović','Haris Hajradinović','Edin Džeko','Ermedin Demirović','Esmir Bajraktarević'],
  CPV:['Vozinha','Roberto Lopes','Logan Costa','Steven Moreira','João Paulo','Jamiro Monteiro','Kenny Rocha Santos','Ryan Mendes','Jovane Cabral','Bebé','Willy Semedo'],
  CAN:['Dayne St. Clair','Alistair Johnston','Moïse Bombito','Derek Cornelius','Alphonso Davies','Stephen Eustáquio','Ismaël Koné','Tajon Buchanan','Jonathan David','Cyle Larin','Liam Millar'],
  COD:['Lionel Mpasi','Aaron Wan-Bissaka','Chancel Mbemba','Axel Tuanzebe','Arthur Masuaku','Samuel Moutoussamy','Noah Sadiki','Théo Bongonda','Yoane Wissa','Cédric Bakambu','Simon Banza'],
  CIV:['Yahia Fofana','Serge Aurier','Odilon Kossounou','Evan Ndicka','Ghislain Konan','Franck Kessié','Ibrahim Sangaré','Seko Fofana','Nicolas Pépé','Sébastien Haller','Simon Adingra'],
  CUW:['Eloy Room','Joshua Brenet','Sherel Floranus','Cuco Martina','Juriën Gaari','Leandro Bacuna','Rangelo Janga','Vurnon Anita','Juninho Bacuna','Kenji Gorré','Tahith Chong'],
  CZE:['Matěj Kovář','Vladimír Coufal','Tomáš Holeš','Ladislav Krejčí','David Jurásek','Tomáš Souček','Lukáš Provod','Pavel Šulc','Adam Hložek','Patrik Schick','Tomáš Chorý'],
  ECU:['Hernán Galíndez','Ángelo Preciado','Piero Hincapié','Willian Pacho','Pervis Estupiñán','Moisés Caicedo','Alan Franco','Carlos Gruezo','Kendry Páez','Enner Valencia','Gonzalo Plata'],
  EGY:['Mohamed El Shenawy','Mohamed Hany','Mohamed Abdelmonem','Yasser Ibrahim','Mohamed Hamdi','Hamdi Fathi','Marwan Attia','Emam Ashour','Mohamed Salah','Omar Marmoush','Mostafa Mohamed'],
  GHA:['Lawrence Ati-Zigi','Alidu Seidu','Mohammed Salisu','Alexander Djiku','Gideon Mensah','Thomas Partey','Mohammed Kudus','Salis Abdul Samed','Antoine Semenyo','Jordan Ayew','Inaki Williams'],
  HAI:['Johny Placide','Carlens Arcus','Ricardo Adé','Derrick Étienne','Martin Expérience','Danley Jean Jacques','Leverton Pierre','Frantzdy Pierrot','Duckens Nazon','Wilde-Donald Guerrier','Fafà Picault'],
  IRN:['Alireza Beiranvand','Sadegh Moharrami','Shoja Khalilzadeh','Morteza Pouraliganji','Milad Mohammadi','Saeid Ezatolahi','Mehdi Ghayedi','Mehdi Taremi','Sardar Azmoun','Ali Gholizadeh','Saman Ghoddos'],
  IRQ:['Jalal Hassan','Hussein Ali','Rebin Sulaka','Zaid Tahseen','Merchas Doski','Amir Al-Ammari','Ibrahim Bayesh','Ali Jasim','Aymen Hussein','Mohanad Ali','Osama Rashid'],
  JOR:['Yazeed Abulaila','Ihsan Haddad','Yazan Al-Arab','Abdallah Nasib','Mohammad Abu Hashish','Nizar Al-Rashdan','Noor Al-Rawabdeh','Mousa Al-Tamari','Ali Olwan','Yazan Al-Naimat','Mahmoud Al-Mardi'],
  KOR:['Jo Hyeon-woo','Kim Moon-hwan','Kim Min-jae','Kim Young-gwon','Seol Young-woo','Hwang In-beom','Lee Kang-in','Lee Jae-sung','Son Heung-min','Hwang Hee-chan','Cho Gue-sung'],
  NZL:['Max Crocombe','Tim Payne','Michael Boxall','Nando Pijnaker','Liberato Cacace','Joe Bell','Marko Stamenic','Sarpreet Singh','Kosta Barbarouses','Chris Wood','Elijah Just'],
  PAN:['Orlando Mosquera','Michael Murillo','Fidel Escobar','Andrés Andrade','Eric Davis','Aníbal Godoy','Adalberto Carrasquilla','José Luis Rodríguez','Édgar Bárcenas','Ismael Díaz','Cecilio Waterman'],
  PAR:['Carlos Coronel','Gustavo Gómez','Omar Alderete','Fabián Balbuena','Junior Alonso','Andrés Cubas','Diego Gómez','Miguel Almirón','Julio Enciso','Alex Arce','Antonio Sanabria'],
  QAT:['Meshaal Barsham','Pedro Miguel','Boualem Khoukhi','Tarek Salman','Homam Ahmed','Assim Madibo','Hassan Al-Haydos','Akram Afif','Abdulaziz Hatem','Almoez Ali','Mohammed Muntari'],
  KSA:['Nawaf Al-Aqidi','Sultan Al-Ghannam','Hassan Tambakti','Ali Al-Bulaihi','Yasir Al-Shahrani','Abdullah Al-Khaibari','Mohamed Kanno','Salem Al-Dawsari','Firas Al-Buraikan','Abdullah Radif','Abdulrahman Ghareeb'],
  SCO:['Angus Gunn','Aaron Hickey','Scott McKenna','Kieran Tierney','Andy Robertson','Billy Gilmour','John McGinn','Scott McTominay','Ryan Christie','Che Adams','Lyndon Dykes'],
  RSA:['Ronwen Williams','Khuliso Mudau','Mothobi Mvala','Siyabonga Ngezana','Aubrey Modiba','Teboho Mokoena','Sphephelo Sithole','Themba Zwane','Percy Tau','Evidence Makgopa','Lyle Foster'],
  SWE:['Robin Olsen','Emil Krafth','Victor Lindelöf','Isak Hien','Ludwig Augustinsson','Hugo Larsson','Jesper Karlström','Dejan Kulusevski','Anthony Elanga','Viktor Gyökeres','Alexander Isak'],
  TUN:['Aymen Dahmen','Wajdi Kechrida','Montassar Talbi','Yassine Meriah','Ali Abdi','Ellyes Skhiri','Aïssa Laïdouni','Hannibal Mejbri','Anis Ben Slimane','Youssef Msakni','Seifeddine Jaziri'],
  TUR:['Altay Bayındır','Zeki Çelik','Merih Demiral','Abdülkerim Bardakcı','Ferdi Kadıoğlu','Hakan Çalhanoğlu','İsmail Yüksek','Arda Güler','Kenan Yıldız','Barış Alper Yılmaz','Kerem Aktürkoğlu'],
  UZB:['Utkir Yusupov','Abduqodir Khusanov','Rustam Ashurmatov','Eldor Shomurodov','Farrukh Sayfiev','Odiljon Hamrobekov','Otabek Shukurov','Jasurbek Yakhshiboev','Abbosbek Fayzullaev','Igor Sergeev','Khojiakbar Alijonov'],
};

// Seven real reserve players for each added men's national side. Positions are
// game-slot estimates; names form a playable bench rather than an official 26.
export const worldCupSubstitutes = {
  ALG:['Alexandre Oukidja','Youcef Belaïli','Baghdad Bounedjah','Islam Slimani','Sofiane Feghouli','Ramiz Zerrouki','Hicham Boudaoui'],
  AUS:['Joe Gauci','Cameron Burgess','Kai Trewin','Connor Metcalfe','Keanu Baccus','Craig Goodwin','Awer Mabil'],
  AUT:['Alexander Schlager','Stefan Posch','Gernot Trauner','Stefan Lainer','Romano Schmid','Florian Grillitsch','Karim Onisiwo'],
  BIH:['Ibrahim Šehić','Anel Ahmedhodžić','Eldar Ćivić','Gojko Cimirot','Rade Krunić','Luka Menalo','Haris Tabaković'],
  CPV:['Dylan Tavares','Diney Borges','Patrick Andrade','Stopira','Garry Rodrigues','Hélder Tavares','Djaniny'],
  CAN:['Maxime Crépeau','Kamal Miller','Richie Laryea','Mathieu Choinière','Liam Fraser','Ali Ahmed','Jacob Shaffelburg'],
  COD:['Timothy Fayulu','Gedeon Kalulu','Rocky Bushiri','Edo Kayembe','Ngal’ayel Mukau','Gaël Kakuta','Meschack Elia'],
  CIV:['Badra Ali Sangaré','Wilfried Singo','Willy Boly','Ousmane Diomande','Jean Michaël Seri','Wilfried Zaha','Christian Kouamé'],
  CUW:['Tyrick Bodak','Kevin Felida','Godfried Roemeratoe','Brandley Kuwas','Gervane Kastaneer','Elson Hooi','Shurandy Sambo'],
  CZE:['Jindřich Staněk','David Zima','Tomáš Černý','Alex Král','Antonín Barák','Václav Černý','Jan Kuchta'],
  ECU:['Alexander Domínguez','Félix Torres','Joel Ordóñez','José Cifuentes','Jhegson Méndez','Ángel Mena','Jeremy Sarmiento'],
  EGY:['Mohamed Abou Gabal','Ahmed Hegazi','Omar Kamal','Zizo','Trezeguet','Ramadan Sobhi','Mohamed Sherif'],
  GHA:['Joseph Wollacott','Tariq Lamptey','Daniel Amartey','Mubarak Wakaso','André Ayew','Osman Bukari','Daniel-Kofi Kyereh'],
  HAI:['Alexandre Pierre','Jean-Kévin Duverne','Garry Bocaly','Bryan Alceus','Alex Christian','Carnejy Antoine','Dany Jean'],
  IRN:['Hossein Hosseini','Ramin Rezaeian','Majid Hosseini','Ehsan Hajsafi','Omid Noorafkan','Ali Karimi','Shahab Zahedi'],
  IRQ:['Fahad Talib','Frans Putros','Saad Natiq','Zidane Iqbal','Bashar Resan','Ahmed Yasin','Ali Adnan'],
  JOR:['Abdallah Al-Fakhouri','Salem Al-Ajalin','Mohammad Abu Zrayq','Baha’ Faisal','Anas Bani Yaseen','Ali Al-Azaizeh','Omar Hani'],
  KOR:['Kim Seung-gyu','Cho Yu-min','Kim Jin-su','Kwon Chang-hoon','Paik Seung-ho','Jeong Woo-yeong','Oh Hyeon-gyu'],
  NZL:['Oliver Sail','Tommy Smith','Bill Tuiloma','Francis de Vries','Matt Garbett','Alex Greive','Ben Waine'],
  PAN:['César Samudio','Eduardo Anderson','César Blackman','Cristian Martínez','Freddy Góndola','José Fajardo','Alfredo Stephens'],
  PAR:['Roberto Fernández','Gustavo Velázquez','Mathías Villasanti','Richard Sánchez','Ramón Sosa','Kaku Romero','Derlis González'],
  QAT:['Saad Al-Sheeb','Bassam Al-Rawi','Abdelkarim Hassan','Karim Boudiaf','Mohammed Waad','Ismail Mohamad','Ahmed Alaaeldin'],
  KSA:['Mohammed Al-Owais','Saud Abdulhamid','Abdullah Madu','Ali Lajami','Abdulelah Al-Malki','Hattan Bahebri','Saleh Al-Shehri'],
  SCO:['Zander Clark','Nathan Patterson','Jack Hendry','Grant Hanley','John Souttar','Lewis Ferguson','Lawrence Shankland'],
  RSA:['Sipho Chaine','Thapelo Morena','Grant Kekana','Mbekezeli Mbokazi','Thapelo Maseko','Mduduzi Mdantsane','Zakhele Lepasa'],
  SWE:['Kristoffer Nordfeldt','Carl Starfelt','Gabriel Gudmundsson','Albin Ekdal','Mattias Svanberg','Viktor Claesson','Emil Forsberg'],
  TUN:['Farouk Ben Mustapha','Dylan Bronn','Ferjani Sassi','Naïm Sliti','Wahbi Khazri','Firas Chaouat','Mohamed Ali Ben Romdhane'],
  TUR:['Uğurcan Çakır','Mert Müldür','Çağlar Söyüncü','Kaan Ayhan','Salih Özcan','Orkun Kökçü','Yusuf Yazıcı'],
  UZB:['Abduvohid Nematov','Sherzod Nasrullaev','Akmal Mozgovoy','Oston Urunov','Sherzod Temirov','Diyor Kholmatov','Jaloliddin Masharipov'],
};

export const worldCupCoaches = {
  ALG:'Vladimir Petković',AUS:'Tony Popovic',AUT:'Ralf Rangnick',BIH:'Sergej Barbarez',CPV:'Bubista',CAN:'Jesse Marsch',COD:'Sébastien Desabre',CIV:'Emerse Faé',CUW:'Dick Advocaat',CZE:'Ivan Hašek',ECU:'Sebastián Beccacece',EGY:'Hossam Hassan',GHA:'Otto Addo',HAI:'Sébastien Migné',IRN:'Amir Ghalenoei',IRQ:'Graham Arnold',JOR:'Jamal Sellami',KOR:'Hong Myung-bo',NZL:'Darren Bazeley',PAN:'Thomas Christiansen',PAR:'Gustavo Alfaro',QAT:'Julen Lopetegui',KSA:'Hervé Renard',SCO:'Steve Clarke',RSA:'Hugo Broos',SWE:'Graham Potter',TUN:'Sami Trabelsi',TUR:'Vincenzo Montella',UZB:'Fabio Cannavaro',
};
