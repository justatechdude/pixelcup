export const ATTRIBUTE_CAP = 99;
export const POINTS_PER_UPGRADE = 2;

export function sanitizeUpgrades(upgrades) {
  const clean = {};
  if (upgrades && typeof upgrades === 'object') {
    for (const [name, count] of Object.entries(upgrades)) {
      if (Number.isInteger(count) && count > 0 && count <= 99) clean[name] = count;
    }
  }
  return clean;
}

export function spentPoints(upgrades) {
  return Object.values(upgrades || {}).reduce((sum, count) => sum + count, 0);
}

// One upgrade point is earned for every level gained after level 1.
export function availablePoints(level, upgrades) {
  return Math.max(0, level - 1 - spentPoints(upgrades));
}

export function attributeValue(base, upgrades, name) {
  return Math.min(ATTRIBUTE_CAP, base + (upgrades?.[name] || 0) * POINTS_PER_UPGRADE);
}

export function upgradeAttribute({ level, upgrades, base, name }) {
  if (availablePoints(level, upgrades) < 1 || attributeValue(base, upgrades, name) >= ATTRIBUTE_CAP) return null;
  return { ...upgrades, [name]: (upgrades?.[name] || 0) + 1 };
}
