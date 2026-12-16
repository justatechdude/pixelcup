import test from 'node:test';
import assert from 'node:assert/strict';
import { careerFacialHairStyles, careerHairStyles, drawPlayerSprite, selectGoalkeeperKits } from './player-sprite.js';

function renderSprite(player) {
  const operations = [];
  const ctx = {
    fillRect(...args) { operations.push(['fill', this.fillStyle, ...args]); },
    strokeRect(...args) { operations.push(['stroke', this.strokeStyle, ...args]); },
    fillText(...args) { operations.push(['text', this.fillStyle, ...args]); },
  };
  drawPlayerSprite(ctx, player, 26, 25);
  return operations;
}

function renderedPixels(operations) {
  const pixels = new Map();
  for (const [type, color, x, y, width, height] of operations) {
    if (type !== 'fill') continue;
    for (let px = x; px < x + width; px++) {
      for (let py = y; py < y + height; py++) pixels.set(`${px},${py}`, color);
    }
  }
  return pixels;
}

test('player sprite reflects appearance, shirt number, and goalkeeper position', () => {
  const player = {
    appearance: { skinTone: '#123456', hairColor: '#abcdef', hairStyle: 'short' },
    color: '#112233', accent: '#ffffff', number: '42', keeper: false,
  };
  const sprite = renderSprite(player);
  assert.ok(sprite.some(([type, color]) => type === 'fill' && color === '#123456'));
  assert.ok(sprite.some(([type, color]) => type === 'fill' && color === '#abcdef'));
  assert.ok(sprite.some(([type, , text]) => type === 'text' && text === '42'));
  assert.notDeepEqual(renderSprite({ ...player, appearance: { ...player.appearance, hairStyle: 'braids' } }), sprite);
  assert.ok(renderSprite({ ...player, keeper: true }).some(([type]) => type === 'stroke'));
});

test('all thirty career hairstyles have distinct visible shapes, including a bald option', () => {
  const player = {
    appearance: { skinTone: '#123456', hairColor: '#abcdef' },
    color: '#112233', accent: '#ffffff', number: '42', keeper: false,
  };
  assert.equal(careerHairStyles.length, 30);
  const shapes = careerHairStyles.map((hairStyle) =>
    [...renderedPixels(renderSprite({ ...player, appearance: { ...player.appearance, hairStyle } }))]
      .filter(([, color]) => color === player.appearance.hairColor).map(([point]) => point).sort());
  assert.equal(new Set(shapes.map(JSON.stringify)).size, 30);
  assert.deepEqual(shapes[careerHairStyles.indexOf('bald')], []);
});

test('facial hair remains visible and distinct at the bottom of the face', () => {
  const player = {
    appearance: { skinTone: '#123456', hairColor: '#abcdef', hairStyle: 'bald', facialHair: 'clean-shaven' },
    color: '#112233', accent: '#ffffff', number: '42', keeper: false,
  };
  const clean = renderedPixels(renderSprite(player));
  const shapes = careerFacialHairStyles.filter((style) => style !== 'clean-shaven').map((facialHair) => {
    const pixels = renderedPixels(renderSprite({ ...player, appearance: { ...player.appearance, facialHair } }));
    const changed = [...pixels].filter(([point, color]) => clean.get(point) !== color);
    assert.ok(changed.length, `${facialHair} must remain visible`);
    assert.ok(changed.every(([point]) => {
      const [x, y] = point.split(',').map(Number);
      return x >= 22 && x <= 29 && y >= 20 && y <= 22;
    }), `${facialHair} must stay on the lower face`);
    return changed.map(([point]) => point).sort();
  });
  assert.equal(new Set(shapes.map(JSON.stringify)).size, shapes.length);
});

test('goalkeeper kits differ from both teams and each other, even with yellow and green teams', () => {
  const homeColor = '#f3ce4d', awayColor = '#2d9162';
  const kits = selectGoalkeeperKits(homeColor, awayColor);
  const distance = (a, b) => [1, 3, 5].reduce((sum, index) =>
    sum + (parseInt(a.slice(index, index + 2), 16) - parseInt(b.slice(index, index + 2), 16)) ** 2, 0);
  for (const kit of kits) {
    assert.ok(distance(kit, homeColor) > 10000);
    assert.ok(distance(kit, awayColor) > 10000);
  }
  assert.ok(distance(kits[0], kits[1]) > 10000);
  const player = {
    appearance: { skinTone: '#123456', hairColor: '#abcdef', hairStyle: 'short' },
    color: homeColor, accent: '#ffffff', number: '1', keeper: true, goalkeeperKit: kits[0],
  };
  assert.ok(renderSprite(player).some(([type, color, , , width, height]) =>
    type === 'fill' && color === kits[0] && width === 14 && height === 12));
  assert.ok(renderSprite({ ...player, keeper: false }).some(([type, color, , , width, height]) =>
    type === 'fill' && color === homeColor && width === 14 && height === 12));
});
