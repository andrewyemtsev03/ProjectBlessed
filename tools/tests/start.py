import asyncio,random,time
from playwright.async_api import async_playwright
async def one(b,name,delay,failrate):
    pg=await b.new_page(viewport={'width':480,'height':270});L=[];pg.on('pageerror',lambda e:L.append(str(e)[:200]));seen={};nf=[0];random.seed(3)
    async def h(rt):
        u=rt.request.url;await asyncio.sleep(random.random()*delay)
        if u not in seen and random.random()<failrate: seen[u]=1;nf[0]+=1;return await rt.abort()
        await rt.continue_()
    await pg.route('**/snd/*',h)
    await pg.add_init_script("const st=AudioBufferSourceNode.prototype.start;window.log=[];AudioBufferSourceNode.prototype.start=function(...a){log.push([Math.round(performance.now()-(window.t0||0)),+this.buffer.duration.toFixed(2),this.context.state]);return st.apply(this,a)};addEventListener('click',()=>{window.t0??=performance.now()},true)")
    t=time.time();await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function("!document.getElementById('go').disabled",timeout=60000);r=time.time()-t
    await pg.click('#go');await pg.wait_for_timeout(1500);print(name,'ready %.1fs'%r,'failed first try',nf[0],'| ms after click, length, state:',await pg.evaluate('log.slice(0,4)'),L);await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking'])
        await one(b,'normal',0,0);await one(b,'slow',2.5,0);await one(b,'flaky',1,.3);await b.close()
asyncio.run(main())
