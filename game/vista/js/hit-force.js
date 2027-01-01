// KNOCKBACK: how far a blow moves whoever it meets. The owner's rule: "if you one-shot an enemy it gets thrown away very far. If you two-shot him then just far."
//  So one number decides, his share:   share = the damage of this hit / the enemy's full health.   1 is a hit that kills him from full, .5 one of two, and the table below says how many metres that is.
//  Every hit moves him by its share, not only the last. A hero who hits harder throws farther by himself, and an enemy with much health stands.
//  Plain numbers and nothing else (no three.js, no page): tools/vista/force/test.mjs asks all of it in Node. How a thrown skeleton then flies and lies is thrown.js, how a thrown Wheel does is brokenwheel-small.js.
//  Who is moved: every blow is measured in one line of weapons-fight.js (land), which writes b.push = {share, metres, kind:'none'|'stagger'|'thrown', kills, way:[x,z], v:[x,y,z], spin:[x,y,z], speed, rise}. An enemy is moved when he says his full health in his targets (max) and reads b.push in his hurt(b): the frozen dead, the pack of small Wheels.
//  Who has a staged reaction of his own does neither, and stays exactly as he was: the serpent, the Bellwraith, the big Wheel, the Scythecrow, the Bottled Hand, the Last Door, Our Lady. It has to be said there and does not come from the table alone: a fully charged thorn-iron is more than half the Bellwraith's health
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

export const KNOCKBACK={
 everything:1,                   // ONE NUMBER FOR ALL OF IT: every distance below times this
 table:[                         // share of his full health -> metres on level ground. In between it goes on evenly, without a jump
  {share:.10,metres:0},          //  a tenth, and less: he does not move
  {share:.20,metres:.8},         //  one of five hits: a step
  {share:.33,metres:3},          //  one of three: some metres
  {share:.50,metres:8},          //  one of two: FAR
  {share:1,metres:18},           //  one hit is enough: VERY FAR
  {share:2,metres:22},           //  and more than enough
  {share:6,metres:26.5},
  {share:15,metres:31},
  {share:40,metres:37}],         //  no hit throws farther than this
 light:[                         // the same for those who are nothing but old bones (light in their targets: the frozen dead). How far the blow that kills one throws him; one he lives through only staggers him (bone-hits.js). By the table above they flew out of the picture
  {share:.012,metres:0},{share:.04,metres:1.65},{share:.12,metres:3.3},// (a tenth farther since they are a tenth bigger: skeleton-rig.js, SIZE)
  {share:.28,metres:4.4},         //  a dagger
  {share:.72,metres:5.7},        //  the longsword: two of its strokes, and the second throws him so far
  {share:1.44,metres:7.25},      //  the thorn-iron, or a sword that struck well
  {share:4.1,metres:10}],          //  its full charge, the Giant's Bone, the Stomp: the farthest there is
 aside:.3,                       // they go the way the blade went, and so much of it leads away from the hero besides
 finish:4,                       // whoever dies of a hit flies at least so far, however little it took
 thrown:1.9,                     // from so many metres on he is off his feet; below he staggers and keeps them
 beside:{share:1.68,within:1.6,part:.5},// a hit of so many times his health also takes who stands within so many metres of him, with that part of it, less the farther off
 rise:[7,25,1.5,22],             // how steeply he leaves the ground: from 7 degrees at 1.5 metres to 25 at 22
 side:.55,                       // how much of the swing's sideways way goes into it. The rest leads straight away from the hero
 spin:[1.6,.42,8.5],             // how he turns over in the air: radians a second, more for every m/s, at most
 step:.34};                      // seconds a stagger takes
export const GROUND={g:9.81,rub:.72,bounce:.16,drag:.50,mid:.92,lies:.16};// what his body meets (thrown.js): gravity, how much snow holds him, how little he bounces; how high the middle of a standing man is, and of one who lies

export const shareOf=(damage,health)=>health>0?damage/health:0;
// share -> metres: the table, evenly between its lines (from one half of a share to the double of it is as long a way everywhere)
export const metresFor=(share,light=false)=>{const T=light?KNOCKBACK.light:KNOCKBACK.table,n=T.length;if(!(share>T[0].share))return 0;let i=1;while(i<n-1&&share>T[i].share)i++;const a=T[i-1],b=T[i],k=cl(Math.log(share/a.share)/Math.log(b.share/a.share));return(a.metres+(b.metres-a.metres)*k)*KNOCKBACK.everything};
export const kindOf=metres=>metres<=0?'none':metres<KNOCKBACK.thrown?'stagger':'thrown';

