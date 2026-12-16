export const careerHairStyles = [
  'short', 'fade', 'curls', 'braids', 'long', 'ponytail', 'shaved',
  'dreads', 'freeforms', 'wolf-cut', 'bald', 'afro', 'twists', 'cornrows',
  'buzz-cut', 'mohawk', 'undercut', 'side-part', 'bun', 'bob',
  'high-top', 'flat-top', 'faux-hawk', 'pompadour', 'quiff', 'spiky',
  'fringe', 'curtains', 'box-braids', 'space-buns',
];
export const careerFacialHairStyles = [
  'clean-shaven','stubble','light-stubble','short-beard','full-beard','goatee',
  'mustache','chevron','handlebar','van-dyke','chin-strap',
];

const goalkeeperColors = ['#f6d94a', '#b86ae6', '#f16da4', '#f48636', '#58cddd', '#75dc72'];

function colorDistance(a, b) {
  const channels = (color) => [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
  const first = channels(a), second = channels(b);
  return first.reduce((distance, value, index) => distance + (value - second[index]) ** 2, 0);
}

export function selectGoalkeeperKits(homeColor, awayColor = homeColor) {
  const avoid = [homeColor, awayColor, '#3d9057'];
  const choose = () => {
    const color = goalkeeperColors.reduce((best, candidate) => {
      const score = Math.min(...avoid.map((other) => colorDistance(candidate, other)));
      return score > best.score ? { color: candidate, score } : best;
    }, { color: goalkeeperColors[0], score: -1 }).color;
    avoid.push(color);
    return color;
  };
  return [choose(), choose()];
}

export function drawPlayerSprite(ctx, player, x, y) {
  const isKeeper = player.keeper;
  ctx.fillStyle='#131916';ctx.fillRect(x-6,y+10,12,4);ctx.fillStyle=player.appearance.skinTone;ctx.fillRect(x-4,y-9,8,7);
  ctx.fillStyle=player.appearance.hairColor;
  if(player.appearance.hairStyle==='curls'){ctx.fillRect(x-4,y-11,8,3);ctx.fillRect(x-3,y-12,2,2);ctx.fillRect(x+1,y-12,2,2);}
  else if(player.appearance.hairStyle==='ponytail'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x+3,y-8,2,5);}
  else if(player.appearance.hairStyle==='long'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-4,y-9,2,7);ctx.fillRect(x+2,y-9,2,7);}
  else if(player.appearance.hairStyle==='braids'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-5,y-8,2,7);ctx.fillRect(x+3,y-8,2,7);}
  else if(player.appearance.hairStyle==='fade'){ctx.fillRect(x-4,y-10,8,2);ctx.fillRect(x-4,y-8,1,1);ctx.fillRect(x+3,y-8,1,1);}
  else if(player.appearance.hairStyle==='shaved'){ctx.fillRect(x-4,y-10,8,1);}
  else if(player.appearance.hairStyle==='dreads'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-5,y-9,2,9);ctx.fillRect(x-2,y-10,2,4);ctx.fillRect(x+3,y-9,2,9);}
  else if(player.appearance.hairStyle==='freeforms'){ctx.fillRect(x-5,y-12,10,3);ctx.fillRect(x-5,y-15,2,4);ctx.fillRect(x-2,y-16,2,5);ctx.fillRect(x+1,y-14,2,3);ctx.fillRect(x+4,y-15,2,6);ctx.fillRect(x-6,y-9,2,5);ctx.fillRect(x+4,y-9,2,6);}
  else if(player.appearance.hairStyle==='wolf-cut'){ctx.fillRect(x-5,y-12,10,3);ctx.fillRect(x-5,y-9,2,5);ctx.fillRect(x+3,y-9,2,7);ctx.fillRect(x-3,y-9,3,2);ctx.fillRect(x+1,y-13,3,2);}
  else if(player.appearance.hairStyle==='afro'){ctx.fillRect(x-5,y-13,10,4);ctx.fillRect(x-4,y-15,8,2);ctx.fillRect(x-6,y-11,2,4);ctx.fillRect(x+4,y-11,2,4);}
  else if(player.appearance.hairStyle==='twists'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-5,y-9,2,5);ctx.fillRect(x+3,y-9,2,5);ctx.fillRect(x-3,y-13,2,2);ctx.fillRect(x+1,y-13,2,2);}
  else if(player.appearance.hairStyle==='cornrows'){ctx.fillRect(x-4,y-10,8,1);ctx.fillRect(x-4,y-9,1,2);ctx.fillRect(x-1,y-9,1,2);ctx.fillRect(x+2,y-9,1,2);ctx.fillRect(x+3,y-9,1,2);}
  else if(player.appearance.hairStyle==='buzz-cut'){ctx.fillRect(x-4,y-10,8,1);ctx.fillRect(x-3,y-9,1,1);ctx.fillRect(x,y-9,1,1);ctx.fillRect(x+3,y-9,1,1);}
  else if(player.appearance.hairStyle==='mohawk'){ctx.fillRect(x-2,y-14,4,5);ctx.fillRect(x-3,y-11,6,2);}
  else if(player.appearance.hairStyle==='undercut'){ctx.fillRect(x-3,y-13,7,3);ctx.fillRect(x-4,y-10,8,1);ctx.fillRect(x-4,y-9,1,1);}
  else if(player.appearance.hairStyle==='side-part'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-4,y-9,3,2);ctx.fillRect(x+1,y-9,3,1);}
  else if(player.appearance.hairStyle==='bun'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x+2,y-14,4,4);ctx.fillRect(x-4,y-9,1,2);}
  else if(player.appearance.hairStyle==='bob'){ctx.fillRect(x-5,y-11,10,2);ctx.fillRect(x-5,y-9,2,5);ctx.fillRect(x+3,y-9,2,5);ctx.fillRect(x-3,y-9,2,1);}
  else if(player.appearance.hairStyle==='high-top'){ctx.fillRect(x-4,y-15,8,6);ctx.fillRect(x-3,y-16,6,1);}
  else if(player.appearance.hairStyle==='flat-top'){ctx.fillRect(x-5,y-14,10,5);ctx.fillRect(x-4,y-15,8,1);}
  else if(player.appearance.hairStyle==='faux-hawk'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-2,y-14,4,3);ctx.fillRect(x-1,y-16,2,2);}
  else if(player.appearance.hairStyle==='pompadour'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-3,y-15,7,3);ctx.fillRect(x-1,y-16,5,1);}
  else if(player.appearance.hairStyle==='quiff'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-3,y-14,6,3);ctx.fillRect(x+1,y-16,3,2);}
  else if(player.appearance.hairStyle==='spiky'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-4,y-14,2,3);ctx.fillRect(x-1,y-16,2,5);ctx.fillRect(x+2,y-13,2,2);}
  else if(player.appearance.hairStyle==='fringe'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-4,y-9,6,2);ctx.fillRect(x+3,y-9,1,1);}
  else if(player.appearance.hairStyle==='curtains'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-4,y-9,3,3);ctx.fillRect(x+1,y-9,3,3);}
  else if(player.appearance.hairStyle==='box-braids'){ctx.fillRect(x-4,y-12,8,3);ctx.fillRect(x-5,y-9,2,7);ctx.fillRect(x-2,y-9,1,4);ctx.fillRect(x+1,y-9,1,5);ctx.fillRect(x+3,y-9,2,7);}
  else if(player.appearance.hairStyle==='space-buns'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-6,y-15,4,4);ctx.fillRect(x+2,y-15,4,4);}
  else if(player.appearance.hairStyle!=='bald'){ctx.fillRect(x-4,y-11,8,2);ctx.fillRect(x-4,y-9,1,2);ctx.fillRect(x+3,y-9,1,2);}
  const facialHair=player.appearance.facialHair||'clean-shaven';
  ctx.fillStyle=player.appearance.hairColor;
  if(facialHair==='stubble'){ctx.fillRect(x-3,y-4,1,1);ctx.fillRect(x+2,y-4,1,1);ctx.fillRect(x-2,y-3,1,1);ctx.fillRect(x,y-3,1,1);ctx.fillRect(x+2,y-3,1,1);}
  else if(facialHair==='light-stubble'){ctx.fillRect(x-3,y-4,1,1);ctx.fillRect(x-2,y-3,1,1);ctx.fillRect(x+1,y-3,1,1);}
  else if(facialHair==='short-beard'){ctx.fillRect(x-4,y-5,1,2);ctx.fillRect(x+3,y-5,1,2);ctx.fillRect(x-3,y-4,6,2);}
  else if(facialHair==='full-beard'){ctx.fillRect(x-4,y-5,8,2);ctx.fillRect(x-3,y-3,6,1);}
  else if(facialHair==='goatee'){ctx.fillRect(x-2,y-5,4,1);ctx.fillRect(x-1,y-3,2,1);}
  else if(facialHair==='mustache'){ctx.fillRect(x-2,y-4,4,1);}
  else if(facialHair==='chevron'){ctx.fillRect(x-3,y-5,6,1);ctx.fillRect(x-2,y-4,4,1);}
  else if(facialHair==='handlebar'){ctx.fillRect(x-3,y-4,6,1);ctx.fillRect(x-4,y-5,1,1);ctx.fillRect(x+3,y-5,1,1);}
  else if(facialHair==='van-dyke'){ctx.fillRect(x-3,y-5,2,1);ctx.fillRect(x+1,y-5,2,1);ctx.fillRect(x-1,y-3,2,1);}
  else if(facialHair==='chin-strap'){ctx.fillRect(x-4,y-5,1,2);ctx.fillRect(x+3,y-5,1,2);ctx.fillRect(x-3,y-3,6,1);}
  const shirtColor=isKeeper?(player.goalkeeperKit || selectGoalkeeperKits(player.color)[0]):player.color;
  const trimColor=isKeeper?'#242c2b':player.accent;
  ctx.fillStyle=shirtColor;ctx.fillRect(x-7,y-2,14,12);ctx.fillRect(x-9,y+1,3,6);ctx.fillRect(x+6,y+1,3,6);
  ctx.fillStyle=trimColor;
  const pattern=player.kitPattern||'solid';
  if(pattern==='vertical-stripes'){[-5,-1,3].forEach((offset)=>ctx.fillRect(x+offset,y-2,2,12));}
  else if(pattern==='pinstripes'){[-5,-2,1,4].forEach((offset)=>ctx.fillRect(x+offset,y-2,1,12));}
  else if(pattern==='hoops'){[0,4,8].forEach((offset)=>ctx.fillRect(x-7,y-2+offset,14,2));}
  else if(pattern==='halves'){ctx.fillRect(x-7,y-2,7,12);}
  else if(pattern==='quarters'){ctx.fillRect(x-7,y-2,7,6);ctx.fillRect(x,y+4,7,6);}
  else if(pattern==='center-stripe'){ctx.fillRect(x-2,y-2,4,12);}
  else if(pattern==='cross'){ctx.fillRect(x-1,y-2,2,12);ctx.fillRect(x-7,y+2,14,2);}
  else if(pattern==='checkered'){for(let row=0;row<6;row++)for(let col=0;col<7;col++)if((row+col)%2===0)ctx.fillRect(x-7+col*2,y-2+row*2,2,2);}
  else if(pattern==='sash'){for(let row=0;row<6;row++)ctx.fillRect(x-7+row*2,y-2+row*2,4,2);}
  ctx.fillRect(x-2,y-2,4,2);
  ctx.fillStyle='#292a29';ctx.fillRect(x-6,y+10,5,6);ctx.fillRect(x+1,y+10,5,6);ctx.fillStyle='#f1eee2';ctx.fillRect(x-7,y+15,6,2);ctx.fillRect(x+1,y+15,7,2);
  ctx.fillStyle='#fff7df';ctx.font='bold 6px monospace';ctx.textAlign='center';ctx.fillText(player.number,x,y+5);
  if(isKeeper){ctx.strokeStyle='#f4dc70';ctx.lineWidth=2;ctx.strokeRect(x-10,y-11,20,30);ctx.fillStyle='#f4dc70';ctx.fillRect(x-2,y-16,4,3);}
}
