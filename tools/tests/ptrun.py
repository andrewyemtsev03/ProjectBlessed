import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=await b.new_page(viewport={'width':640,'height':400});pg.on('console',lambda m:print(m.text) if 'GL Driver' not in m.text else None);pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:400]))
        await pg.add_init_script('window.__test={scale:.5,samples:0,wild:0}');await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_function('window.READY===true',timeout=120000)
        try: await pg.evaluate('async()=>{'+open(sys.argv[1]).read()+'}')
        except Exception as e: print('THREW',str(e)[:700])
        await b.close()
asyncio.run(main())
