import asyncio,sys,base64,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page();pg.on('console',lambda m:print(m.text[:900]) if '404' not in m.text else None)
        await pg.route('**/index.html',lambda r:r.fulfill(body='<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>',content_type='text/html'));await pg.goto('http://127.0.0.1:8124/index.html')
        r=await pg.evaluate('async()=>{'+open('/home/claude/work/wild/dump.js').read()+'}')
        for k,v in r.items(): open('/home/claude/work/wild/'+k,'wb').write(base64.b64decode(v))
        print({k:len(v) for k,v in r.items()});await b.close()
asyncio.run(main())
