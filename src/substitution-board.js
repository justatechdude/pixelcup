const segments = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
};

export function digitalNumber(number) {
  const value = String(number);
  if (!/^\d{1,2}$/.test(value)) throw new TypeError('Invalid substitution shirt number');
  return value.padStart(2, '0').split('').map((digit) =>
    `<span class="substitution-digit">${'abcdefg'.split('').map((segment) =>
      `<i class="segment segment-${segment}${segments[digit].includes(segment) ? ' lit' : ''}"></i>`
    ).join('')}</span>`
  ).join('');
}
