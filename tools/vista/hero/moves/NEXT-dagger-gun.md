# Next: dagger + gun (Sten, 30 Dec 2026)

Sword + gun, sword + sword and sword + dagger are finished and in the game. Two presses, never a third. The Director likes both moves planned here; nothing of them is in the game yet and the poses have never been run.

- **dagger, then gun: `gun_gut`.** The dagger hand hooks round behind them and hauls them in, the bell goes in under the ribs, and it goes off with nothing between. The kick lifts him off his heels and sets him down a step back. Poses and numbers: below. Fan and blast: `parked/finishers-code.txt`, the `big` one of `shot()`.
- **gun, then dagger: `dagger_flood`.** He goes through all of them behind the point, stands still behind them for a breath, and then every wound opens at once. Needs `loads:.45` as `sword_lance` has it (or the next click of the gun is dead), and whom he has passed since he set off, struck together at `hit`. Draw it with `fx.steel('burst')` at each body and `fx.arc`, no ribbon. First draft: A:/ProjectBlessed/tmp/sten/n8.mjs, lines 48 to 60, 68, 71 to 74 and 84 to 98.

Steps: keys into `combo-keys.mjs`, `node make.mjs --combo`; a line each in MOVES, NEXT (`'dagger>gun'`, `'gun>dagger'`) and `stirs()` of js/hero-chain.js; widen the names in `combo-real.mjs`, add the pair to `combo-boss.mjs`; then `combo-look.mjs`, `combo-check.mjs`, `off.mjs`, `combo-real.mjs` with and without `--off`. Look at it on Low by day too (`--tier Low --query "time=16.4&rate=0"`): that is where a flat cloud shows. The frame rate of the specials is still unmeasured.

```js
// dagger > gun  gun_gut   "the gut shot": the dagger hand hooks round behind them and hauls them in, the bell goes in under the ribs, and it goes off with nothing between; the kick lifts him off his heels and sets him down a step back
// gun > dagger  dagger_flood   the draft in n8.mjs lines 48-60, 68, 71-74, 84-98 (dash through all, stand still, then every wound opens at once). Needs loads:.45 as sword_lance has it, and fx.steel('burst') at each body instead of its old sparks, no trail but one fx.arc along the dash
const k=(t,y,z,r,s,h,arm,blade,arm2,blade2,L=[.17,.30,0,10],R=[-.20,-.24,0,-32])=>[t,{x:0,y,z,r,s,h,arm,blade,arm2,blade2,L,R}];
export const DRAFT={gun_gut:{weapon:'pistol',gun:true,tip:.3,torch:.5,fade:.07,len:1.26,dir:1,wind:.20,hit:.30,cut:.33,dodge:.52,flow:.80,move:.84,again:.88,reach:0,raise:[.90,1.20],keys:[
 k(0,  .84,.03,[12,-24,2],[24,-46,6],[8,6,0],     [-96,-50,.62],[-10,-10], [8,-10,.96],[4,4]),
 k(.09,.72,.10,[18,-30,2],[30,-58,6],[4,14,0],    [-104,-36,.60],[-6,0],   [22,6,.98],[70,10]),   // round behind them
 k(.18,.64,.08,[22,-14,1],[36,-30,4],[2,8,0],     [-70,-40,.62],[-4,12],   [34,-2,.60],[80,4]),   // hauls, the bell comes up under
 k(.27,.60,.20,[24,8,0],[38,14,-2],[-2,2,0],      [-8,-26,.84],[0,28],     [44,-4,.52],[86,2]),   // jammed in
 k(.30,.60,.21,[24,8,0],[38,14,-2],[-2,2,0],      [-8,-26,.84],[0,28],     [44,-4,.52],[86,2]),
 k(.35,.76,.02,[-4,-10,2],[-14,-18,6],[2,8,0],    [-24,24,.86],[-10,56],   [84,10,.88],[100,16]), // the kick
 k(.44,.78,-.08,[-6,-16,3],[-18,-34,8],[2,14,0],  [-34,40,.88],[-16,60],   [104,8,.92],[118,14]),
 k(.58,.60,-.02,[18,-12,1],[26,-26,3],[4,8,0],    [-40,4,.84],[-14,14],    [98,-8,.92],[108,4]),
 k(.80,.72,-.01,[14,-8,1],[22,-14,2],[6,2,0],     [-40,-34,.78],[-8,-10],  [72,-30,.86],[50,6]),
 k(1.26,.89,-.02,[8,-6,0],[16,-8,0],[8,0,0],      [-36,-58,.74],[-4,-44],  [44,-50,.80],[14,12])]}};
export const MOVES={gun_gut:{by:1.6,weight:2.8,stop:.14,walk:[.3,.9],leap:{least:.2,most:1.6,from:.02,to:.26,stand:.55},kick:[1.1,.24,.02],fan:{range:1.15,full:2.0,wider:-8,edge:.7},shake:1}};// fan and shot(): parked/finishers-code.txt, 'big'
```
