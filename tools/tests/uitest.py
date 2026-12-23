import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);L=[]
        async def page(w,h,**k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);pg=await c.new_page();pg.on('pageerror',lambda e:L.append(str(e)[:300]));await pg.add_init_script('window.__test={scale:1,samples:0}');await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function('window.READY===true',timeout=120000);await pg.evaluate("G.enter();G.live(9);window.run=n=>{for(let i=0;i<n;i++)G.step(1/60)};run(20)");return pg
        pg=await page(1000,650)
        await pg.evaluate('G.game.slain(G.game.foes[0]);run(180)')
        assert await pg.evaluate('G.game.level===2 && !G.game.paused && G.input.live')
        assert not await pg.locator('#draw,#deck,#b-spell').count()
        await pg.mouse.move(510,350)
        await pg.mouse.down(button='right')
        await pg.keyboard.down('e')
        await pg.evaluate('run(30)')
        assert await pg.evaluate("G.game.state==='free' && !G.game.spell")
        await pg.mouse.up(button='right')
        await pg.keyboard.up('e')
        q=await page(390,800,has_touch=True,is_mobile=True)
        await q.evaluate('G.game.slain(G.game.foes[0]);run(180)')
        assert await q.evaluate('G.game.level===2 && G.input.live && !G.game.paused')
        assert not L,L
        await b.close()
asyncio.run(main())
