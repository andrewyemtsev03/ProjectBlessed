// What the fight wants the player to see, as plain numbers: no three.js, no shader, no renderer in here. A renderer hands in where everybody is and which lamps burn, and gets back
//  bell    strength of the light under his rim
//  cut     how far (0..1) props in front of the hero are dissolved around him, flame: how far flames there are, foe: how far the enemy is
//  air     how far (0..1) the enemy's own glow in the air (bulk().glow) is taken away with him where he opens
//  ceil    how hard the brightest snow is held back while a toll lights it (0..1)
//  tall    how tall the Bellwraith stands, metres (the hero: 1.8). His file has him at 2.945
export const LOOK={tall:2.4,
 rags:{tint:[.27,.33,.43],sat:.5},bronze:{metal:.62,rough:1.12,tint:1.5},
 bell:{color:[1,.29,.05],full:25,range:13,rest:[4.4,1.5,.7],wind:1.45,dizzy:.62,toll:.42,most:1.5},
 cut:{in:11,out:5,width:.62,foe:.62},
 toll:{ceil:1,fade:3.2}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export class Look{
 // blocks: what stands around, {x,z,y,r,h,fire}: foot, radius, height above it
 constructor(blocks,pitch){this.blocks=blocks;this.pitch=pitch;this.cut=this.flame=this.foe=this.air=this.ceil=0;this.bell=0}
 clear(){this.cut=this.flame=this.foe=this.air=this.ceil=0}
 // how much of a body of that height is covered by a block, seen from the camera: along: metres the block stands nearer to the camera, side: beside the line
 static over(b,p,yaw){const s=Math.sin(yaw),c=Math.cos(yaw),dx=b.x-p.x,dz=b.z-p.z;return{along:dx*s+dz*c,side:Math.abs(dx*c-dz*s)}}
 // how high the line from his feet to the eye has risen where it leaves the body: at its near edge, not in its middle. From steeply above (50 degrees everywhere) that is most of a metre for a pillar
 static low(o,b,now){return Math.max(0,o.along-b.r*.85)*Math.tan(now)}
 // hero {x,y,z}, foe {parts,alive,see}, cam {yaw}. The camera never moves for any of it: whatever stands before him is opened round him
 see(dt,hero,foe,cam){const K=LOOK.cut,now=this.pitch*Math.PI/180;let cut=0,flame=0,through=0,open=0;
  /* foe.parts: his body, and the bell where it really hangs: reeling, it leans far over */if(foe?.alive)for(const q of foe.parts){const o=Look.over(q,hero,cam.yaw);if(o.along>.05&&o.along<4)through=Math.max(through,ss(.55,1.15,q.y+q.h-hero.y-Look.low(o,q,now))*(1-ss(q.r+.1,q.r+.5,o.side))*ss(.05,.3,o.along))}
  /* one who says so (see: how far) opens as soon as any of him comes near the line between eye and hero, before he is there. Only what is nearer to the eye than the hero is taken away, and only round him */if(foe?.alive&&foe.see)for(const q of foe.parts){const o=Look.over(q,hero,cam.yaw);if(/* he may stand right up against him, under what leans over him: which of it is nearer to the eye than he is, the picture itself knows */o.along>-q.r-1.2&&o.along<(q.far||5)&&o.side<q.r+1.1&&q.y+q.h>hero.y+(q.far&&o.along>5?o.along*Math.tan(now)*.8:.3))open=foe.see>.75?1:foe.see}/* quite open where he is: what would be left of the body there is only a veil over him. The Hand that holds him (.7) stays a hand */
  /* what glows in the air between the two goes with the body it comes from, or it hangs before the hero like a curtain: only when that body really stands on this side of him */{const P=foe?.alive&&foe.glow&&open?foe.parts:null,a=P?P.reduce((s,q)=>s+Look.over(q,hero,cam.yaw).along,0)/P.length:-9;this.air+=((P?foe.glow*ss(-.9,.1,a):0)-this.air)*(1-Math.exp(-dt*7))}
  for(const b of this.blocks){const o=Look.over(b,hero,cam.yaw);if(o.along<-.1||o.along>5)continue;const low=Look.low(o,b,now),top=b.y+b.h-hero.y-low;/* he is covered up to here */const k=ss(-.2,.2,top)*(1-ss(b.r+.6,b.r+1.2,o.side));/* early: what is really before him the picture itself knows */cut=Math.max(cut,k);if(b.fire)flame=Math.max(flame,(1-ss(b.r+.2,b.r+.7,o.side))*ss(.05,.6,b.y+b.h+b.fire-hero.y-low))}
  const go=(a,b)=>a+(b-a)*(1-Math.exp(-dt*(b>a?K.in:K.out)));this.cut=go(this.cut,cut);this.flame=go(this.flame,flame);this.foe=open>this.foe?open+(this.foe-open)*Math.exp(-dt*24):go(this.foe,Math.max(open,through*K.foe))}
 // the light under the rim. glow: how the rules have it, flash: 1 at the blow, big: size of this toll
 ember(state,dead,glow,flash,big,st){const B=LOOK.bell,g=Math.max(0,glow-.05);let k=dead||state==='dizzy'?B.dizzy*g:state==='wind'?B.wind*g:Math.min(B.rest[0]*g,B.rest[1]+B.rest[2]*g);if(state==='die'&&st>1.2)k*=1.5;k=Math.min(k+flash*B.toll*big,Math.max(k*.75,B.most));if(state==='dizzy')k*=3.2+1.6*Math.sin(st*11)*Math.sin(st*7.3);return this.bell=k}
 toll(){this.ceil=LOOK.toll.ceil}
 fade(dt){this.ceil*=Math.exp(-dt*LOOK.toll.fade);if(this.ceil<.01)this.ceil=0}
}
