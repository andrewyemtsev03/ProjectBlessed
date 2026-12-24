# crow.py: plays the Scythecrow against a hero who stands in, under or outside the turn, rolls, or brings a friend. Needs the game on port 8123.
import asyncio
from playwright.async_api import async_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
SET = """window.P=G.game;window.F=P.foes[0];window.H=F.home;window.run=(n,f)=>{for(let i=0;i<n;i++){if(f?.(i)===false)break;G.step(1/60);}};
window.act=(s,d,a=.8)=>{P.wakeUp(F);F.show(true);F.pose(0);P.pos.set(H[0]+Math.sin(a)*d,0,H[1]+Math.cos(a)*d);P.vel=[0,0];P.hp=P.maxHp;P.safe=0;P.state='free';P.kb=[0,0];P.fallen=0;F.go('stand');F.first=false;F.cool=0;if(s==='plant')F.plant(P);else if(s)F.go(s)};
window.till=(s,n=600)=>{run(n,()=>F.state!==s);return F.state===s};
window.reach=()=>{const g=F.body.geometry.attributes,v=F.v.clone(),o=v.clone(),m=F.M.clone(),r=[9,0,9,0];F.root.updateMatrixWorld(true);for(let i=0;i<g.position.count;i++){if(g.aCl.getY(i)<.9)continue;const j=g.skinIndex.getX(i);v.fromBufferAttribute(g.position,i).applyMatrix4(m.multiplyMatrices(F.N[j].matrixWorld,F.skel.boneInverses[j]));const d=Math.hypot(v.x-F.x,v.z-F.z),y=v.y-F.y,k=j===9?1:0;r[k*0]=Math.min(r[0],d);r[1]=Math.max(r[1],d);r[2]=Math.min(r[2],y);r[3]=Math.max(r[3],y);window['tip'+k]=Math.max(window['tip'+k]||0,d)}return r.map(q=>+q.toFixed(2))};"""
CASES = {
 'the steel passes at the height of a man, where the ring says': "act('plant',9);till('reap');run(14);const r=reach();return r[0]>1&&r[1]>2.6&&r[1]<2.95&&r[2]>.7&&r[2]<1.25&&r[3]<1.8||JSON.stringify([r,tip0,tip1])",
 'standing in the ring, you are cut once': "act('plant',2.3);const h=P.hp;let n=0;const w=P.wound;P.wound=function(...a){n++;return w.apply(this,a)};till('stuck');P.wound=w;return P.hp<h&&n===1||'cuts '+n",
 'under the hat you are safe': "act('plant',1);till('stuck');return P.hp===P.maxHp",
 'outside you are safe': "act('plant',3.5);till('stuck');return P.hp===P.maxHp",
 'it cuts all the way round': "return [0,1,2,3,4,5].every(a=>{act('plant',2.3,a*1.05);till('stuck');return P.hp<P.maxHp})",
 'a roll passes the steel': "act('plant',2.3);till('reap');let done=0;run(60,()=>{const X=P.pos.x-F.x,Z=P.pos.z-F.z,an=Math.atan2(X,Z)-F.face-F.spin,q=Math.min(...[1.5708,-1.5708].map(o=>((an-o)%6.2832+6.2832)%6.2832));if(!done&&q<.5){done=1;P.state='dodge';P.st=0;P.dd=[-X/Math.hypot(X,Z),-Z/Math.hypot(X,Z)]}return F.state==='reap'});return done&&P.hp===P.maxHp",
 'stuck, he takes half again': "act('stuck',2);run(5);const a=F.hp;F.hurt(100,0,1,P);return a-F.hp===150",
 'otherwise he does not': "act('plant',2);run(5);const a=F.hp;F.hurt(100,0,1,P);return a-F.hp===100",
 'the false harvest leaps and comes down on the straw': "act('plant',1);F.lie=1;if(!till('leap'))return 'no leap';const [x,z]=F.goal,m=Math.hypot(x-F.x,z-F.z);P.safe=9;till('plant');return m>1.3&&Math.hypot(F.x-x,F.z-z)<.1&&F.quick",
 'the landing hurts whoever stands on the straw': "act('plant',1);F.lie=1;till('leap');P.pos.set(F.goal[0]+.3,0,F.goal[1]);till('plant');return P.hp<P.maxHp&&P.hp>P.maxHp-20",
 'below half he turns twice': "act('plant',3.6);F.hp=200;till('reap');const seen=[];run(400,()=>{P.safe=9;if(seen.at(-1)!==F.state)seen.push(F.state);return F.state!=='stuck'});return seen.join()==='reap,leap,plant,reap,stuck'||seen.join()",
 'a friend in the ring is cut too': "act('plant',1);const b=new F.constructor(F.scene,F.x+2.2,F.z,0,F.hgt);b.veil.uF.value=F.veil.uF.value;b.show(true);b.update=()=>{};P.foes.push(b);till('stuck');P.foes.pop();b.show(false);return b.hp===b.max-60||b.hp",
 'he hops after you and never into a wall': "act('',12);let far=0;run(60*12,()=>{P.safe=9;if(F.state!=='leap'&&F.state!=='hop'){const p={x:F.x,z:F.z};P.push(p,.3);far=Math.max(far,Math.hypot(p.x-F.x,p.z-F.z))}});return far<.06&&Math.hypot(F.x-P.pos.x,F.z-P.pos.z)<5||far",
 'he sleeps until you come, and a blow wakes him': "P.wakeUp(F);F.show(true);P.pos.set(H[0]+13,0,H[1]);run(120);if(F.state!=='sleep')return F.state;F.hurt(10,0,1,P);return F.state==='wake'",
 'he forgets you and goes home': "act('',5);P.pos.set(H[0]+27,0,H[1]);F.hp=200;let m=0;run(60*25,()=>{P.pos.set(H[0]+27,0,H[1]);m=Math.max(m,Math.hypot(F.x-H[0],F.z-H[1]))});return F.state==='sleep'&&F.hp===F.max&&m<20||JSON.stringify([F.state,m,F.x-H[0],F.z-H[1]])",
 'every sound he asks for exists': "const miss=new Set(),o=P.snd.play;P.snd.play=function(n,q){if(!this.list[n])miss.add(n);return o.call(this,n,q)};act('plant',2);F.lie=1;run(400,()=>{P.safe=9});F.hurt(1e5,0,1,P);run(300);P.snd.play=o;return miss.size?[...miss].join():true",
 'killed, he is thrown, pays out once, lies flat and is gone': "act('',2);run(5);let n=0;const o=P.knell;P.knell=function(f){n++;return o.call(this,f)};F.hurt(1e5,0,1,P);if(!F.corpse)run(1);F.fling(P,1,0,14,7);const x=F.x;run(150);const flat=Math.abs(Math.cos(F.fly.th))<.01,went=F.x-x;run(60*5);P.knell=o;return F.dead&&n===1&&flat&&went>1&&F.gone===1&&!F.body.visible||JSON.stringify([n,flat,went,F.gone,F.fly.th])",
 'he comes back': "P.pos.set(H[0]+13,0,H[1]);P.wakeUp(F);run(5);F.show(true);return !F.dead&&F.state==='sleep'&&F.body.visible&&!F.fly",
 'numbers stay sane in a long fight': "act('',4);for(let i=0;i<5400;i++){P.safe=9;P.hp=P.maxHp;if(i%40===0&&F.hp>120)F.hurt(8,Math.sin(i),Math.cos(i),P);G.step(i%7?1/60:.05);if(i%200===0)P.pos.set(H[0]+Math.sin(i)*5,0,H[1]+Math.cos(i)*5)}return [F.x,F.z,F.y,F.face,F.hp,F.lean,F.bend,F.lag,F.hatX,F.spin,...F.N[7].matrixWorld.elements].every(Number.isFinite)",
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); pg = await b.new_page(viewport={'width': 400, 'height': 260}); bad = []; pg.on('pageerror', lambda e: bad.append(str(e)[:300]))
        await pg.add_init_script("window.__test={scale:.5,fight:'crow'}"); await pg.goto('http://127.0.0.1:8123/index.html'); await pg.wait_for_function('window.READY', timeout=150000); await pg.evaluate('G.grown'); await pg.evaluate('G.enter()'); await pg.wait_for_timeout(600); await pg.evaluate(SET); ok = 0
        for n, js in CASES.items():
            r = await pg.evaluate('(()=>{try{' + js + '}catch(e){return String(e.stack).slice(0,400)}})()'); ok += r is True; print('ok  ' if r is True else 'FAIL', n, '' if r is True else r, flush=True)
        print('blade reach L, R:', await pg.evaluate('[tip0,tip1]')); print(ok, 'of', len(CASES), '| page errors:', bad); await b.close()
asyncio.run(main())
