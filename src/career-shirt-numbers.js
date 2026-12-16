export function takenCareerShirtNumbers(squad) {
  return new Set([...squad.starters, ...squad.bench].map((player) => Number(player.number)));
}

export function careerShirtNumber(career, international) {
  return international ? (career.internationalNumber ?? career.number) : career.number;
}

export function renderCareerShirtNumberSelector(squad, currentNumber, international = false) {
  const taken = takenCareerShirtNumbers(squad);
  const conflict = taken.has(currentNumber);
  const field = international ? 'career-international-number' : 'career-number';
  const team = international ? 'national team' : 'club';
  const options = Array.from({ length: 99 }, (_, index) => {
    const number = index + 1;
    return `<option value="${number}"${number === currentNumber ? ' selected' : ''}${taken.has(number) ? ' disabled' : ''}>${number}${taken.has(number) ? ' · IN USE' : ''}</option>`;
  }).join('');
  const message = conflict
    ? `Your ${international ? 'international' : 'saved'} number ${currentNumber} is already in use. Choose an available number${international ? ' before playing internationally' : ''}.`
    : `Numbers already assigned to this ${team} are unavailable.`;
  return `<select data-${field} aria-describedby="${field}-note"${conflict ? ' aria-invalid="true"' : ''}>${options}</select><small id="${field}-note" role="status">${message}</small>`;
}
