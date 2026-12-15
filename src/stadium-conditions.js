export const stadiumConditions = {
  sunny: { label: 'Sunny', icon: '☀', detail: 'GOLDEN HOUR · 18°C', base: '#378351', stripes: ['#3d9057', '#388953'] },
  cloudy: { label: 'Cloudy', icon: '☁', detail: 'OVERCAST · 14°C', base: '#496f5a', stripes: ['#557e64', '#4d765d'] },
  rain: { label: 'Rain', icon: '☂', detail: 'RAIN · 12°C', base: '#305f4c', stripes: ['#386f55', '#33674e'] },
  snow: { label: 'Snow', icon: '❄', detail: 'SNOW · 0°C', base: '#718e83', stripes: ['#829e90', '#78988a'] },
  night: { label: 'Night', icon: '☾', detail: 'UNDER THE LIGHTS · 10°C', base: '#254d3f', stripes: ['#30634b', '#295942'] },
};

export function drawStadiumPitch(ctx, condition, width, height) {
  const preset = stadiumConditions[condition];
  if (!preset) throw new Error(`Unknown stadium condition: ${condition}`);
  ctx.fillStyle = preset.base;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = preset.stripes[i % 2];
    ctx.fillRect(18 + i * 92, 16, 92, height - 32);
  }
  if (condition === 'snow') {
    ctx.fillStyle = 'rgba(238,247,239,.6)';
    for (let i = 0; i < 48; i++) {
      ctx.fillRect((i * 97) % width, i % 2 ? 15 : height - 18, 8 + (i % 4) * 3, 3);
    }
  }
}

export function drawStadiumWeather(ctx, condition, width, height, elapsed) {
  if (!stadiumConditions[condition]) throw new Error(`Unknown stadium condition: ${condition}`);
  if (condition !== 'rain' && condition !== 'snow') return;
  const rain = condition === 'rain';
  ctx.fillStyle = rain ? 'rgba(201,226,240,.55)' : 'rgba(250,255,255,.85)';
  const count = rain ? 100 : 75;
  const speed = rain ? .28 : .05;
  for (let i = 0; i < count; i++) {
    const x = Math.floor((i * 131 + (rain ? elapsed * .06 : elapsed * .012)) % width);
    const y = Math.floor((i * 83 + elapsed * speed) % height);
    ctx.fillRect(x, y, rain ? 1 : 3, rain ? 8 : 3);
  }
}
