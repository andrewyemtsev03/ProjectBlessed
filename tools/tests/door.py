# door.py: plays the Last Door against a hero who stands still, steps aside, rolls, or brings a friend. Needs the game on port 8123.
import asyncio, json
from playwright.async_api import async_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
SET = """window.F=G.game.foes.find(f=>f.door);window.P=G.game;window.run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.step(1/60);}};
window.act=(s,x,z)=>{P.wakeUp(F);F.show(true);F.squat=0;F.px=F.x=0;F.pz=F.z=-24;F.face=0;F.met=true;P.pos.set(x,3,z);P.vel=[0,0];P.hp=P.maxHp;P.safe=0;P.state='free';P.kb=[0,0];P.fallen=0;F.go(s);F.cool=99;};"""
CASES = {
 'pull hits a body in the lane': "act('pull',0,-20);run(170);return P.hp<P.maxHp-20",
 'pull misses beside the lane': "act('pull',1.5,-20);F.face=0;run(170,()=>{F.face=0});return P.hp===P.maxHp",
 'kick east hits the east side': "act('kickE',1.3,-22.8);run(100,()=>{F.face=0});return P.hp<P.maxHp",
 'kick east spares the west side': "act('kickE',-1.3,-22.8);run(100,()=>{F.face=0});return P.hp===P.maxHp",
 'beam hits in front': "act('beam',0,-19.5);run(200,()=>{F.face=0});return P.hp<P.maxHp",
 'beam misses behind': "act('beam',0,-26);run(200,()=>{F.face=0});return P.hp===P.maxHp",
 'a roll passes the beam': "act('beam',0,-19.5);run(200,()=>{F.face=0;if(F.ct>2.25&&F.ct<2.29){P.state='dodge';P.st=0;P.dd=[-.4,0]}});return P.hp===P.maxHp",
 'the stamp hits behind him': "act('stamp',0,-26);run(80);return P.hp<P.maxHp",
 'the stamp misses outside its ring': "act('stamp',0,-20.4);run(80);return P.hp===P.maxHp",
 'a roll passes the stamp': "act('stamp',0,-22);run(80,()=>{if(F.ct>.80&&F.ct<.84){P.state='dodge';P.st=0;P.dd=[.2,0]}});return P.hp===P.maxHp",
 'below half the light comes back': "act('beam',0,-26);F.hp=300;let lo=9,hi=-9,end=0;run(260,()=>{F.face=0;if(F.state==='beam'&&F.ct>1.8&&F.ct<3.05+1.24){const a=F.aim();lo=Math.min(lo,a);hi=Math.max(hi,a);end=a}});return lo<-.5&&hi>.5&&end<-.45",
 'every sound he asks for exists': "act('stalk',0,-22);const miss=new Set(),o=P.snd.play;P.snd.play=function(n,q){if(!this.list[n])miss.add(n);return o.call(this,n,q)};for(const s of ['pull','kickW','beam','stamp','reel','wake','answer']){act(s,0,-22);run(300)}F.hurt(1e5,0,1,P);run(400);P.snd.play=o;return miss.size?[...miss].join():true",
 'open doors take half again': "act('reel',0,-22);run(60);const a=F.hp;F.hurt(100,0,1,P);return a-F.hp===150",
 'shut doors do not': "act('stalk',0,-22);run(5);const a=F.hp;F.hurt(100,0,1,P);return a-F.hp===100",
 'fifteen blows break his grip': "act('stalk',0,-22);run(5);for(let i=0;i<15;i++)F.hurt(10,0,1,P);return F.state==='reel'",
 'nobody walks through him': "act('stalk',0,-23);run(60,()=>{F.face=0;P.vel=[0,-6]});return P.pos.z>-23.4",
 'a wraith in the lane jams him': "act('pull',1.6,-19);const b=B;P.foes=[F,b];P.wakeUp(b);b.show(true);b.x=0;b.z=-20.5;b.y=3;const h=b.hp;run(170,()=>{F.face=0});P.foes=[F];b.show(false);return F.state==='reel'&&F.jam&&b.hp<h&&P.hp===P.maxHp",
 'a knock wakes him and he fights': "P.wakeUp(F);F.show(true);F.px=F.x=F.home[0];F.pz=F.z=F.home[1];P.pos.set(0,3,-22.5);P.hp=P.maxHp;P.safe=99;F.hurt(20,0,1,P);const seen=new Set();run(60*40,()=>{P.safe=99;P.hp=P.maxHp;seen.add(F.state)});window.seen=[...seen];return ['answer','wake','stalk'].every(s=>seen.has(s))&&seen.has('pull')&&seen.has('beam')&&(seen.has('kickW')||seen.has('kickE'))",
 'he stays near home and forgets': "act('stalk',0,-22);P.pos.set(0,0,8);F.hp=900;run(60*16,()=>{P.pos.set(0,0,-3)});return F.state==='sleep'&&F.hp===F.max&&Math.hypot(F.x-F.home[0],F.z-F.home[1])<.4",
 'he falls, pays out once and is gone': "act('stalk',0,-20);delete P.gain;P.level=3;P.xp=0;let n=0;const o=P.knell;P.knell=function(f){n++;return o.call(this,f)};F.hurt(1e5,0,1,P);run(60*7);P.knell=o;return F.dead&&F.fell&&F.gone===1&&n===1&&!F.parts[0].visible&&(P.xp>0||P.level>3)",
 'he comes back': "P.wakeUp(F);run(5);return !F.dead&&F.state==='sleep'&&F.parts[0].visible",
 'numbers stay sane in a long fight': "act('stalk',0,-21);F.cool=0;for(let i=0;i<3600;i++){P.safe=9;P.hp=P.maxHp;if(i%40===0&&F.hp>120)F.hurt(8,Math.sin(i),Math.cos(i),P);G.step(i%7?1/60:.05);if(i%300===0)P.pos.set(Math.sin(i)*3,3,-21+Math.cos(i)*1.5)}return [F.x,F.z,F.face,F.hp,F.lean,F.roll,F.open,F.glow,...F.bones[0].matrixWorld.elements].every(Number.isFinite)",
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); pg = await b.new_page(viewport={'width': 400, 'height': 260}); bad = []; pg.on('pageerror', lambda e: bad.append(str(e)[:300]))
        await pg.add_init_script("window.__test={scale:.5,fight:'door'}"); await pg.goto('http://127.0.0.1:8123/index.html'); await pg.wait_for_function('window.READY', timeout=150000); await pg.evaluate('G.grown'); await pg.evaluate('G.enter()'); await pg.evaluate("import('/js/bell.js').then(m => { window.B = new m.Bellwraith(G.game.scene, 0, 0, 0, G.hgt); B.veil.uF.value = G.game.foes[0].veil.uF.value; B.show(false); })"); await pg.wait_for_timeout(400); await pg.evaluate(SET); ok = 0
        for n, js in CASES.items():
            r = await pg.evaluate('(()=>{try{' + js + '}catch(e){return String(e.stack).slice(0,300)}})()'); ok += r is True; print('ok  ' if r is True else 'FAIL', n, '' if r is True else r, flush=True)
        print('states seen', await pg.evaluate('window.seen')); print(ok, 'of', len(CASES), '| page errors:', bad); await b.close()
asyncio.run(main())
