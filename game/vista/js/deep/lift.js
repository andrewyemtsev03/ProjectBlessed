/* THE SINKING FLOOR: the disc goes N.deep metres down in N.sink seconds and up again, the weight the same way against it, and whoever stands on it goes along. While it sinks for the first time the Rope men swing over from the wall, one after the other */
import * as THREE from 'three';import {N} from './numbers.js';import {LIFT,cl,ss} from './ground.js';
const UP=new THREE.Vector3(0,1,0),D=new THREE.Vector3(),TOP=17,SWING=1.25;
export class Lift{
 constructor({disc,man,lines}){Object.assign(this,{disc,man,lines});this.at=0;this.v=0;this.to=0;this.came=-1;this.men=[]}
 get moves(){return this.at!==this.to}
 // all of it as on the first day, with Rope men of its own
 begin(F){this.at=this.to=this.v=0;this.came=-1;LIFT.h=0;this.sets();const M=F.him;if(!this.kind){const b=M.packs[0].all[0];this.kind={table:b.K,herd:b.herd,voice:b.voice}}for(const p of [...M.packs])M.lifts(p);const k=this.kind,L=k.herd.herd?.L;if(L)for(const r of L){if(r.fn)r.fn.length=0;r.reset?.()}
  const p=this.pack=M.settles({a:{id:'disc',x:LIFT.x,z:LIFT.z,r:5.5},k,n:LIFT.men,slots:Array.from({length:LIFT.men},(_,i)=>i)});p.comes=()=>{};/* who comes, and when, is said here */this.men=p.all.map((b,i)=>{/* never straight up the screen, where the brake stands */const a=(i-(LIFT.men-1)/2)*.62+.31,c=Math.cos(a),s=Math.sin(a),w=[LIFT.UP[0]*c-LIFT.UP[1]*s,LIFT.UP[0]*s+LIFT.UP[1]*c];b.absent=true;b.b?.hide?.();return{b,w,t:-1,from:Math.min(11,13/Math.max(.1,c)-6.2),/* the last one only when the floor is past the pale band in the wall and the weight is by */when:(i&&i===LIFT.men-1?19:3+i*2.6)*N.sink/30,line:this.lines[i]}});for(const l of this.lines)l.position.y=-60}
 // the lever he stands at, if any
 lever(p){return LIFT.levers.find(l=>Math.hypot(p.x-l.x,p.z-l.z)<2.1&&(l.on==='disc'?LIFT.zone(p.x,p.z)==='disc':LIFT.zone(p.x,p.z)===l.on))||null}
 pull(p){const l=this.lever(p);if(!l)return false;if(this.moves)return true;const to=l.on==='disc'?1-this.to:l.on==='in'?0:1;if(to===this.to)return true;this.to=to;if(this.came<0&&l.on==='disc')this.came=0;return true}
 sets(){this.disc.position.y=LIFT.h;this.man.position.y=-N.deep-LIFT.h;/* the one light falls deeper and deeper, and is as bright on the floor at the end as in the middle: daylight does not grow less over fifteen metres, a lamp does */if(this.key)this.key.up=(.30+.70*ss(0,.8,this.at))}
 step(dt,F,here){const was=LIFT.h;if(this.at!==this.to){/* it starts and stops softly */const s=Math.sign(this.to-this.at),left=Math.abs(this.to-this.at),full=1/Math.max(1,N.sink-1.5);this.v+=(full-this.v)*Math.min(1,dt*1.3);const v=Math.min(this.v,Math.max(.006,left*1.1));this.at=left<=v*dt+1e-5?this.to:this.at+s*v*dt;LIFT.h=-N.deep*this.at;this.sets()}else this.v=0;
  const dy=LIFT.h-was,p=F.pos;if(dy){if(LIFT.zone(p.x,p.z)==='disc'&&!F.fallen)p.y+=dy;for(const b of F.him.all)if(!b.absent&&LIFT.zone(b.x,b.z)==='disc')b.y+=dy;/* and what is drawn on the floor before a blow */for(const k of['tl','bl','ml','el']){const q=F.fx?.[k];if(q&&typeof q.y==='number')q.y+=dy}}
  if(this.came>=0&&here)this.comes(dt,F)}
 comes(dt,F){this.came+=dt;this.men.forEach((m,i)=>{const b=m.b,l=m.line;if(m.t<0){if(this.came<m.when)return;m.t=0;b.b?.hide?.(false);b.play?.('idle')}if(m.t>SWING+2.5)return;m.t+=dt;const u=cl(m.t/SWING),out=6.2+m.from*(1-u)**1.4,high=9*(1-u)**2,x=LIFT.x+m.w[0]*out,z=LIFT.z+m.w[1]*out;
   if(b.absent){b.x=x;b.z=z;b.y=LIFT.h;b.face=Math.atan2(F.pos.x-x,F.pos.z-z);b.b?.place(x,LIFT.h+high,z,b.face);b.b?.step(dt);if(u>=1){b.absent=false;b.seat=[x,z];b.role='rest';b.pose('idle');b.cool=1.2;b.alerted?.(.1)}}
   /* his rope: from high in the shaft to his hands, and then up and away */const a=m.t-SWING,y0=LIFT.h+high+1.6+Math.max(0,a)**2*9,tx=LIFT.x+m.w[0]*13,ty=TOP,tz=LIFT.z+m.w[1]*13;if(y0>ty-1){l.position.y=-60;return}D.set(tx-x,ty-y0,tz-z);l.position.set(x,y0,z);l.scale.set(1,D.length(),1);l.quaternion.setFromUnitVectors(UP,D.normalize())})}
}
