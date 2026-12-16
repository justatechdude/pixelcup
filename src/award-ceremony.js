import { drawCeremonyPresenter, drawFormalPlayer } from './ballon-ceremony.js';

const coachAppearance = { skinTone: '#bd8c68', hairColor: '#3a241c', hairStyle: 'short' };

export function ceremonyLineup(award, records, roster, coach, career, playerIndex) {
  const matches = records.filter((record) => record.season === award.season && record.home === award.winner.team);
  const relevant = matches.filter((record) => award.id?.startsWith('league-champion')
    ? ['LEAGUE', 'ACADEMY LEAGUE', award.name.replace(/ CHAMPION$/, '')].includes(record.competition)
    : record.competition === award.name);
  const record = (relevant.length ? relevant : matches).at(-1);
  if (record?.startingXI?.length === 11 && record.coach) {
    return { players: record.startingXI, coach: record.coach };
  }
  const players = roster.map((player) => ({ name: player.name, appearance: player.appearance }));
  if (record?.player) players[playerIndex] = { name: career.name, appearance: career.appearance };
  return { players, coach };
}

export function drawAwardCeremony(canvas, time, appearance, lineup) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const R = (color, x, y, width, height) => { ctx.fillStyle = color; ctx.fillRect(x, y, width, height); };
  R('#191523', 0, 0, 192, 96); R('#443652', 0, 9, 192, 48); R('#8e7045', 0, 65, 192, 31);
  R('#c8a448', 12, 14, 168, 3); R('#c8a448', 12, 14, 3, 43); R('#c8a448', 177, 14, 3, 43);
  R('#f4d57a', 88, 17, 16, 3); R('#e4b93b', 91, 20, 10, 10); R('#a77824', 94, 30, 4, 6); R('#e4b93b', 89, 36, 14, 3);
  R('#3a3042', 0, 78, 192, 18); R('#d6b85f', 0, 78, 192, 2);
  const formal = (look, x, y, scale, trophy = false) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    drawFormalPlayer(ctx, look, 0, 0, trophy);
    ctx.restore();
  };
  if (lineup) {
    lineup.players.forEach((player, index) => formal(player.appearance, 9 + index * 13, 56, .42));
    formal(coachAppearance, 152, 56, .42);
    drawCeremonyPresenter(ctx, 178, 56, .42);
  } else {
    formal(appearance, 90, 43 - Math.abs(Math.sin(time * 3)) * 2, .65, true);
    drawCeremonyPresenter(ctx, 143, 49, .6);
  }
  const colors = ['#e0b43c', '#f2f0e5', '#d9503f'];
  for (let i = 0; i < 32; i++) R(colors[i % colors.length], (i * 43 + Math.sin(time + i) * 5 + 192) % 192, (time * 15 + i * 19) % 96, 2, 2);
}
