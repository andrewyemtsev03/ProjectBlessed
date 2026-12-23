import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);L=[]
        c=await b.new_context(viewport={'width':1440,'height':900});pg=await c.new_page();pg.on('pageerror',lambda e:L.append(str(e)[:400]));pg.on('console',lambda m:L.append(m.text[:200]) if m.type=='error' else None)
        await pg.add_init_script('window.__test={scale:.5,samples:0}');await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function('window.READY===true',timeout=120000);await pg.evaluate("G.enter();G.live(9);G.game.level=2;for(let i=0;i<20;i++)G.step(1/60)")
        await pg.evaluate('G.grown');await pg.keyboard.press('p');await pg.wait_for_function('G.tree.pane&&document.getElementById("t-wait").hidden',timeout=30000);await pg.wait_for_timeout(500);await pg.screenshot(path='shots/t1.png')
        print(await pg.evaluate("(()=>{const t=G.tree;t.zoom(.01,700,450,true);const a=performance.now();for(let i=0;i<10;i++)t.draw();const far=(performance.now()-a)/10;return [t.points,far.toFixed(1),(performance.now()-a).toFixed(0)]})()"));await pg.wait_for_timeout(300);await pg.screenshot(path='shots/t2.png')
        await pg.evaluate("""(()=>{const t=G.tree;t.bonus=230;for(const n of ['Judgement','The Great Sword','Silk','Duel','Spilled Ink','Second Helping','No Wasted Motion','Mercy Stroke','Rain Runner']){const q=t.n.find(q=>q.name===n);if(q)t.take(q.id)}return t.points})()""");await pg.wait_for_timeout(2500);await pg.screenshot(path='shots/t3.png')
        await pg.evaluate("G.tree.zs=0;G.tree.x=300;G.tree.y=-1050;G.tree.s=.62;G.tree.wake()");await pg.mouse.move(700,420);await pg.wait_for_timeout(500);await pg.screenshot(path='shots/t4.png')
        print('errors',L);await b.close()
asyncio.run(main())