const lands=(v,a)=>{const G=GROUND,x=v*Math.cos(a),y=v*Math.sin(a),down=Math.sqrt(y*y+2*G.g*(G.mid-G.lies)),t=(y+down)/G.g,left=Math.max(0,x-G.drag*(1+G.bounce)*down);return x*t+left*left/(2*G.drag*G.g)};
export const speedFor=metres=>{const [a0,a1,m0,m1]=KNOCKBACK.rise,rise=(a0+(a1-a0)*ss(m0,m1,metres))*Math.PI/180;let a=0,b=45;for(let i=0;i<24;i++){const v=(a+b)/2;if(lands(v,rise)<metres)a=v;else b=v}return{speed:(a+b)/2,rise}};
export const wayOf=(b,from,at)=>{const w=b.way||[0,0],l=Math.hypot(w[0],w[1])||1,wx=w[0]/l,wz=w[1]/l;let x=at.x-from.x,z=at.z-from.z;const d=Math.hypot(x,z);if(d<.05)return[wx,wz];x/=d;z/=d;const on=wx*x+wz*z,sx=wx-on*x,sz=wz-on*z,X=x+sx*KNOCKBACK.side,Z=z+sz*KNOCKBACK.side,L=Math.hypot(X,Z)||1;return[X/L,Z/L]};
// the way the blade really went as it met him (b.goes, weapons.js: x,y,z, of length 1), level with the ground. A cut from above and a thrust have hardly any way to the side: then straight away from the hero. Never back towards him
export const alongOf=(b,from,at)=>{const g=b.goes;if(!g||b.event)return wayOf(b,from,at);const w=b.way,wl=w?Math.hypot(w[0],w[1]):0;if(wl>.05&&g[1]>.5&&g[0]*w[0]+g[2]*w[1]>.98*wl*Math.hypot(g[0],g[2]))return[w[0]/wl,w[1]/wl];/* it bursts up and out of where it came down (the Hook's slam): each away from there, even if that is towards him */let x=at.x-from.x,z=at.z-from.z;const d=Math.hypot(x,z),h=Math.hypot(g[0],g[2]);if(d<.05){if(h<.05)return wayOf(b,from,at);x=g[0]/h;z=g[2]/h}else{x/=d;z/=d}const by=(g[0]*z-g[2]*x),on=Math.max(0,g[0]*x+g[2]*z),l=Math.hypot(by,on)||1,k=ss(.25,.55,Math.hypot(by,on)),B=by/l*k,O=on/l*k+(1-k)+KNOCKBACK.aside*k,X=x*O+z*B,Z=z*O-x*B,L=Math.hypot(X,Z)||1;return[X/L,Z/L]};
export const launch=(metres,way,turn=0)=>{const {speed,rise}=speedFor(metres),h=speed*Math.cos(rise),k=Math.min(KNOCKBACK.spin[2],KNOCKBACK.spin[0]+KNOCKBACK.spin[1]*speed);return{speed,rise,v:[way[0]*h,speed*Math.sin(rise),way[1]*h],spin:[way[1]*k,turn*k*.45,-way[0]*k]}};
// light: by the table for light ones, and the way of the blade. damage: of this hit. health: his full health. kills: he dies of it. from, at: the hero and he. b: the blow, for the way its stroke went
export function push(b,{damage=b.dmg,health=Infinity,kills=false,from={x:0,z:0},at={x:0,z:1},light=false}={}){const share=shareOf(damage,health);let metres=metresFor(share,light);if(kills)metres=Math.max(metres,KNOCKBACK.finish*KNOCKBACK.everything);const way=(light?alongOf:wayOf)(b,from,at),out={share,metres,kind:kindOf(metres),kills,way};return metres>0?Object.assign(out,launch(metres,way,-(b.strike?.dir||0))):out}
// for one who keeps his feet: how far along his step he is after t seconds, 0..1. Fast at first, then he catches himself
export const step=t=>{const k=cl(t/KNOCKBACK.step);return 1-(1-k)*(1-k)};
// THE LINE IN weapons-fight.js. g: whom it met (fight-foe.js: targets). Who does not say his full health (max) is not moved
export const measure=(b,g,from)=>{if(g?.max>0){b.push=push(b,{health:g.max,kills:b.dmg>=g.hp,from,at:g,light:!!g.light});if(b.draw&&(!b.push.kills||b.draw.dead))b.push=drawn(b,g,from)}return b};
// a blow that hooks (b.draw={to,most,dead}: unique/twinblade.js): toward the hero instead of away from him, until he is so far off and no farther than so many metres; dead: the dead as well; way: not to him but that way (the spin, round with its rim). The heavier he is the less: who loses less than a twenty-fifth of his health by it stays where he is
export const drawn=(b,g,from)=>{const P=b.push,x=from.x-g.x,z=from.z-g.z,d=Math.hypot(x,z)||1,way=b.draw.way||[x/d,z/d],metres=Math.min(b.draw.most,b.draw.way?99:Math.max(0,d-b.draw.to))*(g.light?1:ss(.04,.14,P.share));return{share:P.share,kills:P.kills,drawn:true,metres,kind:kindOf(metres),way,...launch(Math.max(metres,P.kills?1.2:.3),way)}};
