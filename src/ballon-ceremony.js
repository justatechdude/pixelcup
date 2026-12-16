import { drawPlayerSprite } from './player-sprite.js';

export function drawFormalPlayer(ctx, appearance, x, y, holdingTrophy = false) {
  const R = (color, dx, dy, width, height) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + dx, y + dy, width, height);
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.5, 1.5);
  ctx.beginPath();
  ctx.rect(-8, -18, 16, 16);
  ctx.clip();
  drawPlayerSprite(ctx, { appearance, color: '#15151b', accent: '#ffffff', number: '', keeper: false }, 0, 0);
  ctx.restore();

  R('#30251f', -4, -7, 2, 1);
  R('#30251f', 2, -7, 2, 1);
  R('#704c3c', -2, -4, 4, 1);
  R('#111218', -11, 0, 22, 30);
  R('#20212a', -14, 3, 5, 24);
  R('#20212a', 9, 3, 5, 24);
  R('#0c0d12', -9, 29, 8, 24);
  R('#0c0d12', 1, 29, 8, 24);
  R('#050609', -11, 52, 10, 3);
  R('#050609', 1, 52, 10, 3);
  R('#f1ece2', -4, 0, 8, 14);
  R('#ffffff', -3, 0, 6, 6);
  R('#0a0a0c', -4, 3, 3, 2);
  R('#0a0a0c', 1, 3, 3, 2);
  R('#393941', -9, 1, 3, 14);
  R('#393941', 6, 1, 3, 14);
  if (!holdingTrophy) {
    R(appearance.skinTone, -14, 25, 4, 4);
    R(appearance.skinTone, 10, 25, 4, 4);
  }

  if (holdingTrophy) {
    R('#947225', -8, 29, 16, 4);
    R('#e4bf58', -7, 27, 14, 3);
    R('#ad832c', -3, 24, 6, 4);
    ctx.fillStyle = '#d5a533';
    ctx.beginPath();
    ctx.arc(x, y + 18, 8, 0, Math.PI * 2);
    ctx.fill();
    R('#f7d776', -5, 12, 4, 3);
    R('#8e671d', -3, 17, 6, 2);
    R('#8e671d', 2, 20, 3, 3);
    R('#f0c95d', -6, 21, 3, 2);
    R('#20212a', -11, 23, 4, 6);
    R('#20212a', 7, 23, 4, 6);
    R(appearance.skinTone, -10, 27, 4, 4);
    R(appearance.skinTone, 6, 27, 4, 4);
  }
}

export function drawCeremonyPresenter(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawFormalPlayer(ctx, { skinTone: '#7a4a35', hairColor: '#2b1b14', hairStyle: 'short' }, 0, 0);
  ctx.fillStyle = '#7a4a35'; ctx.fillRect(8, 14, 8, 4);
  ctx.fillStyle = '#222222'; ctx.fillRect(13, 6, 3, 10);
  ctx.fillStyle = '#d9503f'; ctx.fillRect(12, 4, 5, 4);
  ctx.restore();
}

export function drawBallonCeremony(canvas, frame, playerAppearance, time) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const R = (color, x, y, width, height) => { ctx.fillStyle = color; ctx.fillRect(x, y, width, height); };
  const winner = frame.rank === 1;
  R('#11121c', 0, 0, 192, 120);
  R('#241c23', 0, 0, 116, 100);
  R('#35252a', 10, 0, 5, 100);
  R('#644633', 16, 0, 3, 100);
  R('#332631', 30, 0, 3, 100);
  R('#795b35', 47, 0, 2, 100);
  R('#282638', 120, 0, 72, 100);
  R('#354057', 164, 0, 28, 100);
  R('#181419', 0, 98, 192, 22);
  R('#6b543b', 0, 98, 192, 3);
  R('#353036', 0, 115, 192, 1);
  ctx.strokeStyle = '#8f6c37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(24, 31, 31, -.9, 1.1);
  ctx.stroke();
  ctx.strokeStyle = '#b9914b';
  ctx.beginPath();
  ctx.arc(24, 31, 25, -.9, 1.1);
  ctx.stroke();
  for (let i = 0; i < 32; i++) {
    const x = 68 + (i * 37) % 120, y = (i * 29) % 85;
    const brightness = Math.sin(time * 2 + i) > .3;
    R(brightness ? '#f5d894' : '#70533d', x, y, brightness ? 2 : 1, brightness ? 2 : 1);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d7bc7a';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('BALLON', 10, 68);
  ctx.fillText("D'OR", 10, 79);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#f6e8be';
  ctx.fillText(String(frame.rank).padStart(2, '0'), 10, 105);
  drawCeremonyPresenter(ctx, 75, 71, .48);
  drawFormalPlayer(ctx, winner ? playerAppearance : frame.appearance, 126, 43, winner);
  if (winner && Math.sin(time * 4) > .97) {
    ctx.globalAlpha = .22;
    R('#fff9dc', 0, 0, 192, 120);
    ctx.globalAlpha = 1;
  }
}
