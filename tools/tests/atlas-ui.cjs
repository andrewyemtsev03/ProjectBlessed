const {chromium}=require('playwright'), assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve('game');
const server=http.createServer((req,res)=>{
  let f=path.join(root,req.url.split('?')[0]);
  if (!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){console.log("missing",req.url);res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css'})[path.extname(f)]||'application/octet-stream');
  fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),err=[];
 p.on('pageerror',e=>{err.push(e.message);console.log('error',e.message,e.stack)});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')){err.push(m.text());console.log(m.text())}});
 await p.addInitScript(()=>window.__test={scale:.5,samples:0,save:1});
 const boot=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction('window.READY===true',null,{timeout:90000});await p.evaluate(async()=>{await G.grown;G.enter();G.live(9);for(let i=0;i<10;i++)G.step(1/60)});await p.waitForTimeout(400)};
 await boot();console.log('loaded');

 await p.evaluate(()=>{G.game.level=12;G.tree.startRun(0,['ink','dark','retro'])});
 await p.keyboard.press('p');
 const f=p.frameLocator('#skill-atlas'),click=id=>f.locator('#'+id).click({timeout:5000});
 await f.locator('#site option').first().waitFor({state:'attached',timeout:7000});
 assert.ok(await f.locator('#focus').isVisible());
 await click('mapview');assert.ok(await f.locator('#atlas').isVisible());
 await f.locator('[data-node]').first().click({timeout:5000});
 await click('buy');await click('take');
 assert.equal(await p.evaluate(()=>G.tree.points),32);
 await click('refund');
 await f.locator('#site').selectOption('94');await click('buy');await click('buy');
 console.log(await p.evaluate(()=>[G.tree.points,G.tree.has.size]));
 assert.equal(await p.evaluate(()=>G.tree.points),22);
 await p.keyboard.press('p');assert.equal(await p.evaluate(()=>G.tree.open),false);
 await p.keyboard.press('p');await p.waitForTimeout(400);await p.keyboard.press('Escape');
 assert.equal(await p.evaluate(()=>G.tree.open),false);assert.deepEqual(err,[]);
  await p.keyboard.press('p');
 await f.locator('[data-index="0"][data-delta="1"]').click();
 const state=()=>p.evaluate(()=>[G.tree.order,[...G.tree.has].sort(),G.tree.points]);
 const before=await state();
 assert.equal(before[0][0],'dark');
 await p.keyboard.press('Escape');
 await boot();assert.deepEqual(await state(),before);
 assert.deepEqual(err,[]);
 console.log('passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
