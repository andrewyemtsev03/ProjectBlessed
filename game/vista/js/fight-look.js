// What the fight wants the player to see, as plain numbers: no three.js, no shader, no renderer in here. A renderer hands in where everybody is and which lamps burn, and gets back
//  bell    strength of the light under his rim
//  ceil    how hard the brightest snow is held back while a toll lights it (0..1)
//  tall    how tall the Bellwraith stands, metres (the hero: 1.8). His file has him at 2.945
export const LOOK={tall:2.4,
 rags:{tint:[.27,.33,.43],sat:.5},bronze:{metal:.62,rough:1.12,tint:1.5},
 bell:{color:[1,.29,.05],full:25,range:13,rest:[4.4,1.5,.7],wind:1.45,dizzy:.62,toll:.42,most:1.5},
 toll:{ceil:1,fade:3.2}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export class Look{
 // blocks: what stands around, {x,z,y,r,h,fire}: foot, radius, height above it
 constructor(blocks){this.blocks=blocks;this.ceil=0;this.bell=0}
 clear(){this.ceil=0}
 // the light under the rim. glow: how the rules have it, flash: 1 at the blow, big: size of this toll
 ember(state,dead,glow,flash,big,st){const B=LOOK.bell,g=Math.max(0,glow-.05);let k=dead||state==='dizzy'?B.dizzy*g:state==='wind'?B.wind*g:Math.min(B.rest[0]*g,B.rest[1]+B.rest[2]*g);if(state==='die'&&st>1.2)k*=1.5;k=Math.min(k+flash*B.toll*big,Math.max(k*.75,B.most));if(state==='dizzy')k*=3.2+1.6*Math.sin(st*11)*Math.sin(st*7.3);return this.bell=k}
 toll(){this.ceil=LOOK.toll.ceil}
 fade(dt){this.ceil*=Math.exp(-dt*LOOK.toll.fade);if(this.ceil<.01)this.ceil=0}
}
