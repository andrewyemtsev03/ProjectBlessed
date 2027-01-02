/* THE TIDE OF THE DROWNED STEPS and the breath of the Last Step, in numbers. gpu/wgsl/steps-tide.wgsl has the same sums for the card; what changes here changes there. No three in here: the open country can use it as it is (gpu/steps-wild.js).
   THE TIDE is a setting, 0 to 1. At 0 it is out: the sea ends on the outer slabs (EDGE). At 1 it stands HIGH metres higher and the lower half of the slabs lies under it, ankle to knee deep.
     tide.to(v,seconds)  let it go there, softly      tide.set(v)  at once, and nothing is wet of it      tide.drive(v)  from outside, every picture while it changes (js/hermit-rules.js does it: place.setTide)      tide.v  where it is      tide.level  how high still water stands on the landing, metres
   THE BREATH goes by the time of the world alone: every EVERY seconds the Last Step draws the sea in (the trench before it and the niche fall dry), then a wave comes up it, runs out over the sand, and drains back. Between two of those it breathes three times lightly. All the while, but for the silence before the wave, a wind blows out of it
     breath(t)  {pipe  how high the water in the hole stands against the still level    dip  how much lower the water lies in the trench    well  how high it heaps up over the hole    pull  which way it goes, -1 out .. 1 in    wind  0..1    after  seconds since the last wave came up}
   height(x,z)  how high still water stands there now, with all of that, whatever the ground there is      inland(x,z)  metres inland from where the sea ends now, minus out to sea
   half         set into the open country: how far the place reaches from its middle. Out there no tide goes, so over the last FADE metres before its rim this one runs out as well
   Of both waves only the card knows more: those of the sea are js/shore-waves.js, drawn out to RUN metres for one */
export const FADE=12,HIGH=.50,EDGE=[25.5,-17],LAST={at:[-21.6,3.3],half:[3.3,2.1],turn:4},EVERY=50,LIGHT=12.5,RUN=1.6;
/* the trench and how far its water sinks with the breath: middle, half its length and width. At the sill (x -16) half of it, in the lane beyond nothing */export const TRENCH={at:[-26.5,4.2],half:[12.2,8.2],dip:.46};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},C=Math.cos(LAST.turn*Math.PI/180),S=Math.sin(LAST.turn*Math.PI/180);
/* one great breath, seconds from its beginning: 0 to 5 the sea goes down the hole, silence until 7.5, then the front; by 9 it stands over the rim, by 20 it has run back */
export function breath(t,o={}){const p=((t%EVERY)+EVERY)%EVERY,q=((t%LIGHT)+LIGHT)%LIGHT,light=p<LIGHT||p>EVERY-1?0:1,
  in_=ss(0,4.6,p)*(1-ss(7.4,8.5,p)),up=ss(7.6,8.9,p)*(1-ss(10.5,19,p)),
  sigh=light*Math.sin(Math.PI*2*q/LIGHT);/* a light one: in for six seconds, out for six */
 o.pipe=-.50-1.45*in_+.75*up-.25*Math.max(sigh,0)+.22*Math.max(-sigh,0);o.dip=ss(.8,4.8,p)*(1-ss(7.6,9.4,p));o.well=up;
 o.pull=p<7.4?ss(0,1.2,p)*(1-ss(5.2,7.2,p)):p<LIGHT+1?-ss(7.4,8.2,p)*(1-ss(9.5,12.6,p))+.45*ss(12.2,15,p):.40*sigh;
 o.wind=(1-ss(EVERY-2.5,EVERY,p))*ss(8.2,10,p)*(1-.45*ss(12,30,p));o.after=p>=7.6?p-7.6:p+EVERY-7.6;return o}
/* how much of the trench's sinking is felt there */export const share=(x,z)=>ss(1.16,.80,Math.hypot((x-TRENCH.at[0])/TRENCH.half[0],(z-TRENCH.at[1])/TRENCH.half[1]));
/* 0 in the middle of the hole, 1 at its crest */export const hole=(x,z)=>{const a=x-LAST.at[0],b=z-LAST.at[1];return Math.hypot((a*C-b*S)/LAST.half[0],(a*S+b*C)/LAST.half[1])};
/* THE LEE OF THE STANDING WAVE. It stands between the hole and the foot of the stair: what wells up out of the hole and runs out from it does not go through the glass, and not up onto the level floor under it, but round its ends. 1 in there, 0 outside: between two lines out of the middle of the hole, one past the near end of that floor, one past the south-west end of the wave, and not before the bank on the floor's far side (tools/vista/steps/plan.mjs: WAVE; the same in steps-tide.wgsl) */export const lee=(x,z)=>{const u=x-LAST.at[0],v=z-LAST.at[1];return ss(-.2,.7,.8017*u-.598*v)*ss(-.2,.7,-.9184*u-.3957*v)*ss(1.8,1.2,.7071*(x+z+23.8))};
/* where the still sea ends, metres east, by how high it stands. Its line is no straight one */export const edge=v=>EDGE[0]+(EDGE[1]-EDGE[0])*Math.pow(cl(v),.9),bent=z=>1.1*Math.sin(z*.11+.7)+.6*Math.sin(z*.27+2.1);
export class Tide{
 constructor(){this.half=null;this.v=0;this.from=0;this.goal=0;this.long=1;this.at=1;this.t=0;this.now=breath(0);/* how high it stood lately: what it has left dries slowly */this.wet=0}
 to(v,seconds=3){v=cl(v);this.from=this.v;this.goal=v;this.long=Math.max(seconds,.05);this.at=0;return this}
 set(v){this.v=this.goal=this.from=this.wet=cl(v);this.at=1;return this}
 drive(v){this.v=this.goal=this.from=cl(v);this.at=1;/* what it leaves dries slowly */this.wet=Math.max(this.wet,this.v);return this}
 get level(){return HIGH*this.v}
 part(x,z){const h=this.half;return h?ss(0,FADE,Math.min(h[0]-Math.abs(x),h[1]-Math.abs(z))):1}
 step(dt,t){this.t=t;if(this.at<1){this.at=Math.min(1,this.at+dt/this.long);this.v=this.from+(this.goal-this.from)*ss(0,1,this.at)}breath(t,this.now);this.wet=Math.max(this.v,this.wet-dt*.022)}
 inland(x,z){return edge(this.v)+bent(z)-x}
 /* down the hole the water stands by itself, as in a well. When the tide is over its crest the sea goes down it as into a funnel, and that begins at the glass: farther out it would bare the sand that lies against it */height(x,z){const q=this.now,L=this.level*this.part(x,z),d=(x-LAST.at[0])**2+(z-LAST.at[1])**2,out=L-q.dip*TRENCH.dip*(1-.6*this.v)*share(x,z)+(q.well>.003?q.well*.16*Math.exp(-d/30)*(1-lee(x,z)):0);const k=cl((L-.06)/.14);return out+(L+q.pipe-out)*ss(1.05+.14*k,.98-.18*k,hole(x,z))}
 /* the same numbers for the card: struct Tide of gpu/wgsl/steps-tide.wgsl. ox, oz: where the place's middle lies in the numbers of the page; behind them half, or nought where it is shown by itself */numbers(f,ox=0,oz=0){const q=this.now,h=this.half||[0,0];f.set([this.level,edge(this.v),this.v,HIGH*this.wet, q.pipe,q.dip*TRENCH.dip*(1-.6*this.v),q.well*.16,q.pull, ...LAST.at,...LAST.half, ...TRENCH.at,...TRENCH.half, q.wind,q.after,C,S, ox,oz,...h]);return f}
}
