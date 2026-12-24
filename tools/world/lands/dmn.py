# a browser that stays open: drop a .js file in q/, get q/name.out and any pictures it returns. "reload" reloads the page.
import asyncio,os,glob,base64,json,time,sys
from playwright.async_api import async_playwright
Q='/home/claude/work/q/';os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1280,'height':720});logs=[];cdp=await pg.context.new_cdp_session(pg);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
        pg.on('console',lambda m:logs.append(m.text[:3000]) if 'GL Driver' not in m.text and '404' not in m.text else None);pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)[:300]+' '+(e.stack or '')[:500]))
        await pg.add_init_script('window.__test={scale:.75,samples:0,wild:0}')
        async def load(q=''):
            await pg.goto('http://127.0.0.1:8123/index.html'+(f'?land={q}' if q else ''));t=time.time()
            while time.time()-t<150:
                if await pg.evaluate('window.READY===true'):return
                if any('PAGEERR' in l for l in logs):return
                await asyncio.sleep(.5)
        print('up',flush=True)
        while True:
            for f in sorted(glob.glob(Q+'*.js')):
                n=os.path.basename(f)[:-3];src=open(f).read();os.remove(f);logs.clear();t=time.time();r=None
                try:
                    if src.startswith('//reload'):await load(src.split('\n')[0][8:].strip())
                    r=await asyncio.wait_for(pg.evaluate('async()=>{const shot=()=>{G.draw();return document.getElementById("c").toDataURL("image/jpeg",.9)};const out={};'+src+'\n;return out}'),900)
                except Exception as e:logs.append('THREW '+str(e)[:900])
                for k,v in (r or {}).items():
                    if isinstance(v,str) and v.startswith('data:'):open(f'/home/claude/work/shots/{k}.jpg','wb').write(base64.b64decode(v.split(',')[1]))
                    else:logs.append(f'{k} = {json.dumps(v)[:3000]}')
                open(Q+n+'.tmp','w').write('\n'.join(dict.fromkeys(logs))+f'\n[{time.time()-t:.0f}s]\n');os.rename(Q+n+'.tmp',Q+n+'.out')
            await asyncio.sleep(.2)
asyncio.run(main())
