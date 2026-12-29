// THE HIT FORCE: how far a blow moves whoever it meets. The owner's rule: "the strength is your hit vs enemies' strength".
//  Every hit has a strength, every enemy has a strength. Weaker than he is, or as strong: he does not move. A bit stronger: he staggers a step. Far stronger: he is thrown, and the more the hit exceeds him the farther, without a jump anywhere in between.
//  Plain numbers and nothing else (no three.js, no page): tools/vista/force/test.mjs asks all of it in Node. How a thrown body then flies, lands and lies is thrown.js; where blows are measured is one line in weapons-fight.js (land), which writes b.strength and b.push into every blow. An enemy who wants to be moved reads b.push in his hurt(b); who does not read it stays exactly as he was.
//   strengthOf(b,{far})          the strength of a blow (weapons.js: blow, blast)             contest(hit,enemy)     what comes of it: {ratio, metres, kind}
//   push(b,{enemy,from,at})      both, and which way: {strength, enemy, ratio, metres, kind:'none'|'flinch'|'stagger'|'thrown', way:[x,z], v:[x,y,z], spin:[x,y,z]}, metres and seconds
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

/* ---- HOW STRONG THE HERO IS. One number on every hit he deals: 1 today. Armour, levels and relics raise it later (STRENGTH.hero=1.5), and everything flies farther by itself ---- */
export const STRENGTH={hero:1,
 // the strength of a hit is its harm (weapons.json: damage, rolled anew for each blow, a critical one 1.8 times as much, a charged one as much more as it was held) times how much weight stands behind it (weapons.json: weight. dagger .5, longsword 1, Thorn-iron 2, the full charge 5.2, both fists of the Giant's Bone 6)
 weight:[.6,.4],                 // .6 + .4 × weight
 // and one dial for each weapon and relic, for whoever wants one of them to throw farther or less far than its harm says
 hits:{dagger:1,torch:1,longsword:1,thornblade:1,cleave:1/* the charged Thorn-iron */,giant:1/* anything struck while the Giant's Bone lasts */,stomp:1,stagger_ring:1,ember_step:1,hanged_hand:1},
 fades:{stomp:[1.5,14,.66]},     // a wave loses strength on its way: from so near, to so far, so much of it (relic-stomp.js: force)
 body:.55,beside:{from:250,r:1.6,part:.5}};                      // a thrown body that flies into somebody hits him with its own strength × its speed (m/s) × this
                                  // beside: a hit of at least that strength also takes the weak who stand within r metres of whom it struck, with that part of it, less the farther off

/* ---- HOW STRONG THEY ARE. In the same measure: a longsword's blow is about 36, a full charge about 550, the strongest thing he can do today (a critical Stomp, or an answer with everything) stays below 1700 ---- */
export const ENEMIES={
 dead:5,                         // the frozen dead: old bones. Whatever meets them throws them
 // stronger than any hit there is, and that is why they stand. Their own reactions (reeling, the Bellwraith's fling and the serpent's fall after a Stomp) are theirs and not from here
 pack:3000,                      // the small Broken Wheels: their knocks and falls are part of how hard that fight is (fight-pack.js: strikes), so nothing is added to them
 bellwraith:3000,wheel:3000,crow:3000,hand:3000,door:4000,lady:4000,serpent:9000};

/* ---- what comes of it ---- */
export const MOVE={by:2.0,curve:.62,most:60,   // metres = by × (hit/enemy − 1) ^ curve
 flinch:.35,stagger:1.7,         // up to so many metres he only flinches, up to so many he keeps his feet and staggers. Beyond he is off them
 rise:[7,25,1.5,22],             // how steeply he leaves the ground: from 7 degrees at 1.5 metres to 25 at 22
 side:.55,                       // how much of the swing's sideways way goes into it. The rest leads straight away from the hero
 spin:[1.6,.42,8.5],             // how he turns over in the air: radians a second, more for every m/s, at most
 step:.34};                      // seconds a stagger takes
export const GROUND={g:9.81,rub:.72,bounce:.16,drag:.50,mid:.92,lies:.16};// what his body meets (thrown.js): gravity, how much snow holds him, how little he bounces; how high the middle of a standing man is, and of one who lies

