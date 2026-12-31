// What flies over the sand of the Lost Shore: dust and grains under his boots, drops where he wades, and whatever a fight throws up. It moves as in the red canyon court (court-air.js: kick, roll, burst) and is drawn in the colours of this beach (wgsl/shore-dust.wgsl). No sand runs here and none is in the wind.
import {frame} from './frame.js';import {Air as Dust,FILES as AIR} from './court-air.js';
export const FILES=['shore-dust',...AIR];
const PUFFS=640,GRAINS=2048,R=Math.random,pn=()=>R()+R()-1;// as many as court-air.js keeps
export class Air extends Dust{
 constructor(w,p){super(w,{...p,falls:[{top:[0,-60,0],to:[0,-61,0],width:.1}]});this.falls=[];this.f.fill(0);for(const [k,n] of [['puff','Puff'],['grain','Grain']])this.k[k]=w.g.draw('shore '+k,['shore-dust'],{vs:'v'+n,fs:'f'+n,targets:['rgba16float'],blend:'over'})}
 // how deep the water stands at a place, and how far that is from the sea (metres inland)
 at(x,z){const G=this.w.place.land;return{deep:Math.max(G.pick('L',x,z),0)-G.ground(x,z),S:G.pick('S',x,z)}}
 // drops from the water's face, outward and up. k: how hard
 spray(x,z,r,n,k,dx=0,dz=0){const G=this.w.place.land,y=Math.max(G.pick('L',x,z),0,G.ground(x,z));for(let i=0;i<n;i++){const a=R()*6.283,v=(.35+R())*k,q=r*(.5+.5*R());this.grain(x+Math.sin(a)*q,y+.02,z+Math.cos(a)*q,Math.sin(a)*v+dx,(.7+1.9*R())*(.55+.45*k),Math.cos(a)*v+dz,2.0045+.0105*R()*R())}}
 kick(x,y,z){const o=this.w.own,v=Math.min(1.6,(o?.speed||0)/3),{deep,S}=this.at(x,z);if(deep>.03)return this.spray(x,z,.10,10+30*v,.5+.5*v,(o?.vx||0)*.30,(o?.vz||0)*.30);
  /* damp sand gives off no dust, only a few crumbs */if(S<2.6){for(let i=0;i<2+5*v;i++)this.grain(x+pn()*.07,y+.02,z+pn()*.07,-(o?.vx||0)*.16+pn()*.5,.3+R()*.9*(.4+v),-(o?.vz||0)*.16+pn()*.5,.0034+.0036*R());return}super.kick(x,y,z)}
 burst(o){if(this.at(o.x,o.z).deep>.03)this.spray(o.x,o.z,(o.r??.5)*.8,70*(o.k??1),1.1+(o.k??1),o.dx,o.dz);else super.burst(o)}
 draw(pass,tD){const k=this.k,r={tD,S:this.s,D:this.db,U:this.ub,Q:this.q},go=(p,n)=>{p.use(pass,r);pass.draw(6,n)};if(frame.uTime.value-this.live<3.2){go(k.puff,PUFFS);go(k.grain,GRAINS)}}
}
