"""Serve game on 8123. Exercise the real strike and death paths with both enemy rigs."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),
        args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1024,'height':700})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script("window.__test={scale:.5,samples:0,foes:[[0,6,3.14]],hounds:[[0,6,3.14]]}")
    page.goto('http://127.0.0.1:8123/')
    page.wait_for_function('window.READY===true',timeout=120000)
    page.evaluate('G.grown')
    page.evaluate('G.enter()')
    page.wait_for_function('G.input.live')
    counts=page.evaluate("""async ()=>{
      const {weapons}=await import('/js/items/equipment.js');
      const g=G.game,foes=g.foes.slice(),input=G.input;
      const step=n=>{while(n--)G.step(1/60)};
      G.live(9); g.dummies=[]; g.breaks=[]; g.level=2;
      let kills=0;
      for(const f of foes)for(const id of Object.keys(weapons)){
        for(const alt of id==='bloodletter'?[false,true]:[false]){
          g.foes=[f]; g.wakeUp(f); g.cols=[]; g.equip(id);
          Object.assign(g,{state:'free',face:0,legs:0,stop:0,safe:10});
          g.cd.fire=g.cd.secondary=0;
          g.pos.set(0,0,4.3);g.vel=[0,0];
          f.hp=1; f.show(true); input.drop();input.byTouch=true;
          input.queue(alt?'secondary':'slash');
          for(let i=0;i<55 && !f.dead;i++)step(1);
          if(!f.dead || !f.flight)throw Error('No launch '+id+' '+f.state);
          const x=f.x,z=f.z,dir={...f.flight};
          if(alt||weapons[id].shot||id==='iris'){
            if(dir.z<.94)throw Error('Not forward '+id);
          }else if(dir.x<.75)throw Error('Not across '+id);
          step(18);
          if(!f.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))throw Error('Bad rig '+id);
          step(62);
          if(f.flight || (f.x-x)*dir.x+(f.z-z)*dir.z<.65)throw Error('Bad travel '+id);
          kills++;
        }
      }
      const f=foes[0];g.wakeUp(f);
      if(f.flight)throw Error('Respawn retained throw');
      const {launch,moveBody}=await import('/js/items/impact.js');
      f.dead=true;g.equip('bloodletter');g.sw={stage:2,dir:-1};g.pos.set(0,0,4.3);
      launch(g,f);
      if(f.flight.x>-.75)throw Error('Return did not reverse');
      g.cols=[{x:-1.2,z:6.3,r:.46,disc:true}];
      for(let i=0;i<40;i++)moveBody(g,f,1/30);
      if(f.x<-.55 || f.flight)throw Error('Passed through wall');
      return kills;
    }""")
    assert counts==26 and not errors,(counts,errors)
    print('Passed',counts,'weapon kills, reverse sweep, reset and wall collision')
    browser.close()
