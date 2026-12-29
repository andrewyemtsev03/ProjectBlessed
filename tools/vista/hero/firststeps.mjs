// The first steps after a move that had his legs (a standing cut, a roll, a wound, a throw), at 30, 60 and 144 pictures a second: is each heard once, and only with the boot on the ground? node tools/vista/hero/firststeps.mjs [part of a name] [--trace] [--show] (a few seconds, no browser). HERO_JS=<file> tries another hero.js
// Compares what hero.js says to the sound (onStep), the snow (trail.foot) and the listeners (foot_down) with the boots he shows, seen from outside.
// silent: a boot came to stand as he walks off and nothing was said. twice: the same boot said again though it never left the ground. loose: said while the boot is up. uneven: sound, print and event are not one thing. Exits 1 if any of it happens
import {T} from './nopicture.mjs';
const only=process.argv.slice(2).find(a=>!a.startsWith('--'))||'',trace=process.argv.includes('--trace'),h=T.hero,V=T.THREE.Vector3,P=Math.PI,S={},bad={silent:0,twice:0,loose:0,uneven:0},sum={cases:0,stands:0,steps:0};h.skin=h.air=()=>{};
// what he does [clip, how, let go after s, fade, speed along the way he is thrown or goes, and which way that is against his first one]
const fades=(v,k)=>t=>v*Math.exp(-k*t),MOVES={'cut':[['attack_back',{loop:false},.37,.16,fades(4.6,22),0]],'two cuts':[['attack',{loop:false},.42,0,fades(4.6,22),0],['attack_back',{loop:false},.37,.16,()=>0,0]],roll:[['roll',{loop:false,fade:.05},.44,.13,t=>9.4*(1-(t/.44)**2*.75),0]],wound:[['hit',{loop:false,fade:.04},.5,.1,t=>Math.max(0,2.2-t*5),2.2]]};
for(const at of [.18,.3,.42])MOVES['thrown, up again '+at+' s in']=[['thrown',{speed:1.8},at,.24,()=>5,2.2]];
const WAYS={ahead:0,back:P,left:P/2,aslant:P/4};
for(const m in MOVES)for(const [w,a] of Object.entries(WAYS))for(let n=0;n<6;n++)for(const fps of [30,60,144])S[`${m}, off ${w}, begun ${(.5+n*.1).toFixed(1)} s, ${fps}`]={m:MOVES[m],a,at:.5+n*.1,fps};
for(const [name,c] of Object.entries(S)){if(!name.includes(only))continue;
 h.stop(0);T.pick();h.walkSword=false;h.drive=null;h.act=h.out=null;h.under?.clear();Object.assign(h,{phase:0,mix:0,go:0,dash:0,burst:0,low:0,back:1,way:0,calm:1,tilt:undefined,tiltL:undefined,stood:undefined});T.wind.t=0;
 const said=[],L=[],notes=[],dt=1/c.fps,say=(k,m)=>{bad[k]++;notes.push(k+' '+m)};let t=0,yaw=0,n=-1,t0=0,v=0,off=9;
 h.onStep=()=>said.push({k:'sound'});T.world.trail={foot:()=>said.push({k:'print'}),press(){}};T.world.weather={kick(){}};const deaf=h.onEvent((k,o)=>{if(k==='foot_down')said.push({k:'told',t,j:o.side==='right'?1:0,clip:o.clip,x:o.p.x,z:o.p.z})});
 for(let i=0;i<Math.round((c.at+2.1)*c.fps);i++){t=i*dt;
  if(n<0&&t>=c.at-1e-6||n>=0&&n<c.m.length&&t-t0>=c.m[n][2]-1e-6){const old=c.m[n];n++;t0=t;const m=c.m[n];if(m)h.play(m[0],{...m[1]});else{h.stop(old[3]);off=t}}
  const m=c.m[n],way=off<9?c.a:m?m[5]:0,face=off<9?c.a:0,d=((face-yaw+P)%(2*P)+2*P)%(2*P)-P;v=m?m[4](t-t0):off<9?v+(4.6-v)*(1-Math.exp(-14*dt)):4.6*(1-Math.exp(-14*t));yaw+=d*(1-Math.exp(-14*dt));
  h.yaw=yaw;h.drive={x:Math.sin(way)*v,z:Math.cos(way)*v,yaw};T.wind.t+=dt;h.step(dt,T.wind.t,T.world,0,0,true);
  L.push({t,v,act:h.act?.name,f:h.feet.map(f=>{const q=new V().setFromMatrixPosition(f.toe.matrixWorld);return{x:q.x,z:q.z,y:q.y-h.sole+.022}})})}
 deaf();h.onStep=null;T.world.trail=T.world.weather=null;sum.cases++;
 if(process.argv.includes('--show'))for(const q of L)if(q.t>off-.1&&q.t<off+.6)console.log(q.t.toFixed(3),q.act||'-',...q.f.map((f,j)=>'  '+'LR'[j]+' '+(f.y*100).toFixed(1)+' cm up, at '+f.x.toFixed(2)+' '+f.z.toFixed(2)+(said.some(s=>s.k==='told'&&s.j===j&&s.t===q.t)?' HEARD':'')));
 const told=said.filter(q=>q.k==='told'),many=k=>said.filter(q=>q.k===k).length;sum.steps+=told.length;if(many('sound')!==told.length||many('print')!==told.length)say('uneven',`sound ${many('sound')} print ${many('print')} event ${told.length}`);
 for(const j of [0,1]){const ev=told.filter(q=>q.j===j),B='LR'[j],stands=[],up=(a,b,h=.02)=>L.some(q=>q.t>a+1e-6&&q.t<=b+1e-6&&q.f[j].y>h);
  const still=L.map((q,i)=>i>0&&Math.hypot(q.f[j].x-L[i-1].f[j].x,q.f[j].z-L[i-1].f[j].z)*c.fps<.25&&q.f[j].y<.012);for(let i=1;i<L.length;i++)if(still[i]&&!still[i-1]){let e=i;while(still[e+1])e++;stands.push([i,e]);i=e}
  const z=L.find(q=>q.t>=off-1e-6),from=L[L.indexOf(z)-1];for(const [a,e] of stands){const q=L[a];if(/* where the move left it standing */from&&!up(from.t-.05,q.t)&&Math.hypot(from.f[j].x-q.f[j].x,from.f[j].z-q.f[j].z)<.15)continue;if(q.t<off||q.act||q.v<3||(e-a+2)*dt<.06||q.t>L.at(-1).t-.1)continue;sum.stands++;
   if(!ev.some(s=>s.t>=L[a-1].t-.07&&s.t<=L[e].t+.001)&&!/* still the stand that was heard */ev.some(s=>s.t<q.t&&(q.t-s.t<.4||Math.hypot(s.x-q.f[j].x,s.z-q.f[j].z)<.2)&&!up(s.t,q.t)))say('silent',B+' '+q.t.toFixed(3))}
  ev.forEach((s,i)=>{const q=L.find(q=>Math.abs(q.t-s.t)<dt/2);if(s.t>=off&&!s.clip&&q.f[j].y>.02)say('loose',`${B} ${s.t.toFixed(3)}, ${(q.f[j].y*100).toFixed(0)} cm up`);const p=ev[i-1];if(p&&s.t>=off&&(s.t-p.t<.15||s.t-p.t<.4&&!up(p.t,s.t,.012)))say('twice',`${B} ${p.t.toFixed(3)} ${s.t.toFixed(3)}`)})}
 if(notes.length||trace)console.log((notes.length?'* ':'  ')+name.padEnd(56),notes.join('; '),trace?told.map(q=>q.t.toFixed(2)+'LR'[q.j]+(q.clip?'*':'')).join(' '):'')}
const ok=sum.stands>0&&!Object.values(bad).some(Boolean);console.log(JSON.stringify({...sum,...bad}),ok?'OK':'NOT GOOD');process.exit(ok?0:1);
