# worn.py: the hero with and without his clothes. Needs the game on port 8123.
from playwright.sync_api import sync_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
CASES = {
 'by default he wears everything': (0, "return P.gear.worn.size===5&&H.parts.filter((m,i)=>i<9&&m.visible).length===8"),
 'bare, nothing but the sword is drawn': (1, "run(5);return H.parts.every((m,i)=>m.visible===(i===9))&&H.spirit.body.visible"),
 'each piece shows only itself': (1, "for(const k in H.pieces){P.wear(k,true);run(60);const on=H.parts.map((m,i)=>m.visible&&i<9?i:-1).filter(i=>i>=0),ok=on.length&&on.every(i=>H.pieces[k].includes(i));P.wear(k,false);run(60);if(!ok)return k+on}return H.parts.every((m,i)=>m.visible===(i===9))"),
 'light is hidden where cloth covers it': (1, "P.wear('gloves',true);run(60);const c=H.spirit.u.uCov.value;return c.x===1&&c.y===0&&c.z===0"),
 'weapons do not undress him': (1, "P.wear('hat',true);for(const w of ['bloodletter','dusk','railgun','iris','penitent']){P.equip(w);run(20)}return P.gear.worn.size===1&&H.forms.hat.value===1&&H.forms.coat.value===0"),
 'what he wears is saved, an old save keeps everything': (0, "const E=P.gear.constructor;return new E({primary:'penitent',worn:['hat','crown']}).save().worn.join()==='hat'&&new E({primary:'penitent'}).worn.size===5"),
 'he can fight, roll, fall and rise bare': (1, "P.begin('slash',G.input);run(60);P.want=[1,0];P.begin('dodge',G.input);run(60);P.safe=0;P.wound(1,0,{from:null,big:1,dmg:999});run(300);return P.hp>0&&H.spirit.body.visible&&[...H.spirit.spots.A.aP,...H.bones[0].matrixWorld.elements].every(Number.isFinite)"),
}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); ok = 0
    for n, (bare, js) in CASES.items():
        g = b.new_page(viewport={'width': 400, 'height': 260}); bad = []; g.on('pageerror', lambda e: bad.append(str(e)[:300])); g.add_init_script(('window.__bare=1;' if bare else '') + 'window.__test={scale:.5,foes:[],hounds:[],doors:[]}'); g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.READY', timeout=150000); g.evaluate('G.grown'); g.evaluate('G.enter()'); g.wait_for_timeout(500)
        r = g.evaluate("(()=>{const P=G.game,H=P.hero,run=n=>{for(let i=0;i<n;i++)G.step(1/60)};try{" + js + "}catch(e){return String(e.stack).slice(0,400)}})()"); good = r is True and not bad; ok += good; print('ok  ' if good else 'FAIL', n, '' if good else (r, bad), flush=True); g.close()
    print(ok, 'of', len(CASES)); b.close()
