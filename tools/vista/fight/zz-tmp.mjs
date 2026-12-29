import {open} from '../gpu/lib.mjs';const g=await open({page:null,size:'640x360',max:60}),{p}=g;try{
let block=true;await p.route('**/pistol.glb',r=>block?r.fulfill({status:503,body:''}):r.continue());
await p.addInitScript(()=>{localStorage.setItem('vista-bag',JSON.stringify({v:1,l:'torch',r:'longsword',relic:null,bag:['pistol'],over:[],claimed:{a:'pistol'}}));window.S=[];addEventListener('unhandledrejection',e=>S.push([performance.now()|0,e.reason?.message]))});
await p.goto(g.url+'gpu-fight.html?enemy=pack&dpr=1&tier=Low');await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:60000});
const step=async(n,f)=>{const r=await p.evaluate(f);await p.waitForTimeout(1500);console.log(n,JSON.stringify(r),JSON.stringify(await p.evaluate(()=>[performance.now()|0,S])))};
await step('start',()=>FIGHT.him.whole===undefined?'none':typeof FIGHT.him.whole);
await step('equip',()=>{FIGHT.safe=99;return ARMS.bag.equip(ARMS.bag.cells().findIndex(c=>c?.id==='pistol'),'r').ok});
await step('stow',()=>ARMS.bag.stow('r').ok);await step('equip again',()=>ARMS.bag.equip(ARMS.bag.cells().findIndex(c=>c?.id==='pistol'),'r').ok);
}finally{await g.end()}
