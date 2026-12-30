// No load waits for ever. main.js imports this before everything else, and it ends once the page (and the fight on it) is ready.
// It counts for how long NOTHING of all that is awaited has arrived: no piece of a file, no shader, no step. It counts in ticks, and none in a tab nobody looks at: a computer that is merely busy goes on ticking late and is not taken for one that has stopped. (Busy it often is: with every processor thread taken elsewhere a load needs 30 to 60 s instead of 10, nearly all of it for shaders in a browser that has not kept them.)
//   say     then the card tells that it takes longer
//   file    then every file still on its way is broken off and asked for anew, the second time past the cache; after `tries` it fails, and the card says so
//   shader  then what is still being built aside is built the plain way, which answers at once
//   again   then the page is loaded once more, by itself and only once; if that one stops as well, the card says where
// patient(name,promise,seconds,otherwise): for what the place can do without, or can ask for in another way. window.LOADING() tells what is awaited; it is printed when nothing has come for `file` seconds. Test: tools/vista/gpu/steady.mjs
export const STEADY={say:10,file:20,shader:45,again:90,tries:3,tick:.25};
const P=new Map(),raw=window.fetch.bind(window),KEY='vista-again',box=()=>document.querySelector('#load'),T0=performance.now();let id=0,still=0,over=false,told=false,words=null;
const beat=()=>{still=0;if(words!==null){const p=box()?.querySelector('p');if(p&&p.textContent===words.now)p.textContent=words.was;words=null}};
const hold=(name,at,force,after)=>{const k=++id;P.set(k,{name,at,force,after});return()=>{if(P.delete(k))beat()}};
export const LOADING=window.LOADING=()=>{const by={};for(const e of P.values()){(by[e.at]??=[]).push(e.name)}return Object.entries(by).map(([k,l])=>`${l.length} x ${k} (${l.slice(0,6).join(', ')}${l.length>6?', ..':''})`).join('; ')||'what comes after "'+(performance.getEntriesByType('mark').at(-1)?.name||'the start: the graphics card itself')+'"'};
export function patient(name,p,seconds,otherwise){return new Promise((ok,no)=>{const off=hold(name,'step',()=>{off();try{ok(otherwise())}catch(x){no(x)}},seconds);Promise.resolve(p).then(v=>{off();ok(v)},x=>{off();no(x)})})}
// a file comes whole or not at all
async function whole(input,init){const url=input?.url||String(input);for(let n=1;;n++){const stop=new AbortController();let late=false;const off=hold(new URL(url,location.href).pathname.split('/').slice(-2).join('/'),'file',()=>{late=true;stop.abort()});
 try{const r=await raw(input,{...init,signal:stop.signal,...(n>1?{cache:'reload'}:{})});beat();if(!r.body)return r;const L=[],from=r.body.getReader();for(;;){const {done,value}=await from.read();if(done)break;beat();L.push(value)}
  const q=new Response(new Blob(L),{status:r.status,statusText:r.statusText,headers:r.headers});Object.defineProperty(q,'url',{value:r.url});return q}
 catch(e){if(!late)throw e;if(n>=STEADY.tries)throw Error('it does not come: '+url)}finally{off()}}}
// whoever brings a signal of his own looks after his file himself (js/assets.js: gear)
window.fetch=(input,init)=>over||init?.signal||(init?.method||input?.method||'GET')!=='GET'||!/^http/.test(new URL(input?.url||input,document.baseURI).protocol)?raw(input,init):whole(input,init);
// the card's shaders, three's as well as ours
export function shaders(d){for(const k of ['createRenderPipeline','createComputePipeline']){const f=d[k+'Async'].bind(d);d[k+'Async']=o=>over?f(o):new Promise((ok,no)=>{const off=hold(o.label||'no name','shader',()=>{off();try{ok(d[k](o))}catch(e){no(e)}});f(o).then(p=>{off();ok(p)},e=>{off();no(e)})})}}
const end=()=>{over=true;clearInterval(clock);try{sessionStorage.removeItem(KEY)}catch{}};
const clock=setInterval(()=>{const b=box();if(b?.classList.contains('bad')||window.VISTA?.ready&&(!/fight/.test(location.pathname)||window.FIGHT?.ready))return end();if(document.hidden)return;still+=STEADY.tick;
 if(still>=STEADY.say&&words===null&&b){const p=b.querySelector('p');if(p)p.textContent=(words={was:p.textContent,now:p.textContent+'. This takes longer than usual'}).now}
 if(still>=STEADY.file&&!told){told=true;console.info(`[loading] nothing has come for ${STEADY.file} s, ${((performance.now()-T0)/1000).toFixed(0)} s after the start, at "${words?.was}". Awaited: ${LOADING()}`)}
 let any=false;const at=still;for(const e of [...P.values()])if(e.force&&at>=(e.after??STEADY[e.at])){const f=e.force;e.force=null;any=true;f()}if(any)return;
 if(still>=STEADY.again){let once=false;try{once=sessionStorage.getItem(KEY);sessionStorage.setItem(KEY,'1')}catch{once=true}const what=LOADING();console.info('[loading] stands still, '+(once?'for the second time':'is loaded once more')+'. Awaited: '+what);if(!once){clearInterval(clock);return location.reload()}
  end();if(b){b.classList.remove('gone');b.classList.add('bad');b.querySelector('p').textContent='The loading has stopped and does not go on. Close other programs that use the graphics card, then load the page again. (Awaited: '+what+')'}}
},STEADY.tick*1000);
