// What moves at the lamp in the hall of the sea cave (js/shore-lamp.js hangs it up): its flame, which leans where the air goes, and the drop that lets go of the lintel beside it every few seconds and falls into the water on the landing (wgsl/shore-flame.wgsl). The water is told where it strikes and when (gpu/shore-sea.js: rings), and the ear too.
// The air: something breathes at the foot of the stair. Slowly, in and out, and the flame goes with it toward the gap beside the stone. Nobody says so; one sees it
import {Sphere,Vector3} from 'three';
export const FILES=['shore-flame'];
const HIGH=.95/* the flame, metres */,FOOT=.19/* its foot under the middle of it all */,POWER=5/* of its image in the water */,FALL=9.81,R=Math.random;
export class Lamp{
 constructor(w){const A=w.place.anchors,L=A?.islandlamp;this.rings=[[0,0,9,0],[0,0,9,0]];if(!L)return;this.w=w;const g=this.g=w.g,a=A.gateway.rotationY;this.at=L.at;this.drip=L.drip;this.into=[Math.sin(a),Math.cos(a)];this.f=new Float32Array(16);this.f.set([L.at[0],L.at[1]-FOOT,L.at[2],HIGH,0,0,1,.23]);this.f[11]=-1;this.A=g.buf('island lamp',this.f.byteLength,GPUBufferUsage.UNIFORM);this.flame=g.draw('lamp flame',['shore-flame'],{targets:['rgba16float'],blend:'over'});this.halo=g.draw('lamp halo',['shore-flame'],{vs:'vH',fs:'fH',targets:['rgba16float'],blend:'add'});this.drop=g.draw('cave drop',['shore-flame'],{vs:'vD',fs:'fD',targets:['rgba16float'],blend:'over'});
  this.bright=POWER;this.ball=new Sphere(new Vector3(L.at[0],2,L.at[2]),3);this.wait=1;this.t=-1;w.shine.push((p,tD)=>this.draw(p,tD))}
 step(dt,t){for(const r of this.rings)r[2]+=dt;if(!this.w)return;this.near=!this.w.view||this.w.view.intersectsSphere(this.ball);const f=this.f,l=this.lamp??=this.w.lamps.find(l=>l.cave),up=l?.live.value.w??1;
  /* one breath is nine seconds, and no two are alike */const b=.55*Math.sin(t*.70)+.30*Math.sin(t*.43+1.3)+.15*Math.sin(t*1.9),s=.30+.24*b,x=.05*Math.sin(t*2.3+.7)+.03*Math.sin(t*5.1);f[4]=this.into[0]*s-this.into[1]*x;f[5]=this.into[1]*s+this.into[0]*x;f[3]=HIGH*(.94-.10*b+.12*(up-.9));f[6]=.45+.55*up;this.bright=POWER*f[6];
  f[12]=3.4*up;f[13]=1.6*up;f[14]=.5*up;
  const D=this.drip;if(!D)return;if(this.t<0){if((this.wait-=dt)<0){this.t=0;/* now and then a second one comes right after */this.wait=R()<.22?.35+R()*.3:1.7+R()*2.6}}else if((this.t+=dt)*this.t*FALL/2>D[1]-D[3]){this.t=-1;this.strike(D)}f.set([D[0],D[1],D[2]],8);f[11]=this.t}
 // it strikes: a ring runs out, a few finer drops jump up
 strike([x,,z,y]){this.rings.pop();this.rings.unshift([x,z,0,.8+.4*R()]);if(!this.near)return;const a=this.w.weather;for(let i=0;i<4;i++){const q=R()*6.283,v=.25+.45*R();a.grain?.(x,y+.02,z,Math.sin(q)*v,.9+1.0*R(),Math.cos(q)*v,2.0032+.003*R())}this.w.place.snd?.play?.('cave_drip',x,z,{k:.55+.4*R(),y,vary:2})}
 draw(p,tD){if(!this.near||!this.flame.p||!this.drop.p||!this.halo.p)return;this.g.d.queue.writeBuffer(this.A,0,this.f);const r={A:this.A,tD};this.halo.use(p,r);p.draw(6);this.flame.use(p,r);p.draw(6);if(this.t>=0){this.drop.use(p,r);p.draw(6)}}
}
