import asyncio, sys, json, base64
from playwright.async_api import async_playwright
# usage: shot.py w h scale  name:js  name:js ...
async def main():
    w,h,sc=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3])
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        logs=[]
        pg.on('console',lambda m:logs.append(m.text[:6000])); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:1500]))
        await pg.add_init_script('window.__test={scale:%s,samples:%s}'%(sc,'0' if sc<1 else '0'))
        await pg.goto('http://127.0.0.1:8123/index.html')
        try: await pg.wait_for_function('window.READY===true',timeout=150000)
        except Exception as e: print('NOT READY',e)
        for l in logs[:12]: print('LOG',l)
        logs.clear()
        for a in sys.argv[4:]:
            name,js=a.split(':',1)
            import time; t=time.time()
            try: r=await pg.evaluate('()=>{'+js+'\n;G.draw();const u=document.getElementById("c").toDataURL("image/jpeg",.9);return u}')
            except Exception as e: print(name,'FAIL',str(e)[:900]); continue
            if name.startswith('ui_'):
                await pg.screenshot(path=f'shots/{name}.jpg',type='jpeg',quality=88)
            else: open(f'shots/{name}.jpg','wb').write(base64.b64decode(r.split(',')[1]))
            print(name,round(time.time()-t,1),'s'); 
            for l in logs[:8]: print('LOG',l)
            logs.clear()
        await b.close()
asyncio.run(main())
