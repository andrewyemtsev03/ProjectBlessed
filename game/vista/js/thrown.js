// THROWN BODIES: how somebody who was struck off his feet flies, turns over, lands, slides, comes apart and lies still. Real metres, real gravity. Whom a blow throws, and how hard, says hit-force.js.
//  Plain numbers and nothing else (no three.js, no page): tools/vista/force/test.mjs runs it in Node. A body is points that weigh something, held at their distances (sticks) and hung together at its joints; a joint can break.
//  Time goes on in steps of TICK, whatever the pictures do: the same throw ends in the same spot at 30, 60 and 120 pictures a second. Nothing here throws dice but by the body's own number.
//   const W=new Thrown({ground:(x,z)=>height or -Infinity, solids:[[x,z,radius,top],..]});
//   const B=W.throw({rig,points:[x,y,z,..],v,spin,seed});     W.step(dt);     W.read(B,out)     B.asleep, B.gone (it fell into the deep), B.loose (it came apart)
//   rig: {r:[radius of each point], m:[its weight], sticks:[[a,b],..], joints:[[a,b,hold],..] (points that lie on each other; hold: how well), keep:[[a,b,metres],..] (never nearer than that), seg:[which bone each point belongs to]}
//   W.standing=()=>[{id,x,y,z,r,h},..]   whoever still stands and is light enough to be bowled over        W.bowls=(who,{way,speed,by})=>  is told when a body flies into him
//   W.on=(what,{body,x,y,z,v})=>         'lands' v m/s, 'wall', 'breaks', 'rests', 'gone'
import {GROUND} from './hit-force.js';
export const TICK=1/120;
export const BODY={turns:7,        // how often the distances are set right in each step
 air:.0004,                        // what the air takes, each step
 still:.10,for:.45,most:14,        // slower than that for so long: it lies. After so many seconds in any case
 breaks:[7.2,6.5],                 // it comes down so fast (m/s): the first joint may give; and so much faster: all of them
 apart:[.5,1.3],                   // how the pieces leave each other, m/s
 ledge:.34,                        // what stands higher than that before a point is a wall, not ground
 climb:.005,                      // what got under the edge of a stone comes up onto it by so much each time it is looked at (three times a step): never at once, that threw him metres high
 wedged:[.03,1],                   // who hangs between stones and has not moved farther than that for so many seconds lies as well
 deep:-11,                         // below that nobody sees it any more
 bowl:[3.2,.42]};                  // so fast it still knocks somebody down, and so wide it is
