// What the place tells the sound (sound.js): where the listener stands, the same wind that moves the picture, and every step, drip, snow slide and crow at the moment it is seen.
import {createSound} from './sound.js';
const cl=x=>Math.max(0,Math.min(1,x));
export class Ear{
 constructor(world,rig){this.w=world;this.rig=rig;this.off=localStorage.getItem('vista-mute')==='1';const P=world.place,F=(P.fires||[])[0]?.pos;this.s=createSound({base:new URL('../snd/',import.meta.url).href,...(P.hear||{}),...(F&&!P.hear?.alcove?{alcove:{pos:F,radius:3.5}}:{})});this.s.mute(this.off);this.n={};this.mem=new Map();this.flown=0;
  const go=()=>{removeEventListener('pointerdown',go);removeEventListener('keydown',go);this.s.start()};addEventListener('pointerdown',go);addEventListener('keydown',go);/* all the slow work now, not in the picture of the first key */try{this.s.prepare()}catch(e){console.warn('[sound]',e.message)}
  if(world.subject)world.subject.onStep=(x,y,z,run)=>{/* running sideways or backwards both boots may come down in one moment: that is one step to the ear, not two */const now=performance.now();if(now-(this.trod??-1e3)<110)return;this.trod=now;const on=this.under(x,y,z);/* how he goes, and on which of his feet: the one that stands there */let side=0,d=9;for(const f of world.subject.feet||[]){const e=f.toe?.matrixWorld.elements,q=e?Math.hypot(e[12]-x,e[14]-z):9;if(q<d){d=q;side=f.s}}this.tell('footstep',{pos:[x,y,z],surface:on,weight:run?1.25:.95,gait:!run?'walk':world.subject.dash>.5?'sprint':'run',side});};
  /* a vulture flies up or has come down again (gpu/court-birds.js) */if(world.own?.birds)world.own.birds.on=(k,b)=>this.tell('bird',k,b.p.toArray());
  if(P.parts?.crows)P.parts.crows.on=b=>this.tell('crow',b.p.toArray(),{wings:true});}
 tell(k,...a){this.n[k]=(this.n[k]||0)+1;this.last=[k,...a];this.s[k](...a)}
 // the ground under a boot, read from the same warmth that melts the snow in the picture
 under(x,y,z){const P=this.w.place;for(const h of P.heat||[])if(1-Math.hypot(x-h.pos[0],(y-h.pos[1])*1.3,z-h.pos[2])/h.radius>.10)return'wetstone';return P.under?.(x,z)||'snow'}
 toggle(){this.off=!this.off;localStorage.setItem('vista-mute',this.off?'1':'0');this.s.mute(this.off);return this.off}
 // how strongly a thing moves: rises at once, dies away slowly
 str(k,v,dt){const o=this.mem.get(k)||0,n=v>o?o+(v-o)*(1-Math.exp(-dt*10)):o+(v-o)*(1-Math.exp(-dt*1.6));this.mem.set(k,n);return n}
 step(dt){const w=this.w,P=w.place,W=w.wind,t=w.t,p=w.subject?.p||{x:0,y:0,z:0},r=this.rig.cam.matrixWorld.elements,L=Math.hypot(r[0],r[2])||1;if(!(dt>0))return;
  const st={listener:p,right:{x:r[0]/L,z:r[2]/L},wind:{strength:cl(W.speed(p.x,p.z)/(W.base+W.more)),gust:W.gust(p.x,p.z),direction:{x:W.x,z:W.z}},hour:w.clock?.hours,fires:[]};
  for(const f of P.fires||[]){const l=w.lamps.find(l=>l.kind==='fire');st.fires.push({pos:f.pos,intensity:cl((l?.live.value.w??1)*.9)});}
  if(w.torch?.s)st.fires.push({pos:w.torch.p,intensity:cl(.20+.16*w.torch.l.live.value.w+.05*w.torch.v.length())});
  const q=P.parts||{},h=q.hung;if(h){const v=(i)=>{const k=i*3;return Math.hypot(h.x[k]-h.o[k],h.x[k+1]-h.o[k+1],h.x[k+2]-h.o[k+2])*120};
   st.chains=h.chains.map((c,i)=>{const m=c.s+(c.n>>1),k=m*3;return{pos:[h.x[k],h.x[k+1],h.x[k+2]],swing:this.str('c'+i,cl(Math.max(v(m),v(c.s+(c.n>>2)))/1.7),dt)}});
   st.ribbons=h.rib.map((c,i)=>{const m=c.s+c.m,k=m*3;return{pos:[h.x[k],h.x[k+1],h.x[k+2]],flutter:this.str('r'+i,cl(v(m)/3.4),dt)}});}
  if(q.swings)st.lanterns=q.swings.map((s,i)=>({pos:s.g.position,swing:this.str('l'+i,cl(Math.hypot(s.v[0],s.v[1])/.9),dt)}));if(w.own?.burning)st.lamps=w.own.burning;for(const c of w.weather.calls?.splice(0)||[])this.tell(...c);this.st=st;this.s.update(dt,st);
  // drops land and loads of snow let go when the picture shows it
  for(const d of w.weather.drops||[]){const a=(t/d.T+d.ph)%1*d.T;if(a>=d.fall&&a-dt<d.fall)this.tell('drip',d.pos);}
  for(const s of P.slides||[]){const a=(t+(s.at??0))%(s.every??11);if(a>=.45&&a-dt<.45)this.tell('snowslide',s.a.map((v,i)=>(v+s.b[i])/2));}
  // one of those that cross over calls now and then
  if(q.crows&&(this.flown-=dt)<0){const b=q.crows.b.find(b=>b.mode==='pass'&&Math.hypot(b.p.x-p.x,b.p.z-p.z)<11&&b.p.y>-50);if(b){this.tell('crow',b.p.toArray(),{wings:false});this.flown=17+Math.random()*20;}else this.flown=.5;}}
}
