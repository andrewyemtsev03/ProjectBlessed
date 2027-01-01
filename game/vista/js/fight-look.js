// What the fight wants the player to see, as plain numbers: no three.js, no shader, no renderer in here. A renderer hands in where everybody is and which lamps burn, and gets back
//  bell    strength of the light under his rim
//  flame   how far (0..1) the big flames between him and the eye thin out. Everything else that stands before him covers him
//  ceil    how hard the brightest snow is held back while a toll lights it (0..1)
//  tall    how tall the Bellwraith stands, metres (the hero: 1.8). His file has him at 2.945
export const LOOK={tall:2.4,
 rags:{tint:[.27,.33,.43],sat:.5},bronze:{metal:.62,rough:1.12,tint:1.5},
 bell:{color:[1,.29,.05],full:25,range:13,rest:[4.4,1.5,.7],wind:1.45,dizzy:.62,toll:.42,most:1.5},
 cut:{in:11,out:5,width:.62},
 toll:{ceil:1,fade:3.2}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export class Look{
 // blocks: what stands around, {x,z,y,r,h,fire}: foot, radius, height above it
 constructor(blocks,pitch){this.blocks=blocks;this.pitch=pitch;this.flame=this.ceil=0;this.bell=0}
 clear(){this.flame=this.ceil=0}
 // how much of a body of that height is covered by a block, seen from the camera: along: metres the block stands nearer to the camera, side: beside the line
 static over(b,p,yaw){const s=Math.sin(yaw),c=Math.cos(yaw),dx=b.x-p.x,dz=b.z-p.z;return{along:dx*s+dz*c,side:Math.abs(dx*c-dz*s)}}
 // how high the line from his feet to the eye has risen where it leaves the body: at its near edge, not in its middle. From steeply above (50 degrees everywhere) that is most of a metre for a pillar
 static low(o,b,now){return Math.max(0,o.along-b.r*.85)*Math.tan(now)}
 // hero {x,y,z}, cam {yaw}. The camera never moves for any of it
 see(dt,hero,cam){const K=LOOK.cut,now=this.pitch*Math.PI/180;let flame=0;
  for(const b of this.blocks){const o=Look.over(b,hero,cam.yaw);if(!b.fire||o.along<-.1||o.along>5)continue;const low=Look.low(o,b,now);flame=Math.max(flame,(1-ss(b.r+.2,b.r+.7,o.side))*ss(.05,.6,b.y+b.h+b.fire-hero.y-low))}
  this.flame+=(flame-this.flame)*(1-Math.exp(-dt*(flame>this.flame?K.in:K.out)))}
 // the light under the rim. glow: how the rules have it, flash: 1 at the blow, big: size of this toll
 ember(state,dead,glow,flash,big,st){const B=LOOK.bell,g=Math.max(0,glow-.05);let k=dead||state==='dizzy'?B.dizzy*g:state==='wind'?B.wind*g:Math.min(B.rest[0]*g,B.rest[1]+B.rest[2]*g);if(state==='die'&&st>1.2)k*=1.5;k=Math.min(k+flash*B.toll*big,Math.max(k*.75,B.most));if(state==='dizzy')k*=3.2+1.6*Math.sin(st*11)*Math.sin(st*7.3);return this.bell=k}
 toll(){this.ceil=LOOK.toll.ceil}
 fade(dt){this.ceil*=Math.exp(-dt*LOOK.toll.fade);if(this.ceil<.01)this.ceil=0}
}
