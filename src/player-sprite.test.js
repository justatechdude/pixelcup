import test from 'node:test';
import assert from 'node:assert/strict';
import { careerHairStyles, drawPlayerSprite, selectGoalkeeperKits } from './player-sprite.js';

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

test('all twenty career hairstyles have distinct shapes, including a bald option', () => {
  const player = {
    appearance: { skinTone: '#123456', hairColor: '#abcdef' },
    color: '#112233', accent: '#ffffff', number: '42', keeper: false,
  };
  assert.equal(careerHairStyles.length, 20);
  const shapes = careerHairStyles.map((hairStyle) =>
    renderSprite({ ...player, appearance: { ...player.appearance, hairStyle } })
      .filter(([type, color]) => type === 'fill' && color === player.appearance.hairColor));
  assert.equal(new Set(shapes.map(JSON.stringify)).size, 20);
  assert.deepEqual(shapes[careerHairStyles.indexOf('bald')], []);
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
