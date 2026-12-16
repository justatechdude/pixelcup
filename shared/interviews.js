// Pure builders for career press conferences. Answers carry a tone that feeds XP and fan rapport.
export const TONES = Object.freeze(['confident', 'humble', 'fiery']);

const pick = (list, seed) => list[Math.abs(Math.floor(seed)) % list.length];

function answers(set) {
  return TONES.map((tone) => ({ tone, label: set[tone][0], reply: set[tone][1] }));
}

export function buildPreInterview(ctx) {
  const seed = ctx.season * 17 + ctx.matchday * 5 + ctx.level;
  const rival = ctx.opponent;
  const questions = [];

  questions.push({
    reporter: pick([
      `${rival} are next in the ${ctx.competition}. How are you feeling?`,
      `Big night against ${rival}. What's the mood in the camp?`,
      `${ctx.competition} action against ${rival}. What does it mean to you?`,
    ], seed),
    answers: answers({
      confident: [`We're ready. We'll take all three.`, `Plenty of belief in that dressing room tonight.`],
      humble: [`Respect to ${rival}, we take it one step at a time.`, `A sensible, grounded answer.`],
      fiery: [`They should be worried about us.`, `Spicy! The headline writes itself.`],
    }),
  });

  let second;
  if (ctx.suspended) {
    second = {
      reporter: `You're serving a suspension. How hard is watching from the sidelines?`,
      answers: answers({
        confident: [`I'll be back stronger. The lads can handle it.`, `Calm, collected, back soon.`],
        humble: [`My mistake. I just want to support the team.`, `Taking responsibility, the fans will like that.`],
        fiery: [`The ref got it wrong, and everyone knows it.`, `That one will get replayed all week.`],
      }),
    };
  } else if (ctx.losingRun >= 2) {
    second = {
      reporter: `Two defeats in a row. Is the pressure getting to you?`,
      answers: answers({
        confident: [`Pressure is a privilege. We turn it around today.`, `Brave words with the form you've had.`],
        humble: [`We've not been good enough, and we know it.`, `Honest. The supporters appreciate that.`],
        fiery: [`Judge us in May, not now.`, `The press room goes quiet.`],
      }),
    };
  } else if (ctx.winningRun >= 2) {
    second = {
      reporter: `You've won your last ${ctx.winningRun}. Can the run continue?`,
      answers: answers({
        confident: [`Momentum's ours. Nobody wants to face us.`, `You can feel the swagger.`],
        humble: [`Wins mean nothing if we switch off tonight.`, `Staying level-headed, nice.`],
        fiery: [`Keep the cameras rolling, we're only warming up.`, `The crowd would love that one.`],
      }),
    };
  } else {
    second = {
      reporter: pick([
        `As a ${ctx.role}, what do you bring to the team today?`,
        `Where do you want to improve most this season?`,
        `What would a perfect night look like for you?`,
      ], seed + 1),
      answers: answers({
        confident: [`I'll be the difference-maker out there.`, `Self-belief goes a long way.`],
        humble: [`Just do my job and help the lads.`, `Team first. The coach will be pleased.`],
        fiery: [`Watch me. I've something to prove.`, `You can see the fire in his eyes.`],
      }),
    };
  }
  questions.push(second);
  return { kind: 'pre', title: 'PRE-MATCH PRESS', questions };
}

export function describeResult(ctx) {
  const diff = ctx.goalsFor - ctx.goalsAgainst;
  if (ctx.shootout) return ctx.won ? 'shootoutWin' : 'shootoutLoss';
  if (diff > 0) return diff >= 3 ? 'bigWin' : 'win';
  if (diff < 0) return diff <= -3 ? 'heavyLoss' : 'loss';
  return 'draw';
}

