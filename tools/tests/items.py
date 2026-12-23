"""Serve game on 8123 first. Set CHROME if the local browser is outside the usual path."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
        args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'favicon.ico' not in m.location['url'] else None)
    page.add_init_script('window.__test={scale:.5,samples:0,save:true}; const random=Math.random; Math.random=()=>window.fixedRoll ?? random()')
    page.goto('http://127.0.0.1:8123/')
    def enter():
        page.wait_for_function('window.READY === true', timeout=120000)
        page.evaluate('G.grown')
        page.evaluate('G.enter()')
        page.wait_for_function('G.input.live')

    enter()
    page.keyboard.press('i')
    assert page.evaluate('G.game.paused && !G.input.live')
    for weapon in ['vesper', 'thread', 'bloodletter']:
        page.click('[data-item='+weapon+']')
        for i in [1,2,0]:
            page.locator('#arm-forms button').nth(i).click()
            assert page.locator('#arm-equip').is_visible() == (i == 0)
        page.click('#arm-equip')
        assert page.evaluate('G.game.gear.primary') == weapon
        page.evaluate('G.draw()')
    page.keyboard.press('i')
    page.wait_for_function('G.input.live')
    page.reload()
    enter()
    assert page.evaluate('G.game.gear.primary') == 'bloodletter'
    # Two targets within the same arc. Fix random rolls so we can compare exact damage.
    result = page.evaluate("""() => {
      const g = G.game;
      const d = g.dummies[0], front = { ...d, x:g.pos.x, z:g.pos.z+1, hp:999, max:999, dead:0 };
      const targets = g.dummies = [front, {...front}];
      const strike = id => {
        g.equip(id);
        const before = targets.map(t=>t.hp);
        g.strike(); G.draw();
        return [g.hp, ...targets.map((t,i)=>before[i]-t.hp)];
      };
      try {
        window.fixedRoll = .5;
        g.face=0; g.hp=80;
        const a = strike('bloodletter'), b = strike('vesper');
        g.hp=3; const c = strike('bloodletter');
        const series = Array.from({length:5},()=>strike('thread')[1]);
        const normal = strike('penitent');
        g.level=10; g.P.roll=1;
        return [a,b,c,series,normal,g.gear.kill(g.level),g.P.inc(front),g.P.bite().toFixed(2)];
      } finally { delete window.fixedRoll; }
    }""")
    assert result == [[77,53,53], [79,33,33], [3,37,37], [30,30,30,30,60], [3,37,37], 12,36,'2.25'], result
    page.set_viewport_size({'width':390,'height':800})
    page.evaluate("document.body.classList.add('touch')")
    assert page.evaluate("document.querySelector('#side').getBoundingClientRect().left > document.querySelector('#life').getBoundingClientRect().right")
    page.click('#b-items')
    page.click('[data-item=heart]')
    assert '3 / 3' in page.inner_text('#arm-state')
    page.keyboard.press('Escape')
    page.wait_for_function('G.input.live')
    assert not errors, errors
    print('Equipment, forms, reload, multi-target combat, stacks and mobile layout passed.')
    browser.close()
