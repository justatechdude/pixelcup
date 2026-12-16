export const LOAN_MATCHES = 4;
export const MIN_RATED_MATCHES = 4;

export function averageRating(ratings = []) {
  const valid = ratings.filter((r) => Number.isFinite(r));
  return valid.length ? valid.reduce((a, c) => a + c, 0) / valid.length : null;
}

// Decides whether poor recent form triggers a club decision at a transfer window.
export function evaluateStanding({ ratings = [], onLoan = false }) {
  if (onLoan || ratings.length < MIN_RATED_MATCHES) return null;
  const avg = averageRating(ratings);
  if (avg < 5.2) return { verdict: 'release', avg };
  if (avg < 5.6) return { verdict: 'transfer', avg };
  if (avg < 6.0) return { verdict: 'loan', avg };
  return null;
}

export function pickOffers(names, current, count, rand = Math.random) {
  const pool = names.filter((n) => n !== current);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function buildWindowMeeting({ verdict, avg, window, club }) {
  const rating = avg.toFixed(1);
  const when = window === 'winter' ? 'the winter window' : 'the end of the season';
  const intro = { who: 'COACH', text: `Take a seat. We need to talk about ${when}.` };
  const stats = { who: 'COACH', text: `Your average rating over the last few games is ${rating}. That is not what ${club} needs right now.` };
  const endings = {
    loan: [
      { who: 'COACH', text: 'We still believe in you. I want you out on loan to get minutes and confidence.' },
      { who: 'COACH', text: 'Play well and you come back to us. Three clubs have asked about you.' },
    ],
    transfer: [
      { who: 'COACH', text: 'The club has decided to sell. A move might be the reset your career needs.' },
      { who: 'COACH', text: 'Three clubs have made offers. Choose where you go next.' },
    ],
    release: [
      { who: 'COACH', text: 'The board has decided not to keep you. We are releasing you from your contract.' },
      { who: 'COACH', text: 'It is not the end. Three clubs will give you a trial. Prove them right.' },
    ],
  };
  return [intro, stats, ...endings[verdict]];
}

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

export function isImportantMatch(ctx) {
  return !!(ctx.knockout || ctx.matchday >= 8 || ctx.international || ctx.goals >= 2 || ctx.redCard);
}

// Returns a random post-match story scene, or null when nothing happens.
export function pickCutscene(ctx, rand = Math.random) {
  const important = isImportantMatch(ctx);
  if (!important && rand() > 0.35) return null;
  const name = ctx.name || 'ROOKIE';
  const options = [];
  const add = (weight, scene) => { for (let i = 0; i < weight; i++) options.push(scene); };

  if (ctx.won && (ctx.goals >= 1 || important)) {
    add(3, {
      scene: 'celebrate', title: ctx.knockout ? 'CUP GLORY' : 'CELEBRATION', effect: { fans: 3 },
      lines: [
        { who: 'TEAM', text: ctx.goals >= 2 ? `${name}! ${name}! What a performance!` : 'That is how we do it! Together!' },
        { who: name, text: ctx.goals ? 'I dreamed about nights like this as a kid.' : 'Everyone put their body on the line tonight.' },
      ],
    });
  }
  if (ctx.won) {
    add(2, {
      scene: 'locker', title: 'DRESSING ROOM', effect: { xp: 4 },
      lines: [
        { who: 'CAPTAIN', text: 'Music up! Three points in the bag.' },
        { who: name, text: 'Great team effort. Let us keep it rolling.' },
      ],
    });
    add(2, {
      scene: 'fans', title: 'FAN MEET', effect: { fans: 4 },
      lines: [
        { who: 'FAN', text: `Can you sign my shirt, ${name}?` },
        { who: name, text: 'Of course. Thanks for being so loud tonight!' },
      ],
    });
  }
  if (!ctx.won || ctx.redCard || (ctx.rating != null && ctx.rating < 5.8)) {
    add(4, {
      scene: 'coach', title: 'COACH TALK', effect: { xp: ctx.rating != null && ctx.rating < 5.8 ? 0 : 5 },
      lines: ctx.redCard
        ? [{ who: 'COACH', text: 'That red card cost the team. Keep your head, fight the ball, not the man.' }, { who: name, text: 'You are right, coach. It will not happen again.' }]
        : [{ who: 'COACH', text: ctx.rating != null && ctx.rating < 5.8 ? 'Not your night. Watch the clips and fix it in training.' : 'We will get them next time. Keep your heads up.' }, { who: name, text: 'Understood. I will work harder.' }],
    });
  }
  add(2, {
    scene: 'coach', title: 'COACH TALK', effect: { xp: 5 },
    lines: [
      { who: 'COACH', text: ctx.goals ? 'Smart movement tonight. Keep finding that space.' : 'I liked your work rate. Small details win matches.' },
      { who: name, text: 'Thanks, coach. I want to keep getting better.' },
    ],
  });
  add(2, {
    scene: 'training', title: 'EXTRA TRAINING', effect: { xp: 6 },
    lines: [
      { who: 'COACH', text: 'Stay behind for ten minutes. Cones, passing, finishing.' },
      { who: name, text: 'Let us go. Extra reps make the difference.' },
    ],
  });
  if (ctx.losingRun >= 2) {
    add(4, {
      scene: 'locker', title: 'LOW MOMENT', effect: { fans: -1 },
      lines: [
        { who: 'CAPTAIN', text: 'Heads up, everyone. Rough patch, but we turn it around together.' },
        { who: name, text: 'I will give everything for this shirt.' },
      ],
    });
  }
  return pick(options, rand);
}

export const SQUAD_STATUSES = Object.freeze(['bench', 'rotation', 'starter', 'key']);
export const STATUS_LABELS = Object.freeze({ bench: 'BENCH PLAYER', rotation: 'ROTATION PLAYER', starter: 'STARTER', key: 'KEY PLAYER' });
export const OFFER_RATING = 7.0;

// Moves squad status one step toward what recent form deserves.
export function nextSquadStatus({ status = 'rotation', ratings = [] }) {
  const index = SQUAD_STATUSES.indexOf(status);
  const current = index < 0 ? 1 : index;
  if (ratings.length < 3) return SQUAD_STATUSES[current];
  const avg = averageRating(ratings);
  const target = avg < 5.8 ? 0 : avg < 6.4 ? 1 : avg < 7.0 ? 2 : 3;
  return SQUAD_STATUSES[current + Math.sign(target - current)];
}

export function evaluateOffer({ ratings = [] }) {
  if (ratings.length < MIN_RATED_MATCHES) return null;
  const avg = averageRating(ratings);
  return avg >= OFFER_RATING ? { avg } : null;
}

export function buildStatusMeeting({ from, to, avg, club }) {
  const up = SQUAD_STATUSES.indexOf(to) > SQUAD_STATUSES.indexOf(from);
  const label = STATUS_LABELS[to];
  const rating = avg.toFixed(1);
  const lines = [{ who: 'COACH', text: 'Got a minute? I want to update you on where you stand.' }];
  if (up) {
    lines.push({ who: 'COACH', text: `Your average rating is ${rating}. You have earned a bigger role at ${club}.` });
    lines.push({ who: 'COACH', text: `From now on you are a ${label.toLowerCase()}. Keep it up.` });
  } else {
    lines.push({ who: 'COACH', text: `Your average rating is ${rating}. I have to be honest, you are slipping down the order.` });
    lines.push({ who: 'COACH', text: `For now you are a ${label.toLowerCase()}. Earn your place back in matches.` });
  }
  return lines;
}

export function buildOfferMeeting({ suitor, club, avg, name }) {
  return [
    { who: 'AGENT', text: `${name}, big news. Your ${avg.toFixed(1)} average rating got noticed.` },
    { who: 'AGENT', text: `${suitor} want to sign you as a starter. They have made a formal offer to ${club}.` },
    { who: 'COACH', text: 'It is your call. I would hate to lose you, but I will not stand in your way.' },
  ];
}

export function buildMoveLines({ kind, from, to, name }) {
  const farewell = {
    transfer: `Good luck at ${to}, ${name}. You earned this.`,
    loan: `See you soon, ${name}. Come back stronger.`,
    release: 'No hard feelings. Go and prove them wrong.',
    return: `Great to have you back, ${name}.`,
  }[kind] || `Good luck, ${name}.`;
  return [
    { who: 'TEAMMATE', text: farewell },
    { who: name, text: kind === 'return' ? `Back at ${to}. Time to fight for my place.` : `Leaving ${from} is not easy, but ${to} is the next chapter.` },
  ];
}
