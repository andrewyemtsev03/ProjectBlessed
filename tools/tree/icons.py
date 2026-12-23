import asyncio
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':1584,'height':1600});await pg.goto('file:///home/claude/work/tree/icons.html');e=await pg.query_selector('svg');await e.screenshot(path='icons.png',omit_background=True);await b.close()
    im=Image.open('icons.png').convert('RGBA');print(im.size);im.save('../painted/tree/icons.webp',quality=80,alpha_quality=90,method=6)
asyncio.run(main())
