import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);L=[]
        async def page(w,h,**k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);pg=await c.new_page();pg.on('pageerror',lambda e:L.append(str(e)[:300]));await pg.add_init_script('window.__test={scale:.7,samples:0}');await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function('window.READY===true',timeout=120000);await pg.evaluate("async()=>{G.enter();G.live(9);await G.wild.load();G.game.level=2;window.run=n=>{for(let i=0;i<n;i++)G.step(1/60);G.draw()};run(5)}");return pg
        st="()=>({x:+G.game.pos.x.toFixed(1),z:+G.game.pos.z.toFixed(1),s:+G.eyes.s.toFixed(2),yaw:+G.eyes.yaw.toFixed(2),pitch:+G.eyes.pitch.toFixed(2),lock:G.eyes.locked,state:G.game.state,hint:document.getElementById('look').className+'|'+document.getElementById('look').textContent,cap:document.querySelector('#cap h2').textContent})"
        pg=await page(1280,720);kb,ms=pg.keyboard,pg.mouse
        await pg.evaluate("G.game.pos.set(-31,0,3.5);G.game.foes.forEach(f=>{if(f.home[0]>-30&&f.home[0]<-20)f.dead=1});run(40)")
        await ms.move(500,300);await kb.down('w');await kb.down('a');await pg.evaluate('run(200)');print('walked out',await pg.evaluate(st))
        await kb.up('a');await kb.up('w');await pg.evaluate('run(10)');await ms.move(700,320);print('mouse right',await pg.evaluate(st))
        await ms.move(500,280);print('mouse back',await pg.evaluate(st));await ms.click(500,280);await pg.wait_for_timeout(300);print('clicked',await pg.evaluate(st));await pg.evaluate('run(12)');print('swing',await pg.evaluate(st));await pg.screenshot(path='shots/u1.jpg',type='jpeg',quality=88)
        await ms.move(560,280);await pg.wait_for_timeout(50);print('locked move',await pg.evaluate(st))
        await kb.press('p');await pg.wait_for_timeout(900);print('tree open',await pg.evaluate("()=>[G.tree.open,G.eyes.locked,document.body.className]"));await kb.press('Escape');await pg.wait_for_timeout(300);print('after esc',await pg.evaluate("()=>[G.tree.open,G.eyes.locked,G.input.live]"))
        await kb.press('Space');await pg.evaluate('run(12)');await pg.screenshot(path='shots/u2.jpg',type='jpeg',quality=88);print('roll',await pg.evaluate(st));await pg.evaluate('run(40)')
        # first level-up outside
        await pg.evaluate("G.game.level=1;G.game.spell=null;G.game.xp=0;(()=>{const w=G.game.foes.find(f=>!f.hound&&f.home[0]<-60);G.game.pos.set(w.x+1.6,G.hgt(w.x+1.6,w.z),w.z);G.eyes.yaw=Math.PI/2;run(3);w.hurt(9999,0,0,G.game);})();run(70)");await pg.screenshot(path='shots/u3.jpg',type='jpeg',quality=88);await pg.evaluate('run(120)');await pg.wait_for_timeout(1500);print('cards',await pg.evaluate("()=>[G.game.paused,document.body.className,document.querySelectorAll('.card').length]"));await pg.screenshot(path='shots/u4.jpg',type='jpeg',quality=88)
        await pg.keyboard.press('2');await pg.wait_for_timeout(900);await pg.evaluate('run(30)');print('after card',await pg.evaluate("()=>[G.game.paused,G.game.spell,G.input.live]"))
        # phone
        ph=await page(844,390,has_touch=True,is_mobile=True,device_scale_factor=2);await ph.evaluate("document.body.classList.contains('touch')||0;G.game.pos.set(-50,0,3.5);G.eyes.out=true;G.eyes.s=1;run(30)");a=await ph.evaluate(st)
        cdp=await ph.context.new_cdp_session(ph)
        async def drag(x,y,x2,y2):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
            for i in range(1,9): await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(x2-x)*i/8,'y':y+(y2-y)*i/8,'id':1}]})
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        await drag(500,150,400,150);print('phone',a,'\n after drag left',await ph.evaluate(st),await ph.evaluate("document.body.className"));await ph.evaluate('run(20)');await ph.screenshot(path='shots/u5.jpg',type='jpeg',quality=88)
        print('errors',L);await b.close()
asyncio.run(main())
