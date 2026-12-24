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
    assert not page.locator('#armoury iframe').get_attribute('src')
    page.keyboard.press('Escape')
    page.click('#b-controls')
    page.wait_for_selector('#panel')
    page.keyboard.press('Escape')
    page.wait_for_selector('#choices')
    assert not page.locator('#bestiary iframe').get_attribute('src')
    page.click('#b-bestiary')
    beasts = page.frame_locator('#bestiary iframe')
    beasts.locator('.card').first.wait_for()
    assert beasts.locator('.card').count() == 6
    beasts.locator('#filter').select_option(label='In town')
    assert beasts.locator('.card').count() == 2
    beasts.locator('#clear').click()
    beasts.locator('#search').fill('wheel')
    assert beasts.locator('.card').count() == 1
    beasts.locator('[data-id=wheel]').click()
    beasts.locator('#motion').select_option(label='Last Revolution')
    beasts.locator('#play').click()
    page.keyboard.press('Escape')
    beasts.locator('dialog[open]').wait_for(state='hidden')
    page.keyboard.press('Escape')
    page.wait_for_selector('#bestiary',state='hidden')
    assert page.evaluate('G.game.paused && !G.input.live')
    page.click('#b-armoury')
    gallery = page.frame_locator('#armoury iframe')
    gallery.locator('.card').first.wait_for()
    assert page.evaluate('G.game.paused && !G.input.live')
    assert gallery.locator('.card').count() == 35
    gallery.locator('#search').fill('Nine Tails')
    assert gallery.locator('.card').count() == 1
    gallery.locator('[data-id=fox]').click()
    gallery.locator('dialog[open]').wait_for()
    page.keyboard.press('Escape')
    gallery.locator('dialog[open]').wait_for(state='hidden')
    assert page.evaluate('G.game.paused && !G.input.live')
    page.keyboard.press('Escape')
    page.wait_for_selector('#armoury',state='hidden')
    page.keyboard.press('Escape')
    page.wait_for_function('G.input.live && !G.game.paused')
    page.keyboard.press('Escape')
    page.click('#b-armoury')
    gallery.locator('#resume').wait_for()
    assert gallery.locator('.card').count() == 35
    gallery.locator('#resume').click()
    page.click('#continue')
    page.wait_for_function('G.input.live')
    page.keyboard.press('i')
    assert page.evaluate('G.game.paused && !G.input.live')
    for weapon in ['iris', 'vesper', 'thread', 'bloodletter', 'camellia', 'heron', 'sunrise', 'shotgun', 'carbine', 'railgun']:
        page.click('[data-item='+weapon+']')
        page.click('#arm-equip')
        assert page.evaluate('G.game.gear.primary') == weapon
        page.evaluate('G.draw()')
    page.keyboard.press('i')
    page.wait_for_function('G.input.live')
    page.reload()
    enter()
    assert page.evaluate('G.game.gear.primary') == 'railgun'
    # Both textured and procedural models must remain valid without unlocking design-only items.
    assert page.evaluate('''async () => {
      const {studies, study}=await import('/js/items/designs.js');
      const {weapons,relics}=await import('/js/items/equipment.js');
      const seen=new Set();
      for(const {id} of studies){
        const g=study(id), {position,alloy,normal}=g.attributes;
        if((['iris','dusk'].includes(id))!==!!weapons[id] || relics[id] || seen.has(g) || g!==study(id)) return false;
        const surface = id==='iris' ? g.attributes.uv : alloy;
        if(!position.count || position.count!==surface.count || position.count!==normal.count) return false;
        if(id==='iris'){
          if(!g.userData.bladeMap || surface.itemSize!==2 || !g.index?.count || g.index.count%3) return false;
        } else if(position.count%3 || surface.itemSize!==4) return false;
        if([position,surface,normal].some(a=>!a.array.every(Number.isFinite))) return false;
        seen.add(g);
      }
      return seen.size===10;
    }''')
    # Fire using the game's input binding. Keep two targets in line with a wall behind them.
    page.evaluate("""() => {
      const g = G.game; window.fixedRoll = .5; window.run = n => { while(n--) G.step(1/60); };
      window.originals = { dummies:g.dummies, cols:g.cols, breaks:g.breaks, foes:g.foes };
      const d = g.dummies[0], p = g.pos; g.foes = []; g.breaks = [];
      g.dummies = [3,5,9].map(distance=>({...d,x:p.x,z:p.z+distance,hp:999,max:999,dead:0}));
      g.cols = [{x:p.x,z:p.z+7,r:.8,disc:true,h:4,y:0}];
      G.input.byTouch = true;
    }""")
    page.keyboard.press('j')
    page.evaluate('run(1);G.draw()')
    assert page.evaluate('G.game.dummies.map(t=>999-t.hp)') == [82,98,0]
    assert page.evaluate("G.game.state==='fire' && G.game.firearms.rail.bolt.visible && !G.game.hero.ribbon.m.visible")
    page.keyboard.press('j')
    page.evaluate('run(13)')
    assert page.evaluate('G.game.dummies.map(t=>999-t.hp)') == [82,98,0]
    page.evaluate('G.input.drop();run(55)')
    for weapon,damage in [('carbine',17),('shotgun',48)]:
        page.evaluate("""id => {
          const g=G.game; g.equip(id); g.dummies.forEach(t=>t.hp=999);
          g.dummies[0].z = g.pos.z+3; G.input.byTouch=true;
        }""",weapon)
        page.keyboard.press('j')
        page.evaluate('run(1);G.draw()')
        assert page.evaluate('G.game.dummies.map(t=>999-t.hp)') == [damage,0,0]
        page.evaluate('run(65)')
    page.evaluate("""() => {
      const g=G.game; Object.assign(g,originals); g.equip('bloodletter'); run(2);
      delete window.fixedRoll;
    }""")
    assert page.evaluate("!G.game.hero.gun && !G.game.firearms.rays.some(m=>m.visible)")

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
    # Move away from the cursor while firing. One step is 1/60 s.
    page.set_viewport_size({'width':1280,'height':720})
    page.reload()
    enter()
    page.evaluate('''() => {
      const g=G.game; G.live(9); g.equip('railgun');
      g.foes=[]; g.breaks=[]; g.cols=[]; g.dummies=[];
      window.run=n=>{while(n--) G.step(1/60)};
      run(50); G.draw(); window.before=g.pos.clone();
    }''')
    page.mouse.move(1060,360)
    page.keyboard.down('a')
    page.mouse.down()
    page.evaluate('run(1)')
    assert page.evaluate("G.game.firearms.rail.age===0 && !G.game.firearms.rail.sight.hidden")
    page.evaluate('run(12)')
    assert page.evaluate('''() => {
      const g=G.game, delta=g.pos.clone().sub(before);
      return delta.x*Math.sin(g.face)+delta.z*Math.cos(g.face)<-.4;
    }''')
    page.evaluate('run(27)')
    assert page.evaluate('G.game.cd.fire>.55 && G.game.firearms.rail.age<.05')
    page.mouse.up()
    page.keyboard.press('Space')
    page.evaluate('run(1)')
    assert page.evaluate("G.game.state==='dodge' && G.game.firearms.rail.sight.hidden")
    page.keyboard.up('a')
    page.evaluate('run(50)')
    page.keyboard.press('j')
    page.evaluate('run(31)')
    assert page.evaluate('G.game.cd.fire>0 && G.game.cd.fire<.16')
    page.keyboard.press('j')
    page.evaluate('run(5)')
    assert page.evaluate('G.game.cd.fire<.06')
    page.evaluate('run(4)')
    assert page.evaluate('G.game.cd.fire>.55')
    page.evaluate("run(45); G.game.equip('penitent')")
    assert page.evaluate("G.game.firearms.rail.sight.hidden && !G.game.firearms.rail.guide.visible && !document.body.classList.contains('rail-aim')")
    # Equip and persist the rapier, then test a real tap, a buffered click and a held chain.
    page.keyboard.press('i')
    page.click('[data-item=iris]')
    page.click('#arm-equip')
    page.keyboard.press('Escape')
    page.reload()
    enter()
    assert page.evaluate("G.game.gear.primary==='iris' && G.game.hero.combo")
    page.mouse.move(1060,360)
    page.evaluate('''async () => {
      const g=G.game; G.live(9); window.fixedRoll=.5; window.run=n=>{while(n--)G.step(1/60)};
      g.foes=[]; g.breaks=[]; g.cols=[];
      const d=g.dummies[0]; g.dummies=[]; run(35); G.draw();
      const {bearing}=await import('/js/items/rail.js'), a=bearing(g,G.input,4);
      const pt=(r,b=a)=>({x:g.pos.x+r*Math.sin(b),z:g.pos.z+r*Math.cos(b)});
      g.dummies=[pt(1.44),pt(1.75,a+.95),pt(2.91),pt(1.55,a+Math.PI)].map(pos=>({...d,...pos,r:.32,hp:999,max:999,dead:0}));
      window.hit=stage=>{
        for(let i=0;i<60;i++){
          run(1);
          if(g.sw.stage===stage && g.did){
            G.draw();
            return g.dummies.map(t=>999-t.hp);
          }
        }
        throw Error('Failed to reach Black Iris move '+stage);
      };
    }''')
    page.mouse.click(1060,360)
    assert page.evaluate('hit(1)') == [30,0,0,0]
    page.mouse.click(1060,360)
    assert page.evaluate('hit(2)') == [67,37,0,0]
    page.mouse.click(1060,360)
    assert page.evaluate('hit(3)') == [140,37,73,0]
    assert page.evaluate('G.game.irisFX.flower.visible')
    page.evaluate('run(65)')
    assert page.evaluate("G.game.state==='free' && !G.game.irisFX.flower.visible")
    # All three taps arrive before the first recovery. The third must survive the cut.
    page.mouse.click(1060,360)
    page.evaluate('run(3)')
    page.mouse.click(1060,360)
    page.evaluate('run(3)')
    page.mouse.click(1060,360)
    page.evaluate('hit(1);hit(2);run(5)')
    assert page.evaluate('G.game.irisFX.sweep.visible && G.game.irisFX.sweep.geometry.drawRange.count>0')
    page.evaluate('hit(3);run(50)')
    assert page.evaluate("G.game.state==='free' && !G.input.comboThird")
    page.mouse.down()
    page.evaluate('hit(1); hit(2); hit(3)')
    page.mouse.up()
    page.keyboard.press('Space')
    page.evaluate('run(12)')
    assert page.evaluate("G.game.state==='dodge' && !G.game.far")
    page.evaluate("run(50)")
    for fps in [30,120]:
        page.mouse.down()
        result=page.evaluate('''fps=>{
          const g=G.game,h=g.hero; const moves=[];
          for(let i=0;i<fps*2;i++){
            G.step(1/fps);
            if(!h.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))throw Error('Bad pose');
            if(g.state==='slash' && g.did && moves.at(-1)!==g.sw.stage){
              if(g.st!==g.sw.hit || h.comboTime!==g.st)throw Error('Animation missed contact');
              moves.push(g.sw.stage);
              if(moves.length===3)break;
            }
          }
          return moves;
        }''',fps)
        assert result==[1,2,3], result
        page.mouse.up()
        page.evaluate('run(60)')
    page.evaluate("G.game.equip('penitent');run(2)")
    assert page.evaluate("!G.game.hero.combo && !G.game.sw.stage && !G.game.ui.comboIcon")
    # The scythe shares the combo clock but has different arcs and a full-circle finish.
    page.keyboard.press('i')
    page.click('[data-item=dusk]')
    page.click('#arm-equip')
    page.keyboard.press('Escape')
    page.reload()
    enter()
    assert page.evaluate("G.game.gear.primary==='dusk' && G.game.hero.combo==='dusk'")
    page.mouse.move(1060,360)
    page.evaluate('''async () => {
      const g=G.game; G.live(9); window.fixedRoll=.5;
      const d=g.dummies[0]; g.dummies=[]; g.foes=[]; g.breaks=[]; g.cols=[];
      window.run=n=>{while(n--)G.step(1/60)};
      run(35); G.draw();
      const {bearing}=await import('/js/items/rail.js'),a=bearing(g,G.input,4);
      const pt=(r,b)=>({x:g.pos.x+r*Math.sin(a+b),z:g.pos.z+r*Math.cos(a+b)});
      g.dummies=[pt(1.78,0),pt(2.1,1.15),pt(2,Math.PI),pt(2.4,-1.1)].map(pos=>({...d,...pos,r:.32,hp:999,max:999,dead:0}));
      g.cols=[{...pt(1.45,-1.1),r:.45,disc:true,h:4,y:0}];
      window.reap=stage=>{
        for(let i=0;i<70;i++){
          run(1);
          if(g.sw.stage===stage && g.did){
            G.draw();
            return g.dummies.map(t=>999-t.hp);
          }
        }
        throw Error('Eventide stage '+stage);
      };
    }''')
    page.mouse.down()
    assert page.evaluate('reap(1)')==[45,45,0,0]
    assert page.evaluate('reap(2)')==[95,95,0,0]
    assert page.evaluate('reap(3)')==[183,183,88,0]
    page.mouse.up()
    assert page.evaluate('G.game.duskFX.band.visible && G.game.duskFX.flash.visible')
    page.keyboard.press('Space')
    page.evaluate('run(16)')
    assert page.evaluate("G.game.state==='dodge' && !G.game.far")
    page.evaluate("run(60); G.game.equip('iris');run(2)")
    assert page.evaluate("!G.game.duskFX.band.visible && G.game.comboFX===G.game.irisFX")
    # Bloodletter pays once per swing and reclaims only on a connecting rupture.
    page.evaluate('''async () => {
      const g=G.game;g.equip('bloodletter');g.hp=80;g.cols=[];
      const {bearing}=await import('/js/items/rail.js'),a=bearing(g,G.input,7);
      const pt=r=>({x:g.pos.x+r*Math.sin(a),z:g.pos.z+r*Math.cos(a)});
      const d=g.dummies[0];
      g.dummies=[1.65,1.75,4,6].map(r=>({...d,...pt(r),hp:999,max:999,dead:0}));
      g.cols=[{...pt(5),r:.45,disc:true,h:4,y:0}];
    }''')
    page.mouse.down()
    for stage in [1,2]:
        page.evaluate('reap('+str(stage)+')')
        assert page.evaluate('[G.game.hp,G.game.drops]')==[80-3*stage,stage]
    # Press right as soon as the overhead swing starts, while left is still held.
    assert page.evaluate("for(let i=0;i<60 && G.game.sw.stage!==3;i++)run(1); G.game.sw.stage===3 && !G.game.did")
    page.mouse.click(1060,360,button='right')
    page.evaluate('run(1)')
    page.mouse.up()
    page.evaluate('reap(3)')
    assert page.evaluate('[G.game.hp,G.game.drops]')==[71,3]
    damage=page.evaluate('reap(4)')
    assert damage[0]==damage[1] and damage[0]>damage[2]>0 and damage[3]==0,damage
    assert page.evaluate('G.game.hp===80 && !G.game.drops && G.game.cd.secondary===2.6')
    page.evaluate('run(60)')
    page.keyboard.press('e')
    assert page.evaluate("run(5); G.game.state==='free'")
    page.evaluate('run(120); G.game.hp=3')
    page.mouse.click(1060,360)
    page.evaluate('reap(1)')
    assert page.evaluate('G.game.hp===3 && !G.game.drops')
    page.evaluate('run(55); G.game.dummies=[]; G.game.drops=2')
    page.keyboard.press('e')
    page.evaluate('reap(4);run(60)')
    assert page.evaluate('G.game.drops===2 && G.game.hp===3')
    page.evaluate("G.game.equip('penitent')")
    page.mouse.click(1060,360,button='right')
    assert page.evaluate("run(10); G.game.state==='free' && !G.game.drops && document.getElementById('s-secondary').hidden")
    assert not errors, errors
    print('Equipment, reload, Bloodletter, Eventide and Black Iris combos, melee, piercing, obstacles, spread, cooldown, strafing, repeat, buffering, dodge, stacks and mobile layout passed.')
    browser.close()
