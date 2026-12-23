"""Exercise the ring controls against a locally served game, like treetest.py."""
import asyncio
import os
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=os.getenv("CHROME_PATH", "/usr/bin/google-chrome"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        page = await browser.new_page(viewport={"width": 1440, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        await page.add_init_script("window.__test={scale:.5,samples:0,save:1}")

        async def show():
            await page.goto("http://127.0.0.1:8123/index.html")
            await page.wait_for_function("window.READY===true", timeout=120000)
            await page.evaluate("async()=>{await G.grown; G.enter(); G.live(9); G.step(.016)}")
            await page.click("#b-tree")
            await page.wait_for_function("G.tree.pane && document.getElementById('t-wait').hidden")

        async def state():
            return await page.evaluate("()=>[G.tree.run.order,[...G.tree.has],G.tree.points,G.game.P.s]")

        await show()
        await page.evaluate("()=>{G.game.level=25; G.tree.startRun(0)}")
        await page.select_option('[aria-label="Inner ring"]', "ink")
        await page.select_option('[aria-label="Middle ring"]', "retro")
        assert (await state())[0] == ["ink", "retro", "dark"]
        await page.click(".ring[data-id=ink] .visit")
        await page.wait_for_function("G.tree.at(720,450) === 559")
        await page.mouse.click(720, 450)
        run = await state()
        assert len(run[1]) > 1
        for world in ("retro", "dark", "ink"):
            await page.click(f".book[data-id={world}]")
            assert await page.evaluate("id=>G.tree.n.every(n=>n.world===id)", world)
            assert (await state())[2] == 150
            await page.evaluate("G.tree.take(559)")
            assert (await state())[2] < 150
            assert (await state())[3] == run[3]
        await page.click(".back")
        assert await state() == run
        await page.click(".book[data-id=retro]")
        assert (await state())[2] < 150
        await page.click("#t-close")
        assert await state() == run
        await show()
        assert await state() == run
        await page.evaluate("()=>{G.tree.hide(); G.game.rise()}")
        order, owned, points, _ = await state()
        assert order != run[0] and owned == [0] and points == 72
        assert not errors, errors
        await browser.close()
        print("Ring swaps, practice isolation, reload and respawn passed")


asyncio.run(main())