const B0=BODY,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// the same number for the same body, joint and time
export const dice=(a,b=0,c=0)=>{let h=Math.imul(a+1|0,0x9E3779B1)^Math.imul(b+7|0,0x85EBCA77)^Math.imul(c+13|0,0xC2B2AE3D);h=Math.imul(h^h>>>15,0x2C1B3C6D);h=Math.imul(h^h>>>12,0x297A2D39);return((h^h>>>15)>>>0)/4294967296};
export class Thrown{
 constructor({ground,solids=[]}={}){this.ground=ground;this.solids=solids;this.all=[];this.left=0;this.ticks=0;this.on=null;this.standing=null;this.bowls=null}
 say(what,b,x,y,z,v){this.on?.(what,{body:b,x,y,z,v})}
 throw({rig,points,v=[0,0,0],spin=[0,0,0],seed=0,id=null}){const n=rig.r.length,x=Float64Array.from(points),o=new Float64Array(n*3),m=rig.m||new Array(n).fill(1),h=TICK;let M=0,cx=0,cy=0,cz=0;for(let i=0;i<n;i++){M+=m[i];cx+=x[i*3]*m[i];cy+=x[i*3+1]*m[i];cz+=x[i*3+2]*m[i]}cx/=M;cy/=M;cz/=M;
  for(let i=0;i<n;i++){const a=x[i*3]-cx,b=x[i*3+1]-cy,c=x[i*3+2]-cz;o[i*3]=x[i*3]-(v[0]+spin[1]*c-spin[2]*b)*h;o[i*3+1]=x[i*3+1]-(v[1]+spin[2]*a-spin[0]*c)*h;o[i*3+2]=x[i*3+2]-(v[2]+spin[0]*b-spin[1]*a)*h}
  const far=([a,b])=>Math.hypot(x[a*3]-x[b*3],x[a*3+1]-x[b*3+1],x[a*3+2]-x[b*3+2]);
  const b={id,seed,rig,n,x,o,was:x.slice(),m,w:m.map(q=>1/q),M,len:rig.sticks.map(far),
   /* what is nearer than it should be at the start is let come apart in its own time: nothing jumps */near:(rig.keep||[]).map(k=>Math.min(k[2],far(k))),joints:rig.joints.map(j=>({a:j[0],b:j[1],hold:j[2]??1,on:true})),vin:new Float64Array(n*3),c:[cx,cy,cz],v:[...v],t:0,rest:0,hits:0,asleep:false,gone:false,loose:0,met:new Set(id===null?[]:[id]),/* what is still in the snow when he is struck comes up out of it bit by bit */under:Array.from({length:n},(_,i)=>{const g=this.ground(x[i*3],x[i*3+2])-(x[i*3+1]-rig.r[i]);return g>.04&&g<1.6}),touch:new Uint8Array(n),nrm:new Float64Array(n*3)};this.all.push(b);return b}
 drop(b){const i=this.all.indexOf(b);if(i>=0)this.all.splice(i,1)}
 clear(){this.all.length=0;this.left=0}
 get awake(){let n=0;for(const b of this.all)if(!b.asleep&&!b.gone)n++;return n}
 step(dt){this.left+=dt;for(let k=0;this.left>=TICK-1e-9&&k<40;k++){this.left-=TICK;this.tick()}if(this.left>=TICK)this.left=0/* the page stood still for long */;this.left=Math.max(0,this.left)}
 tick(){this.ticks++;const L=this.all;for(let i=0;i<L.length;i++){/* whoever is bowled over joins in at once, in the same step */const b=L[i];if(!b.asleep&&!b.gone)this.move(b)}}
 // where its points are for this picture: between the last two steps
 read(b,out){const k=b.asleep?1:cl(this.left/TICK),x=b.x,w=b.was;for(let i=0;i<x.length;i++)out[i]=w[i]+(x[i]-w[i])*k;return out}