export function buildPostInterview(ctx) {
  const result = describeResult(ctx);
  const rival = ctx.opponent;
  const questions = [];
  const first = {
    win: [`${ctx.goalsFor}-${ctx.goalsAgainst} against ${rival}. Happy with the three points?`, {
      confident: [`That's what we do. Winners win.`, `A swaggering winner's quote.`],
      humble: [`Great team effort. Credit to everyone.`, `Warm applause from the stands.`],
      fiery: [`Anyone who doubted us can eat their words.`, `Cameras flash. That clip is going viral.`],
    }],
    bigWin: [`${ctx.goalsFor}-${ctx.goalsAgainst}! A statement result against ${rival}!`, {
      confident: [`We said we were ready. Now they know.`, `The room erupts.`],
      humble: [`The lads were brilliant. Let's keep the feet on the ground.`, `Classy even in a rout.`],
      fiery: [`That's a message to the whole league.`, `Boldest soundbite of the night.`],
    }],
    draw: [`A ${ctx.goalsFor}-${ctx.goalsAgainst} draw with ${rival}. Point gained or two dropped?`, {
      confident: [`We were the better side. Two points dropped.`, `Fair enough, fans nod along.`],
      humble: [`A point's a point. We move on.`, `Measured and respectful.`],
      fiery: [`Robbed. We should have won by three.`, `Heated! A few reporters scribble furiously.`],
    }],
    loss: [`A ${ctx.goalsFor}-${ctx.goalsAgainst} defeat to ${rival}. What went wrong?`, {
      confident: [`One bad night. We'll bounce back, trust me.`, `Chin up, but a few reporters are unconvinced.`],
      humble: [`We weren't good enough. I take responsibility.`, `Honest answer, the fans respect it.`],
      fiery: [`The referee cost us tonight.`, `Ouch, the press loves a controversy.`],
    }],
    heavyLoss: [`${ctx.goalsFor}-${ctx.goalsAgainst}. That was a hammering. Words?`, {
      confident: [`It was a freak night. We'll be fine.`, `Hard to sell after that scoreline.`],
      humble: [`Embarrassing. We owe the fans an apology.`, `Painful, but sincere.`],
      fiery: [`Don't write us off. This changes nothing.`, `Defiant! They didn't expect that.`],
    }],
    shootoutWin: [`Through on penalties against ${rival}! How do you feel?`, {
      confident: [`Ice in our veins. We never doubted it.`, `Cool as ever.`],
      humble: [`Lucky on the night, but I'll take it.`, `A grateful, humble winner.`],
      fiery: [`We have the nerve, they don't.`, `Spicy, and a little disrespectful.`],
    }],
    shootoutLoss: [`Knocked out on penalties by ${rival}. Heartbreak?`, {
      confident: [`That's football. We'll learn and return.`, `A composed reply.`],
      humble: [`Gutted for the fans. They deserved more.`, `A heartfelt answer.`],
      fiery: [`Penalties are a lottery, and we got robbed.`, `Rattled and raw.`],
    }],
  }[result];
  questions.push({ reporter: first[0], answers: answers(first[1]) });

  let second;
  if (ctx.redCard) {
    second = {
      reporter: `You were sent off tonight. Care to explain?`,
      answers: answers({
        confident: [`I'd do it again. It was for the badge.`, `Strong words for a missed next game.`],
        humble: [`It was a mistake and I apologise to everyone.`, `Fans will forgive you.`],
        fiery: [`The ref has it in for me.`, `A suspension plus a fine is on the way.`],
      }),
    };
  } else if (ctx.goals >= 2) {
    second = {
      reporter: `${ctx.goals} goals from you tonight! Is this the best you've played?`,
      answers: answers({
        confident: [`I'm just getting started.`, `Photographers beg for a pose.`],
        humble: [`The lads made the chances. I just finished them.`, `Team-first, fans love it.`],
        fiery: [`Defenders can't handle me.`, `Mic drop. The room buzzes.`],
      }),
    };
  } else if (ctx.goals === 1) {
    second = {
      reporter: `You got on the scoresheet. How did the goal feel?`,
      answers: answers({
        confident: [`Natural. I always back myself.`, `Calm and clinical, just like the goal.`],
        humble: [`Great delivery from the lads. I just put it in.`, `Gracious in the spotlight.`],
        fiery: [`That's one for the doubters.`, `Pointed and fiery.`],
      }),
    };
  } else if (ctx.role === 'goalkeeper' && ctx.goalsAgainst === 0) {
    second = {
      reporter: `A clean sheet! Was that one of your finest nights?`,
      answers: answers({
        confident: [`Nothing gets past me when I'm in the zone.`, `Gloves up, head high.`],
        humble: [`The back four did all the hard work.`, `Credit shared, team happy.`],
        fiery: [`They can't score against me.`, `Bold, with a smirk.`],
      }),
    };
  } else if (ctx.role === 'defender' && ctx.goalsAgainst === 0) {
    second = {
      reporter: `Another clean sheet at the back. What's the secret?`,
      answers: answers({
        confident: [`Nobody gets past us.`, `The wall stands tall.`],
        humble: [`Communication and hard work.`, `Quiet pride.`],
        fiery: [`Strikers fear us.`, `A little arrogant, a lot of fun.`],
      }),
    };
  } else {
    second = {
      reporter: `Looking ahead. What does ${ctx.nextCompetition} mean for you?`,
      answers: answers({
        confident: [`I'm ready for anything.`, `Eyes forward.`],
        humble: [`One game at a time.`, `Sensible as ever.`],
        fiery: [`Bring on the next one. I'm hungry.`, `The press can feel the energy.`],
      }),
    };
  }
  questions.push(second);
  return { kind: 'post', title: 'POST-MATCH PRESS', questions };
}

// Pre-match boldness raises both the win bonus and the loss penalty.
export function interviewXpBonus(tone, outcome) {
  const table = {
    confident: { win: 10, draw: 2, loss: -6 },
    humble: { win: 4, draw: 3, loss: 2 },
    fiery: { win: 14, draw: 0, loss: -10 },
  };
  return table[tone]?.[outcome] ?? 0;
}

export function fanRapportChange(tone, outcome) {
  const table = {
    win: { confident: 2, humble: 3, fiery: 2 },
    draw: { confident: 1, humble: 2, fiery: -1 },
    loss: { confident: -2, humble: 3, fiery: -4 },
  };
  return table[outcome]?.[tone] ?? 0;
}

export function clampFans(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
