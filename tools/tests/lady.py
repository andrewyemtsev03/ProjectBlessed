# lady.py: plays the Lady of the Fallen Window: her rules one by one, then whole fights with simulated players. Needs the game on port 8123.
# python3 tools/tests/lady.py [bots]
import asyncio, sys
from playwright.async_api import async_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
SET = """window.P=G.game;window.F=P.foes[0];window.C=F.A;window.run=(n,f)=>{for(let i=0;i<n;i++){if(f?.(i)===false)break;G.step(1/60);}};
window.hero=(x,z)=>{P.pos.set(x,G.hgt(x,z),z);P.vel=[0,0];P.kb=[0,0];P.state='free';P.fallen=0;};window.put=(x,z)=>{F.x=x;F.z=z;F.hold=[x,z]};
window.awake=(v=1)=>{F.choose||=F.constructor.prototype.choose;P.wakeUp(F);F.show(true);F.pose(0);hero(C[0],C[1]+5);P.hp=P.maxHp;P.safe=0;F.wake(P);run(200,()=>{P.safe=9;return F.state!=='stand'});F.choose=()=>{};for(let i=1;i<v;i++){F.hurt(1e5,0,1,P);run(400,()=>{P.safe=9;hero(C[0],C[1]+9);return !(F.verse===i+1&&F.state==='stand')});}run(75,()=>{P.safe=9;hero(C[0],C[1]+9)});F.beamYaw=0;P.safe=0;P.hp=P.maxHp;return F.state==='stand'&&F.verse===v};
window.till=(s,n=900,f)=>{run(n,i=>{f?.(i);return F.state!==s});return F.state===s};window.hold=(x,z)=>()=>{hero(x,z);P.safe=9};
window.behind=(p,m=2)=>{const [x,,z]=F.src(),l=Math.hypot(p.x-x,p.z-z);return [p.x+(p.x-x)/l*m,p.z+(p.z-z)/l*m]};
window.look=()=>{F.seat=[C[0],C[1]-9.5];F.go('seat');return till('blaze',400,hold(C[0],C[1]+4))};"""
CASES = {
 'she sleeps until you come near, then three pillars rise': "P.wakeUp(F);F.show(true);hero(C[0],C[1]+9);run(120);if(F.state!=='sleep')return F.state;hero(C[0],C[1]);run(5);if(F.state!=='wake')return F.state;run(140,()=>{P.safe=9});return F.pillars.length===3&&F.pillars.every(p=>p.up===1&&P.cols.includes(p.c))",
 'she does not look up while a bell walks in the choir': "P.wakeUp(F);F.show(true);const o={x:C[0]+8,z:C[1],y:0,home:[C[0]+8,C[1],0],dead:false,update(){},show(){},on:true,veil:F.veil,r:.4,glow:0,shadow(){}};P.foes.push(o);hero(C[0],C[1]);run(60);const a=F.state;o.dead=true;P.foes.pop();run(5);return a==='sleep'&&F.state==='wake'||a",
 'a blow wakes her': "P.wakeUp(F);F.show(true);hero(C[0],C[1]+10);F.hurt(20,0,1,P);return F.state==='wake'&&F.hp===F.max",
 'in the open her light burns you': "awake();if(!look())return F.state;hero(C[0]+.01,C[1]+9);const p=F.pillars;let q=[C[0]+1,C[1]+9];for(let a=-1;a<1;a+=.1){const x=F.x+Math.sin(a)*9,z=F.z+Math.cos(a)*9;F.shelter=null;if(F.sees(x,z)){q=[x,z];break}}P.safe=0;P.hp=100;run(60,()=>{hero(...q);P.safe=0});return P.hp<95&&P.hp>60||P.hp",
 'behind a pillar it does not': "awake();look();P.hp=100;let ok=true;run(170,()=>{const q=F.standing().sort((a,b)=>Math.hypot(a.x-F.x,a.z-F.z)-Math.hypot(b.x-F.x,b.z-F.z))[0];hero(...behind(q));P.safe=0;return F.state==='blaze'});return P.hp===100||P.hp",
 'there is shelter wherever she sits': "awake();for(let i=0;i<12;i++){F.go('stand');F.toSeat(P);if(F.standing().length<2)return 'pillars '+F.standing().length;till('blaze',500,hold(C[0],C[1]+4));const s=F.standing().filter(p=>p.up>.6).filter(p=>{const q=behind(p);return !F.sees(...q)&&!P.blocked(...q,.3)});if(!s.length)return 'none '+i;}return true",
 'the floor shows what the rules say': "awake();look();const u=F.f,[lx,,lz]=F.src();return Math.abs(u.uA.value.x-lx)<.3&&Math.abs(u.uA.value.y-lz)<.3&&u.uP.value.filter(p=>p.w>.9).length===F.standing().length",
 'hugging her does not help': "awake();look();P.hp=100;run(60,()=>{hero(F.x+Math.sin(F.face+3)*2.6,F.z+Math.cos(F.face+3)*2.6);P.safe=0});return P.hp<100",
 'the shadow you use wears out, but never the last one': "awake();for(let i=0;i<9;i++){look();run(300,()=>{const s=F.standing().filter(p=>p.up>.6)[0];hero(...behind(s));P.safe=9;return F.state==='blaze'});F.go('stand')}return F.standing().length>=1||F.standing().length",
 'a charge into a pillar breaks it and she reels': "awake();const p=F.pillars[0],a=Math.atan2(p.x-C[0],p.z-C[1]);put(C[0]-Math.sin(a)*3,C[1]-Math.cos(a)*3);const h=hold(p.x+Math.sin(a)*2,p.z+Math.cos(a)*2);h();F.chain=F.chain0=1;F.go('aim');run(200,()=>{h();return F.state==='aim'||F.state==='rush'});const a0=F.hp;F.hurt(100,0,1,P);return F.state==='stagger'&&!F.pillars.includes(p)&&!P.cols.includes(p.c)&&a0-F.hp===150||[F.state,a0-F.hp].join()",
 'a charge in the open hits once, and a roll passes it': "awake();for(const p of F.pillars)p.go=1;run(80,hold(C[0],C[1]+9));put(C[0],C[1]-7);let n=0;const w=P.wound;P.wound=function(...a){n++;return w.apply(this,a)};const go=roll=>{put(C[0],C[1]-7);n=0;F.chain=F.chain0=1;F.go('aim');run(200,()=>{hero(C[0],C[1]);P.safe=0;if(roll&&F.state==='rush'&&Math.hypot(F.x-P.pos.x,F.z-P.pos.z)<4.2){P.state='dodge';P.st=.05;P.dd=[1,0]}return F.state==='aim'||F.state==='rush'});return n};const a=go(false);run(60,hold(C[0],C[1]+9));const b=go(true);P.wound=w;return a===1&&b===0||[a,b].join()",
 'the turn reaches as far as its ring says': "awake();const t=d=>{F.go('coil');P.hp=100;run(120,()=>{hero(F.x+d,F.z);P.safe=0;return F.state==='coil'||F.state==='turn'});const r=P.hp;run(60,hold(C[0],C[1]+9));F.go('stand');return r};put(C[0]-3,C[1]);for(const p of F.pillars)p.go=1;run(80,hold(C[0],C[1]+9));put(C[0]-3,C[1]);const a=t(3.2),b=t(4.2);return a<100&&b===100||[a,b].join()",
 'tears fall where the rings are, and leave a pool': "awake();F.go('weep');run(400,hold(C[0],C[1]+8));F.tears.push({x:C[0],z:C[1]+8,t:0,T:.95,f:F.headAt.clone()});P.hp=100;run(62,()=>{hero(C[0],C[1]+8);P.safe=0});const a=P.hp;run(100,()=>{hero(C[0],C[1]+8);P.safe=0});const b=P.hp;run(200,hold(C[0],C[1]+9));return a<100&&b<a&&!F.tears.length||[a,b,F.tears.length].join()",
 'stone stops her panes': "awake(2);const p=F.pillars[0],a=Math.atan2(p.x-F.x,p.z-F.z),q=[p.x+Math.sin(a)*1.6,p.z+Math.cos(a)*1.6];P.hp=100;F.go('loosen');run(260,()=>{hero(...q);P.safe=0});const b=P.hp;return b===100&&!F.shards.length||b",
 'no blow skips a verse': "awake();F.hurt(1e6,0,1,P);if(F.dead||F.state!=='break')return 'one';F.hurt(1e6,0,1,P);if(F.dead)return 'two';run(400,hold(C[0],C[1]+9));if(F.verse!==2)return 'v'+F.verse;F.hurt(1e6,0,1,P);run(500,hold(C[0],C[1]+9));if(F.verse!==3)return 'v'+F.verse;F.hurt(1e6,0,1,P);return F.dead",
 'in the last verse the head hangs over the window and turns': "if(!awake(3))return F.state+F.verse;run(120,hold(C[0],C[1]+9));const h=F.headAt,a=F.lampYaw;run(60,hold(C[0],C[1]+9));const m=F.N[7].matrixWorld.elements;return Math.hypot(h.x-C[0],h.z-C[1])<.1&&h.y>4&&Math.abs(F.lampYaw-a)>.2&&Math.abs(m[12]-C[0])<.1",
 'its beam burns, and a pillar stops it': "awake(3);run(60,hold(C[0],C[1]+9));for(const p of F.pillars){p.x=C[0]+20}const p=F.pillars[0];const at=()=>[C[0]+Math.sin(F.lampYaw)*7,C[1]+Math.cos(F.lampYaw)*7];P.hp=100;run(60,()=>{hero(...at());P.safe=0});const a=P.hp;P.hp=100;run(60,()=>{p.x=C[0]+Math.sin(F.lampYaw)*5;p.z=C[1]+Math.cos(F.lampYaw)*5;hero(...at());P.safe=0});return a<95&&P.hp===100||[a,P.hp].join()",
 'pillars come back in the last verse': "awake(3);for(const p of [...F.pillars])F.fell(P,p);run(480,hold(C[0],C[1]+9));return F.standing().length===3||F.standing().length",
 'she never leaves the window, nor stands in a pillar': "awake();delete F.choose;let far=0,sunk=9;for(let i=0;i<60*50;i++){if(i%50===0)hero(C[0]+Math.sin(i)*(5+i%7),C[1]+Math.cos(i)*(5+i%6));P.safe=9;P.hp=100;G.step(1/60);far=Math.max(far,Math.hypot(F.x-C[0],F.z-C[1]));if(F.state!=='rush'&&F.state!=='stagger')for(const p of F.pillars)if(p.up===1&&!p.go)sunk=Math.min(sunk,Math.hypot(p.x-F.x,p.z-F.z))}return far<11.2&&sunk>1||[far,sunk].join()",
 'walk away and she goes back to sleep, whole': "const t=(x,z)=>{awake(2);run(60*6,()=>{P.pos.set(C[0]+x,0,C[1]+z);P.safe=9});P.pos.set(C[0],0,C[1]+14);run(10);return F.state==='sleep'&&F.hp===F.max&&F.verse===1&&!F.pillars.length||[F.state,F.hp,F.pillars.length].join()};const a=t(0,22.5),b=t(30,30);return a===true&&b===true||[a,b].join(' / ')",
 'every sound she asks for exists': "const miss=new Set(),o=P.snd.play;P.snd.play=function(n,q){if(!this.list?.[n])miss.add(n);return o.call(this,n,q)};awake(3);F.hurt(1e6,0,1,P);run(700);P.snd.play=o;return miss.size?[...miss].join():true",
 'dead, she pays once, the window lights, and nothing is left': "awake(3);let n=0;const o=P.knell;P.knell=function(f){n++;return o.call(this,f)};F.hurt(1e6,0,1,P);run(200,()=>{P.safe=9});const lit=F.sunK;run(60*11,()=>{P.safe=9});P.knell=o;return F.dead&&n===1&&lit>.9&&F.gone===1&&!F.body.visible&&!F.cape.visible&&!F.floor.visible&&!F.pillars.length&&!P.cols.some(c=>c.r===.92)||JSON.stringify([n,lit,F.gone,F.body.visible,F.floor.visible,F.pillars.length])",
 'you fall, and she forgets': "awake(2);P.hp=1;P.safe=0;P.wound(1,0,{from:F,big:1,dmg:50});run(60*5);return P.hp===P.maxHp&&F.state==='sleep'&&F.verse===1&&!F.pillars.length||[P.hp,F.state].join()",
 'numbers stay sane in a long fight': "awake();delete F.choose;for(let i=0;i<7200;i++){P.safe=9;P.hp=100;if(i%45===0&&(F.verse<3||F.hp>200))F.hurt(18,Math.sin(i),Math.cos(i),P);G.step(i%7?1/60:.05);if(i%120===0)hero(C[0]+Math.sin(i)*6,C[1]+Math.cos(i)*6)}return F.verse===3&&[F.x,F.z,F.y,F.face,F.hp,F.lean,F.bend,F.lag,...F.cp.flat(),...F.N.flatMap(b=>b.matrixWorld.elements)].every(Number.isFinite)||F.verse",
}
BOT = """(name,seed)=>{let s=seed;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 delete F.choose;P.foes.length=1;P.wakeUp(F);F.show(true);hero(C[0],C[1]+9);P.hp=P.maxHp;P.safe=0;P.mana=P.maxMana;P.cd.dodge=0;const I=G.input;I.live=true;I.byTouch=true;let mv=[0,0],t=0,hp=100,by={},hits=0,seen='',since=0,vt=[0,0,0];const f=(-.7071),r=.7071;I.dir=()=>{const [x,z]=mv,l=Math.hypot(x,z);return l<.05?[0,0]:[(x-z)*r/l,-(x+z)*r/l]};
 const go=(x,z)=>{mv=[x-P.pos.x,z-P.pos.z];if(Math.hypot(...mv)<.25)mv=[0,0]},away=(x,z)=>{mv=[P.pos.x-x,P.pos.z-z]},roll=()=>{if(!P.cd.dodge&&P.state!=='dodge')I.queue('dodge')};
 while(t<420&&!F.dead&&!P.fallen){const p=P.pos,d=Math.hypot(F.x-p.x,F.z-p.z);if(F.state!==seen){seen=F.state;since=0}since+=1/60;const aware=since>.28;mv=[0,0];let busy=false;const swing=()=>{if(d<F.r+2.0){mv=[0,0];if(P.state==='free'||(P.state==='slash'&&P.st>P.sw.again-.05))I.queue('slash')}else go(F.x,F.z)};
  if(name==='swings'){swing()}
  else if(name==='plays'){
   const T=F.tears.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<(q.down?1.15:1.6)&&(!q.down||q.t<q.T+3)),S=F.shards.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.7&&(p.x-q.x)*q.dx+(p.z-q.z)*q.dz>0),beam=F.verse===3&&F.lampOn,hide=()=>{const L=F.standing().filter(q=>q.up>.5).map(q=>behind(q,F.verse===3?1.7:2.2)).sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z));if(L[0])go(...L[0])};
   if(aware&&(F.state==='seat'||F.state==='raise'||F.state==='blaze'&&F.st<4.7)){busy=true;hide()}
   if(F.mk&&F.mk[3]&&F.mk[1]>.45){busy=true;const s=Math.sin(F.mk[0]),c=Math.cos(F.mk[0]),k=(p.x-F.x)*c-(p.z-F.z)*s;const g=k>=0?1:-1;if(Math.abs(k)<2.4)mv=[c*g,-s*g]}
   if(F.state==='rush'&&d<4.5&&!F.did){busy=true;roll()}
   if(F.mk&&!F.mk[3]&&F.mk[1]>.25&&d<F.mk[2]+.5){busy=true;away(F.x,F.z);if(F.mk[1]>.75)roll()}
   if(F.state==='turn'&&F.st<.45&&d<4){busy=true;away(F.x,F.z);roll()}
   if(S){busy=true;roll();mv=[S.dz,-S.dx]}
   if(T&&!busy){busy=true;const [a,b]=mv;away(T.x,T.z);if(Math.hypot(...mv)<.2)mv=[1,0]}
   if(beam&&!busy){const X=p.x-C[0],Z=p.z-C[1],a=Math.atan2(X,Z),e=Math.atan2(Math.sin(a-F.lampYaw),Math.cos(a-F.lampYaw));if(Math.abs(e)<.62&&F.sees(p.x,p.z)|| (Math.abs(e)<.5&&Math.sign(e)===Math.sign(F.lampV))){busy=true;const g=e>=0?1:-1;mv=[Math.cos(a)*g,-Math.sin(a)*g];if(Math.abs(e)<.3)roll()}}
   if(!busy)swing()}
  G.step(1/60);t+=1/60;vt[F.verse-1]+=1/60;if(P.hp<hp-.01){by[F.state]=(by[F.state]||0)+hp-P.hp;hits++}hp=P.hp}
 delete I.dir;return `${name.padEnd(7)} ${F.dead?'WINS':P.fallen?'dies':'time '} after ${t.toFixed(0).padStart(3)}s, verse ${F.verse}, hers ${Math.round(F.hp/F.max*100)}%, his ${Math.round(P.hp)} | verses ${vt.map(v=>v.toFixed(0))} | hurt in `+JSON.stringify(Object.fromEntries(Object.entries(by).map(([k,v])=>[k,Math.round(v)])))}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); pg = await b.new_page(viewport={'width': 400, 'height': 260}); bad = []; pg.on('pageerror', lambda e: bad.append(str(e)[:300]))
        await pg.add_init_script("window.__test={scale:.5,fight:'lady'}"); await pg.goto('http://127.0.0.1:8123/index.html'); await pg.wait_for_function('window.READY', timeout=150000); await pg.evaluate('G.grown'); await pg.evaluate('G.enter()'); await pg.wait_for_timeout(2500); await pg.evaluate(SET); ok = 0
        if 'bots' in sys.argv:
            for n, k in (('still', 1), ('swings', 2), ('plays', 6)):
                for i in range(k): print(await pg.evaluate(f'({BOT})({n!r},{i * 77 + 5})'), flush=True)
        else:
            for n, js in CASES.items():
                r = await pg.evaluate('(()=>{try{' + js + '}catch(e){return String(e.stack).slice(0,400)}})()'); ok += r is True; print('ok  ' if r is True else 'FAIL', n, '' if r is True else r, flush=True)
            print(ok, 'of', len(CASES))
        print('page errors:', bad); await b.close()
asyncio.run(main())
