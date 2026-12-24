# monsters.py: is every monster really drawn? A shader that no longer compiles makes its owner invisible without stopping the game, so this looks at
# the picture itself, with him and without him, in the game and in the Bestiary. Needs the game on port 8123.
import asyncio
from playwright.async_api import async_playwright
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-networking']
SEEN = """((f)=>{const c=document.getElementById('c'),k=document.createElement('canvas');k.width=160;k.height=120;const x=k.getContext('2d',{willReadFrequently:true}),shot=()=>{G.draw();x.drawImage(c,0,0,160,120);return x.getImageData(0,0,160,120).data};
  const body=[f.body,...(f.parts||[]),f.mesh].filter(m=>m&&m.isObject3D);G.step(1/60);f.show(true);const a=shot();for(const m of body)m.visible=false;const b=shot();for(const m of body)m.visible=true;let n=0;for(let i=0;i<a.length;i+=4)n+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24;return n})"""
async def main():
    ok = bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        def say(good, *w):
            nonlocal ok, bad; ok += good; bad += not good; print('ok  ' if good else 'FAIL', *w, flush=True)
        for who in ('', 'wheel', 'crow', 'hand', 'door', 'lady'):
            err = []; pg = await b.new_page(viewport={'width': 640, 'height': 480}); pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: err.append(m.text[m.text.find('ERROR'):][:200]) if m.type == 'error' and 'Shader' in m.text else None)
            await pg.add_init_script('window.__test={scale:.5' + (f",fight:'{who}'" if who else ',foes:[[2,7,3]]') + '}'); await pg.goto('http://127.0.0.1:8123/index.html'); await pg.wait_for_function('window.READY', timeout=200000); await pg.evaluate('G.enter()'); await pg.wait_for_timeout(500)
            n = await pg.evaluate("(()=>{const g=G.game,f=g.foes[0];g.safe=99;g.pos.set(f.x+1.5,G.hgt(f.x+1.5,f.z+2.5),f.z+2.5);for(let i=0;i<90;i++)G.step(1/60);return " + SEEN + '(f)})()'); say(n > 60 and not err, who or 'bellwraith', 'is drawn in the game:', n, 'of 19200', err); await pg.close()
        err = []; pg = await b.new_page(viewport={'width': 1200, 'height': 800}); pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: err.append(m.text[m.text.find('ERROR'):][:200]) if m.type == 'error' and 'Shader' in m.text else None)
        await pg.add_init_script('const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){return o.call(this,t,{...a,preserveDrawingBuffer:true})}'); await pg.goto('http://127.0.0.1:8123/bestiary.html')
        for id in await pg.eval_on_selector_all('.card', 'q=>q.map(c=>c.dataset.id)'):
            err.clear(); art = await pg.evaluate("id=>document.querySelector(`[data-id=${id}] img`).decode().then(()=>1,()=>0)", id); await pg.click(f'[data-id={id}]'); await pg.wait_for_function("!document.getElementById('large').hidden", timeout=90000); await pg.wait_for_timeout(900)
            n = await pg.evaluate("(()=>{const c=document.getElementById('large'),k=document.createElement('canvas');k.width=k.height=100;const x=k.getContext('2d');x.drawImage(c,0,0,100,100);const d=x.getImageData(0,0,100,100).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i+3]>200&&d[i]+d[i+1]+d[i+2]>60;return n})()"); say(n > 500 and art == 1 and not err, id, 'is drawn in the Bestiary:', n, 'of 10000', '' if art else 'NO PORTRAIT', err); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        gone = await pg.evaluate("Promise.all(['js/hound.js','hound/m.json','portraits/hound.webp'].map(f=>fetch(f).then(r=>r.status))).then(a=>a.every(s=>s===404))"); say(gone, 'the Coffin Hound is gone'); await b.close()
    print(ok, 'of', ok + bad); raise SystemExit(bad > 0)
asyncio.run(main())
