// The hot iron of the Broken Wheels under the open sun (court.js: roll). What warns by glowing has it hard here: sunlit stone is as bright as a glow, and a brighter glow only turns white like the stone.
// So the iron does what iron does by day: it goes black with scale and burns deep orange out of the black, hottest where it grinds; the oil in the wood smokes; sparks fly long and orange; the air above it trembles.
// It follows what the wheel says of itself (heat, ember, state), so it warns exactly as long as the wheel does (js/fight-pack.js). No outline, nothing that is not a light, a spark or smoke in the place.
// A wheel that winds up outside the picture is announced by the same things: they fly and shine in over the edge (reach). The camera stays with the hero.
import * as THREE from 'three';import {uniform,vec3,float,mix,smoothstep,max} from 'three/tsl';import {frame} from './frame.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),V=new THREE.Vector3(),W=new THREE.Vector3();
// t: how hot a spot is. Black scale, cherry, orange, and yellow only in the core
const incandescent=t=>mix(mix(vec3(.62,.020,.0).mul(t.mul(1.7)),vec3(2.15,.185,.0),smoothstep(.26,.70,t)),vec3(4.3,.80,.03),smoothstep(.84,1.16,t));
const paint=(H,S)=>({al,ro,me,em,PN,P,n3})=>{const a=n3(PN.mul(1.9).add(.17)).r,b=n3(PN.mul(6.3).add(.6)).g,t=H.mul(a.mul(1.05).add(b.mul(.80)).sub(.17)).toVar('ironT'),scale=smoothstep(.06,.34,t);
 al.assign(mix(al,vec3(.020,.014,.012),scale.mul(.92)));ro.assign(mix(ro,.78,scale));me.mulAssign(scale.mul(.8).oneMinus());em.addAssign(incandescent(t).mul(smoothstep(.05,.22,t)).mul(S))};
