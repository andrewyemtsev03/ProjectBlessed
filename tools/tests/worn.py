# worn.py: the hero with and without his clothes. Needs the game on port 8123.
from playwright.sync_api import sync_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
CASES = {
 'by default he wears everything': (0, "return P.gear.worn.size===5&&H.parts.filter((m,i)=>i<9&&m.visible).length===8"),
 'bare, nothing but the sword is drawn': (1, "run(5);return H.parts.every((m,i)=>m.visible===(i===9))&&H.silk.meshes.every(m=>m.visible)&&!H.spirit.body.visible"),
 'each piece shows only itself': (1, "for(const k in H.pieces){P.wear(k,true);run(60);const on=H.parts.map((m,i)=>m.visible&&i<9?i:-1).filter(i=>i>=0),ok=on.length&&on.every(i=>H.pieces[k].includes(i));P.wear(k,false);run(60);if(!ok)return k+on}return H.parts.every((m,i)=>m.visible===(i===9))"),
 'light is hidden where cloth covers it': (1, "P.wear('gloves',true);run(60);const c=H.spirit.u.uCov.value;return c.x===1&&c.y===0&&c.z===0"),
 'weapons do not undress him': (1, "P.wear('hat',true);for(const w of ['bloodletter','dusk','railgun','iris','penitent']){P.equip(w);run(20)}return P.gear.worn.size===1&&H.forms.hat.value===1&&H.forms.coat.value===0"),
 'what he wears is saved, an old save keeps everything': (0, "const E=P.gear.constructor;return new E({primary:'penitent',worn:['hat','crown']}).save().worn.join()==='hat'&&new E({primary:'penitent'}).worn.size===5"),
 'he can fight, roll, fall and rise bare': (1, "P.begin('slash',G.input);run(60);P.want=[1,0];P.begin('dodge',G.input);run(60);P.safe=0;P.wound(1,0,{from:null,big:1,dmg:999});run(300);return P.hp>0&&H.silk.cloth.visible&&[...H.silk.aP,...H.silk.aN,...H.bones[0].matrixWorld.elements].every(Number.isFinite)"),
 'killed, he lies on the ground as ribbon, and winds himself up again': (1, "const top=()=>{let m=0;for(let i=1;i<H.silk.aP.length;i+=3)m=Math.max(m,H.silk.aP[i]-P.pos.y);return m},a=(run(30),top());P.safe=0;P.wound(1,0,{from:null,big:0,dmg:999});run(190);const b=top();run(300);const c=top();return a>1.9&&b<.45&&c>1.9||[a,b,c].join()"),
 'the tail never sinks into the floor or tears, even in a wild run': (1, "let low=9,far=0;for(let i=0;i<900;i++){const a=Math.floor(i/25)*2.1;G.input.dir=()=>[Math.sin(a),Math.cos(a)];if(i%200===0)P.begin('dodge',G.input);G.step(i%5?1/60:.05);const N=H.silk.tailN;for(let k=1;k<N.length;k++){low=Math.min(low,N[k].p[1]-P.pos.y);far=Math.max(far,Math.hypot(...N[k].p.map((v,m)=>v-N[k-1].p[m]))/H.silk.rest[k-1])}}return low>.02&&far<1.3||[low,far].join()"),
 'every look draws only itself': (1, "for(const k of ['line','stars','rings','silk']){H.spirit.look=k;run(5);if(H.silk.cloth.visible!==(k==='silk')||H.spirit.lines[0].visible!==(k==='line')||H.spirit.rings.m.visible!==(k==='rings'))return k}return true"),
}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); ok = 0
    for n, (bare, js) in CASES.items():
        g = b.new_page(viewport={'width': 400, 'height': 260}); bad = []; g.on('pageerror', lambda e: bad.append(str(e)[:300])); g.add_init_script(('window.__bare=1;' if bare else '') + 'window.__test={scale:.5,foes:[],hounds:[],doors:[]}'); g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.READY', timeout=150000); g.evaluate('G.grown'); g.evaluate('G.enter()'); g.wait_for_timeout(500)
        r = g.evaluate("(()=>{const P=G.game,H=P.hero,run=n=>{for(let i=0;i<n;i++)G.step(1/60)};try{" + js + "}catch(e){return String(e.stack).slice(0,400)}})()"); good = r is True and not bad; ok += good; print('ok  ' if good else 'FAIL', n, '' if good else (r, bad), flush=True); g.close()
    print(ok, 'of', len(CASES)); b.close()
