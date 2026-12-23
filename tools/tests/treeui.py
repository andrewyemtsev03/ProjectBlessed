import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);L=[]
        async def page(w,h,**k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);pg=await c.new_page();pg.on('pageerror',lambda e:L.append(str(e)[:400]));await pg.add_init_script('window.__test={scale:.5,samples:0,save:1}');return pg
        async def boot(pg):
            await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function('window.READY===true',timeout=120000);await pg.evaluate("G.grown.then(()=>{G.enter();G.live(9);window.run=n=>{for(let i=0;i<n;i++)G.step(1/60)};window.pt=i=>{const t=G.tree,n=t.n[i];return [t.W/2+(n.x-t.x)*t.s,t.H/2+(n.y-t.y)*t.s]};run(20)})")
        st='()=>[G.tree.points,G.tree.has.size-1,"hp",Math.round(G.game.hp)+"/"+G.game.maxHp,"lvl",G.game.level,G.game.spell].join(" ")'
        pg=await page(1280,720);await boot(pg);print('fresh',await pg.evaluate(st),'button:',await pg.inner_text('#b-tree'))
        await pg.keyboard.press('p');await pg.wait_for_function('G.tree.pane&&document.getElementById("t-wait").hidden');await pg.wait_for_timeout(300)
        near=await pg.evaluate("(()=>{const t=G.tree;return t.n.find(n=>t.dist[n.id]===4&&n.t===1).id})()")
        x,y=await pg.evaluate(f'pt({near})');await pg.mouse.move(x,y);await pg.wait_for_timeout(200);print('hover:',(await pg.inner_text('#tt')).replace('\n',' | '));await pg.mouse.click(x,y);await pg.wait_for_timeout(100);print('no points:',await pg.evaluate(st),'said:',await pg.inner_text('#t-say'))
        await pg.keyboard.press('p');await pg.wait_for_timeout(200)
        # first kill, choose, then points
        await pg.mouse.move(760,330);await pg.evaluate("{const f=G.game.foes[0];f.home=[3,8,-1];f.reset();f.hp=1;G.game.pos.set(1.6,0,8.6);G.input.queue('slash');run(230)}");await pg.wait_for_timeout(1300);await pg.keyboard.press('1');await pg.wait_for_timeout(900);await pg.evaluate('run(5);G.draw()');print('after kill:',await pg.evaluate(st),'button:',await pg.inner_text('#b-tree'));await pg.screenshot(path='shots/u1.png')
        for k in range(3): await pg.evaluate("G.game.gain(200)")
        await pg.evaluate("run(20)");print('levels:',await pg.evaluate(st))
        await pg.keyboard.press('p');await pg.wait_for_timeout(400);x,y=await pg.evaluate(f'pt({near})');await pg.mouse.click(x,y);await pg.wait_for_timeout(700);print('took 4:',await pg.evaluate(st));mid=await pg.evaluate(f"(()=>{{const t=G.tree;return [...t.has].filter(i=>i).at(-3)}})()");x,y=await pg.evaluate(f'pt({mid})');await pg.mouse.move(x,y);await pg.wait_for_timeout(200);print('hover owned:',(await pg.inner_text('#tt')).replace('\n',' | '));await pg.screenshot(path='shots/u2.png')
        await pg.mouse.click(x,y);await pg.wait_for_timeout(200);print('cut back:',await pg.evaluate(st))
        # drag must not spend
        await pg.mouse.move(640,360);await pg.mouse.down();await pg.mouse.move(500,300,steps=6);await pg.mouse.up();print('drag:',await pg.evaluate(st),await pg.evaluate('[G.tree.x|0,G.tree.y|0]'))
        await pg.fill('#t-find','crit');await pg.wait_for_timeout(100);print('search crit:',await pg.inner_text('#t-hits'));await pg.keyboard.press('Enter');await pg.wait_for_timeout(900);await pg.screenshot(path='shots/u3.png');print('found:',(await pg.inner_text('#tt')).replace('\n',' | '));await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.wait_for_timeout(100);print('closed:',await pg.evaluate('G.tree.open'),'input live',await pg.evaluate('G.input.live'))
        await pg.keyboard.press('p');await pg.wait_for_timeout(200);await pg.click('#t-gift');k=await pg.evaluate("(()=>{const t=G.tree,n=t.n.find(n=>n.t===3);t.take(n.id);return [n.name,t.has.has(n.id)]})()");print('keystone',k,await pg.evaluate(st));await pg.keyboard.press('Escape')
        await boot(pg);print('after reload:',await pg.evaluate(st),await pg.evaluate('JSON.stringify(G.tree.keys)'),'button:',await pg.inner_text('#b-tree'))
        await pg.click('#b-help');await pg.wait_for_timeout(150);await pg.screenshot(path='shots/u4.png')
        # phone
        ph=await page(390,844,has_touch=True,is_mobile=True,device_scale_factor=2);await boot(ph);await ph.evaluate("G.game.level=6;G.tree.sheet()");await ph.tap('#b-tree');await ph.wait_for_function('G.tree.pane&&document.getElementById("t-wait").hidden');await ph.wait_for_timeout(400);x,y=await ph.evaluate(f'pt({near})');await ph.evaluate(f"(()=>{{const n=G.tree.n[{near}];G.tree.x=n.x;G.tree.y=n.y;G.tree.wake()}})()");await ph.touchscreen.tap(195,422);await ph.wait_for_timeout(200);a=await ph.evaluate(st);await ph.screenshot(path='shots/u5.png');await ph.touchscreen.tap(195,422);await ph.wait_for_timeout(500);print('phone: first tap',a,'second tap',await ph.evaluate(st))
        print('errors',L);await b.close()
asyncio.run(main())
