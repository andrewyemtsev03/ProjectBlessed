// The Last Door on this renderer: his body, moves and data are js/lastdoor.js as it is; his surfaces are made here, because on this one they can be alive: fire that climbs through the cracks of the oak and breathes, rain that runs down him, soot, the room of fire
// behind the leaves. His second lamp throws shadows as well: it hangs before the seam while he is shut and rides on the burning end of the beam: whatever stands about throws a long shadow away from it, and the shadows run round as the beam sweeps.
import * as THREE from 'three';export * from '../../js/lastdoor.js';import {createLastDoor as make,WEAR} from '../../js/lastdoor.js';import {fromGLTF} from '../material.js';
import {uniform,texture,vec2,vec3,float,mix,smoothstep,renderGroup,select,exp,max,Discard} from 'three/tsl';
// what the sculpts' colours are worth in rain and soot
const TINT={leaf:[.40,.34,.295],frame:[.36,.315,.28],back:[.38,.35,.325],iron:[.80,.74,.70],arm:[.86,.70,.61],leg:[.74,.60,.52]},SAT={leaf:1.15,frame:1.1,arm:1.2,leg:1.15};
export async function createLastDoor(ctx={}){if(ctx.material)return make(ctx);
 const clock=uniform(0,'float').setGroup(renderGroup),heat=uniform(0,'float').setGroup(renderGroup),surge=uniform(0,'float').setGroup(renderGroup),wide=uniform(0,'float').setGroup(renderGroup),front=uniform(new THREE.Vector3(0,0,1)).setGroup(renderGroup);
 // coals: from the dark red of what nearly went out to yellow, never white
 const coal=x=>vec3(1,.085,.008).mul(smoothstep(0,.35,x)).mul(.55).add(vec3(1,.30,.035).mul(smoothstep(.25,.9,x)).mul(1.5)).add(vec3(1,.62,.20).mul(smoothstep(.85,1.7,x)).mul(2.4));
 const wood=(m,n)=>{const T=m.emissiveMap,strong={leaf:1.15,frame:.50,back:.62}[n];return({al,ro,ao,em,uv,gx,gy,PN,G,Vw,flag,fA,c,sat,n3})=>{
   /* seen from the front no stone of his back stands in the room of fire */if(n==='back')Discard(PN.x.abs().lessThan(1.13).and(PN.y.greaterThan(1.2)).and(PN.y.lessThan(5.0)).and(PN.z.greaterThan(-.78)).and(Vw.dot(front).greaterThan(.45)));
   // the fire in the cracks: it climbs, dies down here and flares up there
   const g=texture(T,uv).grad(gx,gy).r.toVar(),near=texture(T,uv).grad(gx.add(vec2(.022,0)),gy.add(vec2(0,.022))).r.toVar(),q=PN.mul(vec3(.42,.30,.42)),a=n3(q.sub(vec3(0,clock.mul(.115),0))).g.toVar(),b=n3(PN.mul(1.7).sub(vec3(clock.mul(.05),clock.mul(.42),0))).r.toVar(),live=mix(float(.25),1.45,smoothstep(.30,.72,a.mul(.65).add(b.mul(.35)))).toVar();
   const lip=/* the burnt edges where the leaves meet, and the inside of the arch: coals under a crust, not a strip of light */n==='leaf'?smoothstep(.13,.05,PN.x.abs()):n==='frame'?float(1):float(0),crust=smoothstep(.40,.66,n3(PN.mul(vec3(2.1,2.9,2.1))).g).toVar();
   const x=g.mul(g).mul(heat).mul(live).mul(strong).mul(mix(float(1),crust.mul(.50).add(.05),lip)).min(1.45).toVar();
   // charred round every crack, and the char itself glows dully while he strains
   al.mulAssign(mix(float(1),.30,sat(near.mul(1.6))));em.addAssign(coal(x));em.addAssign(vec3(1,.13,.015).mul(near.mul(near)).mul(heat.mul(live)).mul(.10*strong).mul(ao));
   rain({al,ro,PN,G,fA,sat,n3,k:1});ash({em,c,al})}};
 // rain that runs down whatever stands upright: threads that wander, and drops that hurry down them
 const rain=({al,ro,PN,G,fA,sat,n3,k})=>{const s=float(1).sub(G.y.abs()).toVar(),w=n3(PN.mul(vec3(.9,.35,.9))).r.sub(.5).mul(.16),t=n3(vec3(PN.x.add(w).mul(5.2),PN.y.mul(.22).add(clock.mul(.050)),PN.z.add(w).mul(5.2))).g.toVar(),d=n3(vec3(PN.x.add(w).mul(5.2),PN.y.mul(1.1).add(clock.mul(.62)),PN.z.mul(5.2))).r,thread=smoothstep(.54,.70,t).mul(s).toVar(),run=thread.mul(smoothstep(.45,.75,d)).toVar();
   al.mulAssign(float(1).sub(thread.mul(.38*k)));ro.assign(mix(ro,.24,sat(thread.mul(.55).add(run.mul(.45))).mul(k)));fA.assign(max(fA,run.mul(.55*k)))};
 const ash=({em,c,al})=>{const g=cut.greaterThan(.0045),e=c.a.sub(cut);em.addAssign(select(g,vec3(1,.27,.03).mul(smoothstep(.030,0,e).mul(9).add(smoothstep(.12,.02,e).mul(2.2))),vec3(0)));al.mulAssign(select(g,mix(float(.06),1,smoothstep(.04,.26,e)),float(1)))};
 const skin=arm=>({al,ro,PN,G,fA,em,c,sat,n3,ao})=>{const m=n3(PN.mul(.55)).r.toVar(),f=n3(PN.mul(2.6)).g.toVar();
   // soot in the folds, blood under old skin
   const soot=sat(smoothstep(.42,.78,m.mul(.7).add(f.mul(.3))).mul(.75).add(ao.oneMinus().mul(.9))).toVar();al.assign(mix(al,al.mul(vec3(.34,.27,.24)),soot));al.mulAssign(mix(vec3(1),vec3(1.12,.86,.80),smoothstep(.55,.8,f).mul(.55)));
   // where the arm comes out of the wall the skin is black and dead, grown together with the stone
   if(arm){const root=smoothstep(.78,.10,PN.x.abs().add(f.sub(.5).mul(.35))).toVar();al.assign(mix(al,vec3(.030,.026,.023).mul(f.mul(1.2).add(.5)),root.mul(.94)));ro.assign(mix(ro,.9,root.mul(.7)))}
   rain({al,ro,PN,G,fA,sat,n3,k:.8});ash({em,c,al})};
 // the room of fire. Sheets of flame go up in it one behind the other, dark between them, white only at the root of the light
 const fire=({al,em,uv,n3,Vw,ro,me,ao,N,fA})=>{al.assign(vec3(0));/* it gives light and takes none: his own lamp hangs right before it */ro.assign(1);me.assign(0);ao.assign(0);fA.assign(0);N.assign(front.negate());const x=uv.x.sub(.5).toVar(),y=float(1).sub(uv.y).toVar(),t=clock;let sum=float(0);for(let i=0;i<3;i++){const s=1+i*.55,w=n3(vec3(x.mul(.55*s),y.mul(.35*s).sub(t.mul(.17+.05*i)),i*.31)).r.sub(.5).mul(.9),n=n3(vec3(x.add(w.mul(.35)).mul(2.3*s),y.mul(.62*s).sub(t.mul(.40+.13*i)),t.mul(.05).add(i*.37))).g;sum=sum.add(smoothstep(.46,.73,n).mul([.55,.45,.35][i]))}
   const f=sum.toVar(),core=exp(x.mul(x).mul(-9).sub(y.sub(.42).mul(y.sub(.42)).mul(4.2))).toVar(),h=f.mul(core.mul(1.15).add(.40)).add(core.mul(.06)).mul(surge.mul(.30).add(.85)).toVar();em.addAssign(vec3(1,.10,.010).mul(smoothstep(0,.5,h)).mul(.44).add(vec3(1,.30,.035).mul(smoothstep(.36,1.15,h)).mul(.85)).add(vec3(1,.55,.16).mul(smoothstep(1.10,1.80,h)).mul(1.5)).mul(wide).mul(/* from outside, between the stones, it is only a dull red */smoothstep(-.04,.16,Vw.dot(front)).mul(.95).add(.05)))};
 let cut=uniform(.004,'float').setGroup(renderGroup);
 const d=await make({...ctx,material:(m,kind)=>{const n=m.name.replace('door_',''),wd=n==='leaf'||n==='frame'||n==='back',s=fromGLTF(m,{ground:false,glaze:.12,dynamic:true,foliage:0,shelter:ctx.snow!==undefined?1:.8,cut:.004,...WEAR[n],snow:(WEAR[n]?.snow??0)*(ctx.snow??1),saturation:SAT[n]??1,...(TINT[n]?{tint:TINT[n]}:{}),emissiveMap:null,emissive:null,...(kind==='live'?{own:true,rest:true}:{}),paint:n==='mouth'?fire:wd?wood(m,n):n==='iron'?({al,ro,PN,G,fA,em,c,sat,n3})=>{rain({al,ro,PN,G,fA,sat,n3,k:.7});ash({em,c,al})}:skin(n==='arm')});s.name=m.name;/* js/lastdoor.js tells the glow as a colour: it goes to the numbers above instead */s.uniforms.uEmit={value:new THREE.Vector3()};return s}});
 const up=d.update;d.update=function(dt,o){up.call(this,dt,o);const L=this.lit;front.value.setFromMatrixColumn(this.G.Casing.matrixWorld,2);clock.value=(clock.value+dt*(1+.9*cl(this.surge)))%600;heat.value=this.heat*(this.gone>0?0:1);surge.value=cl(this.surge)+this.push*.5;wide.value=L*(this.state==='sleep'?.35+.65*this.near:1);cut.value=this.gone>0?.004+this.gone*.999:.004};
 Object.assign(d.lamps[1],{shadow:true,near:.04,skip:[]});return d}
const cl=x=>Math.max(0,Math.min(1.5,x));