 move(b){const {x,o,w,rig,vin,touch}=b,n=b.n,h=TICK,fall=GROUND.g*h*h,air=1-B0.air;b.was.set(x);b.t+=h;touch.fill(0);
  for(let i=0;i<n*3;i+=3){for(let q=0;q<3;q++){const d=(x[i+q]-o[i+q])*air;vin[i+q]=d;o[i+q]=x[i+q];x[i+q]+=d}x[i+1]-=fall;vin[i+1]-=fall}
  for(let k=0;k<B0.turns;k++){for(const j of b.joints)if(j.on)this.hold(b,j.a,j.b,0);for(let i=0;i<rig.sticks.length;i++)this.hold(b,rig.sticks[i][0],rig.sticks[i][1],b.len[i]);if(!b.loose&&rig.keep)for(let i=0;i<rig.keep.length;i++)this.apart(b,rig.keep[i][0],rig.keep[i][1],b.near[i]);if(k>=B0.turns-3)for(let i=0;i<n;i++)this.meet(b,i)}
  // what the ground does to the speed of whatever touches it: a little back up, and it holds on to the rest
  let hard=0,at=-1;for(let i=0;i<n;i++)if(touch[i]){const p=i*3,nx=b.nrm[p],ny=b.nrm[p+1],nz=b.nrm[p+2],into=-(vin[p]*nx+vin[p+1]*ny+vin[p+2]*nz);let vx=x[p]-o[p],vy=x[p+1]-o[p+1],vz=x[p+2]-o[p+2];const vn=vx*nx+vy*ny+vz*nz;let tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz;const back=into>1.1*h?into*(touch[i]>1?.22:GROUND.bounce):Math.max(0,Math.min(vn,.25*h)),l=Math.hypot(tx,ty,tz),grip=GROUND.rub*(Math.max(0,into)*(1+GROUND.bounce)+fall*.5),k=l>1e-9?Math.max(0,1-grip/l)*(touch[i]>1?1:.9985):0;tx*=k;ty*=k;tz*=k;o[p]=x[p]-tx-nx*back;o[p+1]=x[p+1]-ty-ny*back;o[p+2]=x[p+2]-tz-nz*back;if(into>hard){hard=into;at=i}}
  let cx=0,cy=0,cz=0,vx=0,vy=0,vz=0,fast=0,m=b.m;for(let i=0;i<n;i++){const p=i*3,a=x[p]-o[p],c=x[p+1]-o[p+1],d=x[p+2]-o[p+2];cx+=x[p]*m[i];cy+=x[p+1]*m[i];cz+=x[p+2]*m[i];vx+=a*m[i];vy+=c*m[i];vz+=d*m[i];fast=Math.max(fast,a*a+c*c+d*d)}b.c[0]=cx/b.M;b.c[1]=cy/b.M;b.c[2]=cz/b.M;b.v[0]=vx/b.M/h;b.v[1]=vy/b.M/h;b.v[2]=vz/b.M/h;
  hard/=h;if(hard>1.6){const p=at*3;b.hits++;if(b.t-(b.said??-1)>.07||hard>(b.loud||0)*1.3){b.said=b.t;b.loud=hard;this.say(touch[at]>1?'wall':'lands',b,x[p],x[p+1],x[p+2],hard)}}
  if(hard>B0.breaks[0])this.crack(b,hard,at);
  if(b.c[1]<B0.deep){b.gone=true;this.say('gone',b,...b.c,0);return}
  b.rest=fast<(B0.still*h)**2?b.rest+h:0;if(b.rest>B0.for||this.stuck(b)||b.t>B0.most&&b.c[1]>B0.deep&&Math.hypot(...b.v)<1.5){b.asleep=true;b.was.set(x);this.say('rests',b,...b.c,0);return}
  this.bowl(b)}
 hold(b,i,j,len){const x=b.x,w=b.w,p=i*3,q=j*3,a=x[q]-x[p],c=x[q+1]-x[p+1],d=x[q+2]-x[p+2],W=w[i]+w[j];if(len===0){const u=w[i]/W,v=w[j]/W;x[p]+=a*u;x[p+1]+=c*u;x[p+2]+=d*u;x[q]-=a*v;x[q+1]-=c*v;x[q+2]-=d*v;return}const l=Math.sqrt(a*a+c*c+d*d);if(l<1e-9)return;const k=(l-len)/l/W,u=k*w[i],v=k*w[j];x[p]+=a*u;x[p+1]+=c*u;x[p+2]+=d*u;x[q]-=a*v;x[q+1]-=c*v;x[q+2]-=d*v}
 apart(b,i,j,len){const x=b.x,p=i*3,q=j*3,a=x[q]-x[p],c=x[q+1]-x[p+1],d=x[q+2]-x[p+2];if(a*a+c*c+d*d<len*len)this.hold(b,i,j,len)}
 // one point and the world: the ground under it, a wall before it, a post beside it
 meet(b,i){const x=b.x,o=b.o,p=i*3,r=b.rig.r[i];let g=this.ground(x[p],x[p+2]);
  if(b.under[i]){if(x[p+1]-r<g-.02&&b.t<.8){x[p+1]+=.005;o[p+1]+=.005;return}b.under[i]=false}
  if(g-x[p+1]>B0.ledge){/* it went into the side of something: back to where it was, and off it */const X=x[p],Z=x[p+2],a=this.ground(X,o[p+2])-x[p+1]>B0.ledge,c=this.ground(o[p],Z)-x[p+1]>B0.ledge,both=a===c;let nx=0,nz=0;if(a||both){x[p]=o[p];nx=X>o[p]?-1:1}if(c||both){x[p+2]=o[p+2];nz=Z>o[p+2]?-1:1}if(both){const dx=o[p]-X,dz=o[p+2]-Z,l=Math.hypot(dx,dz)||1;nx=dx/l;nz=dz/l}
   g=this.ground(x[p],x[p+2]);if(g-x[p+1]>B0.ledge){/* it was in there already: slowly up and out */this.lift(b,p,g+r);nx=nz=0}this.lean(b,i,nx,0,nz,2);if(!(g-x[p+1]>B0.ledge)&&x[p+1]-r<g)this.lift(b,p,g+r);return}
  if(x[p+1]-r<g){this.lift(b,p,g+r);const e=.07,a=this.ground(x[p]+e,x[p+2]),c=this.ground(x[p],x[p+2]+e),dx=Math.abs(a-g)<e*1.2?(a-g)/e:0,dz=Math.abs(c-g)<e*1.2?(c-g)/e:0,l=Math.hypot(dx,1,dz);this.lean(b,i,-dx/l,1/l,-dz/l,1)}
  for(const s of this.solids){const dx=x[p]-s[0],dz=x[p+2]-s[1],R=s[2]+r,d2=dx*dx+dz*dz;if(d2>=R*R||x[p+1]>(s[3]??1e9))continue;const d=Math.sqrt(d2)||1e-6;x[p]=s[0]+dx/d*R;x[p+2]=s[1]+dz/d*R;this.lean(b,i,dx/d,0,dz/d,2)}}
 // up to the height y of the ground there. What he came down in this step is given back at once. Where the ground itself is higher than he was (a stone's edge, a third of a metre at most) he is raised little by little, and being raised is no speed: o goes with him. In one go it was forty metres a second for that point, and for whatever hangs on it
 lift(b,p,y){const {x,o}=b,from=Math.max(x[p+1],Math.min(y,o[p+1]));if(from>=y){x[p+1]=y;return}b.wedge??={at:x.slice(),t:0};x[p+1]=o[p+1]=Math.min(y,from+B0.climb)}
 // he trembles between stones and gets nowhere
 stuck(b){const w=b.wedge,[far,long]=B0.wedged;if(!w)return false;const x=b.x,a=w.at;for(let i=0;i<x.length;i++)if(Math.abs(x[i]-a[i])>far&&x[i-i%3+1]>B0.deep/* a bone that is down there is none of his any more */){a.set(x);w.t=0;return false}w.t+=TICK;return w.t>long}
 lean(b,i,x,y,z,k){if(b.touch[i]>k||x===0&&y===0&&z===0)return;const p=i*3;b.touch[i]=k;b.nrm[p]=x;b.nrm[p+1]=y;b.nrm[p+2]=z}
 // it came down hard: joints give, the weak ones first, and what they held goes its own way
 crack(b,v,at){const [from,span]=B0.breaks,k=cl((v-from)/span)*.85+.1,R=(j,q)=>dice(b.seed,j*5+q,b.hits),S=b.rig.seg,J=b.joints;let n=0;J.forEach((j,i)=>{if(!j.on||R(i,0)>k/j.hold)return;j.on=false;n++;if(!S)return;const s=S[j.b],a=R(i,1)*6.2832,u=(B0.apart[0]+B0.apart[1]*R(i,2))*TICK*Math.min(1.6,v/8),up=u*(.25+.6*R(i,3)),X=Math.cos(a)*u,Z=Math.sin(a)*u;for(let p=0;p<b.n;p++)if(S[p]===s){const f=.4+1.2*dice(b.seed,p,i);b.o[p*3]-=X*f;b.o[p*3+1]-=up*f;b.o[p*3+2]-=Z*f}});if(n){b.loose+=n;b.rest=0;const p=at*3;this.say('breaks',b,b.x[p],b.x[p+1],b.x[p+2],v)}}
 // it flies into somebody who still stands: down he goes as well, and it loses some of its way
 bowl(b){if(!this.standing||!this.bowls)return;const [vx,vy,vz]=b.v,s=Math.hypot(vx,vz);if(s<B0.bowl[0])return;for(const t of this.standing()){if(b.met.has(t.id))continue;const dx=t.x-b.c[0],dz=t.z-b.c[2],d=Math.hypot(dx,dz);if(d>t.r+B0.bowl[1]||b.c[1]<t.y-.1||b.c[1]>t.y+t.h+.25)continue;b.met.add(t.id);/* past his side rather than through his middle: he is thrown more to that side */const l=d||1,x=vx/s+dx/l*.5,z=vz/s+dz/l*.5,L=Math.hypot(x,z)||1;for(let i=0;i<b.n;i++)for(const q of [0,2])b.o[i*3+q]+=(b.x[i*3+q]-b.o[i*3+q])*.22;this.bowls(t,{way:[x/L,z/L],speed:s,by:b});if(b.gone)return}}
}
