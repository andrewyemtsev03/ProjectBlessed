G.enter();G.live(9);const g=G.game;G.input.live=true;const out=[];let nan=0;
const click=()=>{const c=document.getElementById('c');c.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:G.input.mx,clientY:G.input.my,pointerType:'mouse',bubbles:true}));dispatchEvent(new PointerEvent('pointerup',{button:0}))};
const aimAt=f=>{const [x,y,w,h]=G.base.uR.value.toArray(),p=G.toPx(f.x,f.y,f.z);G.input.mx=((p[0]+1024)/4608-x)/w*innerWidth;G.input.my=(1-((1-(p[1]+1280)/2944)-y)/h)*innerHeight};
const keys=(dx,dz)=>{const k=G.input.k;k.clear();const f=-.7071*(dx+dz),r=.7071*(dx-dz);if(f>.3)k.add('KeyW');if(f<-.3)k.add('KeyS');if(r>.3)k.add('KeyD');if(r<-.3)k.add('KeyA')};
const chk=f=>{for(const v of [f.x,f.z,f.y,f.th,f.ph,f.lean,f.bell.matrix.elements[12],f.mallet.matrix.elements[13],g.pos.x,g.pos.z])if(!Number.isFinite(v))nan++};
const fight=(name,i,bot,T=90)=>{for(const f of g.foes)f.reset();const f=g.foes[i];g.hp=100;g.fallen=0;g.state='free';g.waves.length=0;g.safe=0;const [hx,hz]=f.home;const a=f.home[2];let sx=hx+Math.sin(a)*6,sz=hz+Math.cos(a)*6;g.pos.set(sx,G.hgt(sx,sz),sz);let t=0,lost=0,hp=100,deaths=0,tolls=0,st='',rolls=0,first=null;const W=g.toll;g.toll=function(...q){if(q[0]===f)tolls++;return W.apply(this,q)};
 while(t<T&&!f.dead){keys(0,0);aimAt(f);bot(f,t);G.step(1/60);t+=1/60;if(g.hp<hp){lost+=hp-g.hp;first??=t}hp=g.hp;if(g.fallen&&!deaths){deaths=1;break}chk(f)}G.input.k.clear();g.toll=W;out.push(`${name} #${i}: ${f.dead?'KILLED':'foe hp '+Math.round(f.hp)} in ${t.toFixed(1)}s, health lost ${lost}, tolls ${tolls}${deaths?', HERO DIED':''}, first hurt ${first?.toFixed(1)}`)};
const to=(f,s)=>{const d=Math.hypot(f.x-g.pos.x,f.z-g.pos.z);keys((f.x-g.pos.x)/d*s,(f.z-g.pos.z)/d*s);return d};let ck=0;
const still=()=>{},greedy=(f,t)=>{const d=to(f,1);if(d<2.3){keys(0,0);if(t>ck){click();ck=t+.3}}};
const good=(f,t)=>{const d=Math.hypot(f.x-g.pos.x,f.z-g.pos.z);if(f.state==='wind'){const w=f.tolls[f.ti],left=w.wind-f.st;if(f.tolls.length===1&&left<.62||f.tolls.length>1){to(f,-1);if(f.tolls.length>1&&left<.10&&d<w.R)G.input.queue('dodge')}else if(d<2.3&&t>ck){click();ck=t+.3}return}if(g.waves.some(w=>{const q=Math.hypot(w.x-g.pos.x,w.z-g.pos.z);return q<w.R&&q>w.r&&q-w.r<1.6})&&g.state!=='dodge'){G.input.queue('dodge');return}greedy(f,t)};
for(const i of [0,1,2,3]){ck=0;fight('stand still',i,still,40);ck=0;fight('just swing',i,greedy);ck=0;fight('plays well',i,good)}
// falling and coming back
{const f=g.foes[0];f.reset();g.hp=20;g.fallen=0;g.state='free';g.safe=0;g.pos.set(f.x+1.5,G.hgt(f.x+1.5,f.z+1.5),f.z+1.5);let t=0,at=0;while(t<30&&!(at&&!g.fallen)){G.step(1/60);t+=1/60;if(g.fallen&&!at)at=t}out.push(`fell at ${at.toFixed(1)}s, back at ${t.toFixed(1)}s, hp ${g.hp}, pos ${g.pos.x.toFixed(1)},${g.pos.z.toFixed(1)}, foe ${f.state} hp ${f.hp}`)}
{g.hp=2;g.pos.set(13.2,0,-5);for(let i=0;i<200;i++)G.step(1/60);out.push('oven: hp 2 -> '+g.hp)}
// leash: run far away
{const f=g.foes[0];f.reset();g.pos.set(f.x+4,G.hgt(f.x+4,f.z+3),f.z+3);for(let i=0;i<120;i++)G.step(1/60);const s1=f.state;g.pos.set(0,0,9);for(let i=0;i<2000;i++)G.step(1/60);out.push(`leash: ${s1} -> ${f.state}, home off ${Math.hypot(f.x-f.home[0],f.z-f.home[1]).toFixed(2)}`)}
console.log(out.join('\n')+'\nbad numbers '+nan)