// wood and rags beside it: singed and in soot as long as it glows
const singe=H=>({al})=>{al.mulAssign(vec3(1).sub(vec3(.38,.46,.52).mul(H)))};
export class Iron{
 constructor(world){this.w=world;this.of=new Map();this.air=[0,1].map(()=>({pos:[0,-90,0],height:.01}))}
 // a wheel comes into the court: its iron gets this surface, and its own way of saying how hot it is
 take(w){if(this.of.has(w)||!w.skins?.iron)return;const H=uniform(0),S=uniform(1),q={H,S,smoke:0,spark:0,in:null};for(const m of w.skins.iron)m.again?.({paint:paint(H,S)});for(const k of ['wood','man'])for(const m of w.skins[k]||[])m.again?.({paint:singe(H)});
  const old=w.glow.bind(w);w.glow=dt=>{old(dt);for(const m of w.skins.iron)m.uniforms?.uEmit?.value.set(0,0,0);const e=Math.max(w.heat,w.ember*.8);H.value=e**1.25*(1+.04*Math.sin(w.clock*23)+.03*Math.sin(w.clock*51))*(1-w.gone);/* less by night, when the eye and the film are open wide */S.value=.42+.58*cl((w.shine-2.2)/2.3)};this.of.set(w,q)}
 // where the ground between a wheel and the hero comes into the picture: null while enough of the wheel is to be seen
 edge(p,s){const on=(x,y,z)=>{V.set(x,y,z).applyMatrix4(frame.uVPn.value);return Math.max(Math.abs(V.x)-.98,-V.y-.96,V.y-.98)},out=on(p.x,p.y+.62,p.z);if(out<-.06)return null;const dx=s.x-p.x,dz=s.z-p.z,l=Math.hypot(dx,dz)||1;let a=0,b=1;for(let i=0;i<9;i++){const m=(a+b)/2;if(on(p.x+dx*m,p.y+.05,p.z+dz*m)>-.03)a=m;else b=m}return{x:p.x+dx*b,z:p.z+dz*b,d:b*l,l,ux:dx/l,uz:dz/l,k:cl((out+.06)/.10)}}
 step(dt){const s=this.w.subject,g=this.w.fx?.g,A=this.w.weather,hot=[];
  for(const [w,q] of this.of){const p=w.root.position,h=w.root.visible===false?0:cl(q.H.value),S=w.state,go=S==='wind'||S==='charge';q.in=null;if(h<.10)continue;hot.push([h,p,w]);if(!(dt>0))continue;const y=w.root.rotation.y,fx=Math.sin(y),fz=Math.cos(y),lie=w.fell?.12:1;
   if(s&&go&&!w.fell)q.in=this.edge(p,s.p);if(!g)continue;
   /* oil and old grease in the wood: thin black smoke off the whole rim, carried away by the wind */q.smoke+=dt*h*h*(go?46:11);for(;q.smoke>1;q.smoke--){const a=R()*6.283,r=.56*w.size/1.25;g.puff(p.x+fx*Math.cos(a)*r+pn()*.06,p.y+(.62+Math.sin(a)*.58)*lie*w.size/1.25+.05,p.z+fz*Math.cos(a)*r+pn()*.06,pn()*.25,.8+R()*.9,pn()*.25,.9+R()*.9,.17+.17*R(),.95+.45*h,1)}
   /* long orange sparks, torn off where the rim grinds */if(go&&!w.fell){q.spark+=dt*(S==='wind'?270:190)*h*h;for(;q.spark>1;q.spark--){const v=2.2+5.5*R()*h,o=pn()*.42;this.spark(p.x-fx*.12+pn()*.05,p.y+.05,p.z-fz*.12+pn()*.05,(-fx+fz*o)*v,.8+R()*4.2*h,(-fz-fx*o)*v,g,A)}}
   if(q.in&&S==='wind')this.reach(w,q,h,dt,g,A)}
  /* the air over the hottest two */hot.sort((a,b)=>b[0]-a[0]);const Z=this.w.haze;this.air.forEach((a,i)=>{const o=hot[i],at=Z.indexOf(a);if(!o){if(at>=0)Z.splice(at,1);return}a.pos[0]=o[1].x;a.pos[1]=o[1].y+.10;a.pos[2]=o[1].z;a.height=1.15*Math.sqrt(o[0]);if(at<0)Z.push(a)})}
 // most of them are splinters that cover the stone behind them; one in five is a spark of the fight's own, which lights what it flies past
 spark(x,y,z,vx,vy,vz,g,A){const s=.0075+R()*R()*.012;if(A?.ember&&R()>.2)A.ember(x,y,z,vx,vy,vz,s);else g.bit(x,y,z,vx,vy,vz,.4+R()*.6,s*1.5,1.3,1.2+R()*1.4)}
 // it winds up beyond the edge: sparks in a fan over the ground, dust and smoke that roll in before it
 reach(w,q,h,dt,g,A){const e=q.in,p=w.root.position,y=p.y;q.far=(q.far||0)+dt*(230+300*h)*e.k;for(;q.far>1;q.far--){const o=pn()*.55,ux=e.ux-e.uz*o,uz=e.uz+e.ux*o,j=e.d*(R()*.8+.1),to=e.d-j+.5+2.6*R(),T=.42+.30*R(),v=to/T*1.25,r=R();
   if(r<.62)this.spark(p.x+ux*j,y+.10,p.z+uz*j,ux*v,4.9*T+R()*.8,uz*v,g,A);
   else if(r<.78)A?.puff?.(p.x+ux*j,y+.12,p.z+uz*j,ux*v*.75,.5+R()*.9,uz*v*.75,.26+.26*R(),.9+R()*.8,.34);
   else if(r<.90)g.puff(p.x+ux*e.d*.8,y+.3+R()*.5,p.z+uz*e.d*.8,ux*(1.5+R()*2),.5+R()*.6,uz*(1.5+R()*2),1+R()*.8,.30+.26*R(),1.5,1);
   else A?.grain?.(p.x+ux*j,y+.06,p.z+uz*j,ux*v*1.2,1.2+R()*2.6,uz*v*1.2,.004+.007*R())}}
 // where the lamp of a wheel has to stand so that its pool of light lies in the picture, and how much stronger it is there: asked by js/fight-pack.js
 lamp(w){const q=this.of.get(w),e=q?.in,o=this.o??={x:0,y:0,z:0,k:1};o.x=o.y=o.z=0;o.k=1;if(e&&e.k>0){const m=Math.max(0,e.d-.25)*e.k;o.x=e.ux*m;o.z=e.uz*m;o.y=.75*e.k;/* higher up it makes a wide pool instead of a white spot */o.k=1+.5*e.k}return o}
}