// which dial of STRENGTH.hits a blow belongs to
export const named=b=>{const s=b.strike||{};return b.event?s.id||s.pair||s.weapon:s.how==='giant'?'giant':s.cleave?'cleave':s.weapon};
// far: metres between the hero and whom it meets, for what grows weaker on its way
export const strengthOf=(b,{far=0}={})=>{const n=named(b),f=STRENGTH.fades[n],k=f?1-f[2]*ss(f[0],f[1],far):1;return STRENGTH.hero*b.dmg*(STRENGTH.weight[0]+STRENGTH.weight[1]*(b.weight??1))*(STRENGTH.hits[n]??1)*k};
export const contest=(hit,enemy)=>{const ratio=enemy>0?hit/enemy:Infinity,metres=ratio>1?Math.min(MOVE.most,MOVE.by*(ratio-1)**MOVE.curve):0;return{ratio,metres,kind:metres<=0?'none':metres<MOVE.flinch?'flinch':metres<MOVE.stagger?'stagger':'thrown'}};

// how fast he has to leave the ground to come to rest that far away: the flight from standing to lying, then what is left of it along the snow. Solved by halving, always the same steps
const lands=(v,a)=>{const G=GROUND,x=v*Math.cos(a),y=v*Math.sin(a),down=Math.sqrt(y*y+2*G.g*(G.mid-G.lies)),t=(y+down)/G.g,left=Math.max(0,x-G.drag*(1+G.bounce)*down);return x*t+left*left/(2*G.drag*G.g)};
export const speedFor=metres=>{const [a0,a1,m0,m1]=MOVE.rise,rise=(a0+(a1-a0)*ss(m0,m1,metres))*Math.PI/180;let a=0,b=45;for(let i=0;i<24;i++){const v=(a+b)/2;if(lands(v,rise)<metres)a=v;else b=v}return{speed:(a+b)/2,rise}};
// which way: from the hero through him, and with the stroke's own way to the side
export const wayOf=(b,from,at)=>{const w=b.way||[0,0],l=Math.hypot(w[0],w[1])||1,wx=w[0]/l,wz=w[1]/l;let x=at.x-from.x,z=at.z-from.z;const d=Math.hypot(x,z);if(d<.05)return[wx,wz];x/=d;z/=d;const on=wx*x+wz*z,sx=wx-on*x,sz=wz-on*z,X=x+sx*MOVE.side,Z=z+sz*MOVE.side,L=Math.hypot(X,Z)||1;return[X/L,Z/L]};
// metres and a way, as speeds. turn: -1..1, which way round he is turned by a stroke from the side
export const launch=(metres,way,turn=0)=>{const {speed,rise}=speedFor(metres),h=speed*Math.cos(rise),k=Math.min(MOVE.spin[2],MOVE.spin[0]+MOVE.spin[1]*speed);return{speed,rise,v:[way[0]*h,speed*Math.sin(rise),way[1]*h],spin:[way[1]*k,turn*k*.45,-way[0]*k]}};
export function push(b,{enemy=Infinity,from={x:0,z:0},at={x:0,z:1}}={}){const strength=strengthOf(b,{far:Math.hypot(at.x-from.x,at.z-from.z)}),c=contest(strength,enemy),way=wayOf(b,from,at),out={strength,enemy,...c,way};return c.metres>0?Object.assign(out,launch(c.metres,way,-(b.strike?.dir||0))):out}
// for one who keeps his feet: how far along his step he is after t seconds, 0..1. Fast at first, then he catches himself
export const step=t=>{const k=cl(t/MOVE.step);return 1-(1-k)*(1-k)};
// THE LINE IN weapons-fight.js. g: whom it met (fight-foe.js: targets), who: his name in fight-foes.js. An enemy of many strengths says it himself (strength in his targets)
export const measure=(b,g,from,who)=>{if(!g)return b;b.push=push(b,{enemy:g.strength??ENEMIES[who]??Infinity,from,at:g});b.strength=b.push.strength;return b};
