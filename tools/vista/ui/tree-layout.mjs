// Lays out the skill tree and writes it down as data: node tools/vista/ui/tree-layout.mjs --write     (without --write it only counts and checks what is there)
//   out   game/vista/js/skill-tree-layout.js: one line for each node, one for each road. From then on that file is the tree and may be changed by hand; a new --write would undo that, so it refuses if the file was touched, unless --again
// The same seed gives the same tree. y goes up as in the picture of the owner: one start at the foot, everything above it in a V that keeps opening.
//   1 two winding main roads up each branch   2 the keystones, far from each other   3 notables and crossings, scattered with room round each   4 roads between neighbours, few of them from branch to branch   5 small nodes along the roads   6 little constellations where there is still room
import fs from 'node:fs';import crypto from 'node:crypto';import {fileURLToPath as P} from 'node:url';
const OUT=P(new URL('../../../game/vista/js/skill-tree-layout.js',import.meta.url)),SEED=7741,R=5300,WANT=1120,D=Math.PI/180;
let seed=SEED;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},span=(a,b)=>a+(b-a)*rnd(),hyp=Math.hypot;
const scale=r=>1+.8*Math.min(1,r/R),SIZE={start:64,key:116,notable:47,cross:16.5,small:13.5},size=n=>SIZE[n.k]*(n.k==='start'?1:scale(n.r));
// the angle from straight up, and where the branches and the V end: never quite a straight line
const wave=(r,p)=>Math.sin(r/610+p)*2.1+Math.sin(r/233+p*2.7)*.9,half=(r,s)=>(51.5+wave(r,s*1.9+3)+3*r/R)*D,line=(r,s)=>s*(17.5+wave(r,s*2.3))*D,polar=(x,y)=>({r:hyp(x,y),a:Math.atan2(x,y)});
const far=a=>R-330+Math.sin(a*7.3+1)*190+Math.sin(a*17+2)*120,room=(x,y,m)=>{const {r,a}=polar(x,y);return y>0&&r<far(a)-m*.3&&(half(r,Math.sign(a))-Math.abs(a))*r>m},branch=(x,y)=>{const {r,a}=polar(x,y);return a<line(r,-1)?0:a>line(r,1)?2:1};
const N=[],E=[],node=(x,y,k,o={})=>{const n={x,y,k,r:hyp(x,y),b:branch(x,y),...o};n.i=N.length;N.push(n);return n},d=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const free=(x,y,m,L=N)=>L.every(n=>hyp(n.x-x,n.y-y)>m+size(n));
const start=node(0,0,'start',{b:1});
// 1 main roads. Each branch goes up in one and parts in two
const roads=[];for(const [b,mid] of [[0,-35],[1,0],[2,35]]){const p=span(0,6);let trunk=start,r=0,i=0;const at=(r,off)=>{const a=(mid+off+Math.sin(r/520+p)*4.6*Math.min(1,r/500)+Math.sin(r/190+p*2)*1.4)*D;return[Math.sin(a)*r,Math.cos(a)*r]};
 while(r<560){r+=i?150:165;const [x,y]=at(r,0),n=node(x,y,i%3===1?'notable':'cross',{b,main:true});roads.push([trunk,n]);trunk=n;i++}
 for(const s of [-1,1]){let q=trunk,rr=r,j=0;while(true){rr+=158*scale(rr)*span(.92,1.1);const [x,y]=at(rr,s*Math.min(1,.35+(rr-r)/520)*10.2);if(!room(x,y,40)||rr>far(0)-120)break;const n=node(x,y,++j%5===3?'notable':'cross',{b,main:true});roads.push([q,n]);q=n}}}
// 2 keystones: one each to be seen at the start, the others spread as far as they can be
const keys=[];for(const [x,y] of [[-535,745],[0,900],[535,745]]){const n=node(x,y,'key');keys.push(n)}
for(let i=0;i<24;i++){const b=i%3;let best=null;for(let t=0;t<900;t++){const r=R*Math.sqrt(span(.06,.95)),a=span(-55,55)*D,x=Math.sin(a)*r,y=Math.cos(a)*r;if(branch(x,y)!==b||!room(x,y,190*scale(r)))continue;const m=SIZE.key*scale(r);if(!free(x,y,m+26*scale(r)))continue;const near=Math.min(...keys.map(k=>d(k,{x,y})/scale((k.r+r)/2)));if(!best||near>best.near)best={near,x,y}}if(best)keys.push(node(best.x,best.y,'key'))}
// the main roads keep off the keystones that were set first
for(const n of N)if(n.main)for(const k of keys){const m=size(k)+size(n)+34*scale(n.r),q=d(n,k);if(q<m){n.x=k.x+(n.x-k.x)/q*m;n.y=k.y+(n.y-k.y)/q*m;n.r=hyp(n.x,n.y)}}
// 3 notables, then crossings
const strew=(k,gap,air,tries)=>{for(let t=0;t<tries;t++){const r=R*Math.sqrt(span(.001,1)),a=span(-56,56)*D,x=Math.sin(a)*r,y=Math.cos(a)*r,s=scale(r);if(!room(x,y,(SIZE[k]+20)*s)||!free(x,y,(SIZE[k]+air)*s)||!N.every(n=>n.k!==k||hyp(n.x-x,n.y-y)>gap*s))continue;node(x,y,k)}};
strew('notable',238,56,12000);strew('cross',150,62,30000);
// 4 roads. bend: how far the middle of a road is off the straight line, in parts of its length
const ctl=(a,b,q)=>{const x=b.x-a.x,y=b.y-a.y;return[(a.x+b.x)/2-y*q*2,(a.y+b.y)/2+x*q*2]},on=(a,b,q,t)=>{const [cx,cy]=ctl(a,b,q),u=1-t;return[u*u*a.x+2*u*t*cx+t*t*b.x,u*u*a.y+2*u*t*cy+t*t*b.y]},trace=(a,b,q,n=14)=>Array.from({length:n+1},(_,i)=>on(a,b,q,i/n));
const cuts=(p,q)=>{const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let i=1;i<p.length;i++)for(let j=1;j<q.length;j++){const [a,b,c,e]=[p[i-1],p[i],q[j-1],q[j]];if(side(a,b,c)*side(a,b,e)<0&&side(c,e,a)*side(c,e,b)<0)return true}return false};
const lay=(a,b,o={})=>{const len=d(a,b),bend=o.straight?[0,.05,-.05]:[span(.09,.2),-span(.09,.2),span(.03,.09),-span(.03,.09),0,.28,-.28];if(rnd()<.5&&!o.straight)[bend[0],bend[1]]=[bend[1],bend[0]];let best=null;
 for(const q of bend){const p=trace(a,b,q);let air=1e9;for(const n of N)if(n!==a&&n!==b&&d(n,a)<len+300&&!n.gone)for(const [x,y] of p)air=Math.min(air,hyp(n.x-x,n.y-y)-size(n));if(air<13*scale(a.r))continue;const mx=Math.max(a.x,b.x)+90,ix=Math.min(a.x,b.x)-90,my=Math.max(a.y,b.y)+90,iy=Math.min(a.y,b.y)-90;if(E.some(e=>{if(e.lx>mx||e.hx<ix||e.ly>my||e.hy<iy)return false;const share=e.a===a||e.b===a||e.a===b||e.b===b;return share?false:cuts(p,e.p)}))continue;best={q,p};break}
 if(!best)return null;const X=best.p.map(v=>v[0]),Y=best.p.map(v=>v[1]),e={a,b,q:best.q,p:best.p,lx:Math.min(...X),hx:Math.max(...X),ly:Math.min(...Y),hy:Math.max(...Y),...o};E.push(e);return e};
let lost=0;for(const [a,b] of roads)if(!lay(a,b,{main:true})){lost++}
const has=(a,b)=>E.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a),hubs=[...N],pairs=[];
for(let i=0;i<hubs.length;i++)for(let j=i+1;j<hubs.length;j++){const a=hubs[i],b=hubs[j],l=d(a,b),s=scale(a.r);if(l-size(a)-size(b)>300*s)continue;const wide=hubs.some(c=>c!==a&&c!==b&&Math.max(d(a,c)-(size(c)+size(a))*.6,d(b,c)-(size(c)+size(b))*.6)<l-(size(a)+size(b))*.6);pairs.push({a,b,l,wide})}
pairs.sort((p,q)=>p.l-q.l);const bridges=[],deg=n=>E.reduce((s,e)=>s+(e.a===n||e.b===n),0);
for(const p of pairs){if(p.wide||p.a===start||p.b===start||has(p.a,p.b))continue;const {a,b}=p;if(a.k==='key'&&deg(a)>3||b.k==='key'&&deg(b)>3)continue;if(a.b!==b.b){if(a.r<420||a.k==='key'||b.k==='key'||bridges.some(q=>d(q,a)<400*scale(a.r)))continue;if(lay(a,b,{bridge:true}))bridges.push(a);continue}if(rnd()<.05)continue;lay(a,b)}
const part=()=>{const seen=new Set([start]),q=[start],to=new Map(N.map(n=>[n,[]]));for(const e of E){to.get(e.a).push(e.b);to.get(e.b).push(e.a)}while(q.length)for(const n of to.get(q.pop()))if(!seen.has(n)){seen.add(n);q.push(n)}return seen};
for(let t=0;t<80;t++){const seen=part();if(seen.size===N.length)break;let done=false;for(const p of pairs)if(seen.has(p.a)!==seen.has(p.b)&&p.a.b===p.b.b&&lay(p.a,p.b)){done=true;break}if(!done)break}
{const seen=part();for(const n of [...N])if(!seen.has(n)){n.gone=true;console.log('  left out, nothing leads there:',n.k,n.x|0,n.y|0)}for(let i=E.length;i--;)if(E[i].a.gone||E[i].b.gone)E.splice(i,1);for(let i=N.length;i--;)if(N[i].gone)N.splice(i,1)}
// 5 small ones along the roads
const roadsNow=E.splice(0);for(const e of roadsNow){const {a,b,q}=e,s=scale((a.r+b.r)/2),p=trace(a,b,q,60);let len=0;const at=[0];for(let i=1;i<p.length;i++)at.push(len+=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const lo=size(a),hi=len-size(b),n=Math.max(0,Math.min(5,Math.round((hi-lo)/(74*s))-1)),t=[0];for(let i=1;i<=n;i++){const w=lo+(hi-lo)*(i+span(-.12,.12))/(n+1),j=at.findIndex(v=>v>=w);t.push(j/60)}t.push(1);
 let was=a;for(let i=1;i<t.length;i++){const last=i===t.length-1,[x,y]=on(a,b,q,t[i]),nx=last?b:node(x,y,'small',{b:rnd()<t[i]?b.b:a.b,main:e.main}),[mx,my]=on(a,b,q,(t[i-1]+t[i])/2),l=d(was,nx),bend=((mx-(was.x+nx.x)/2)*-(nx.y-was.y)+(my-(was.y+nx.y)/2)*(nx.x-was.x))/l/l;if(!last&&was.b!==nx.b&&!e.bridge)nx.b=was.b;E.push({a:was,b:nx,q:bend,p:trace(was,nx,bend,8),main:e.main,bridge:e.bridge});was=nx}}
for(const e of E)if(!e.lx){const X=e.p.map(v=>v[0]),Y=e.p.map(v=>v[1]);Object.assign(e,{lx:Math.min(...X),hx:Math.max(...X),ly:Math.min(...Y),hy:Math.max(...Y)})}
// 6 constellations: a ring, a crooked chain or a small star, hung on whatever is nearest
const air=(x,y,stop)=>{let m=1e9;for(const n of N){m=Math.min(m,hyp(n.x-x,n.y-y)-size(n));if(m<stop)return m}for(const e of E)if(e.lx<x+400&&e.hx>x-400&&e.ly<y+400&&e.hy>y-400)for(const [u,v] of e.p){m=Math.min(m,hyp(u-x,v-y));if(m<stop)return m}return m};
let stars=0;for(let need=1.25;need>.5&&N.length<WANT;need-=.09)for(let t=0;t<5000&&N.length<WANT;t++){const r=R*Math.sqrt(span(.012,1)),a=span(-56,56)*D,x=Math.sin(a)*r,y=Math.cos(a)*r,s=scale(r),gap=need*88*s;if(!room(x,y,72*s))continue;const m=air(x,y,gap);if(m<gap)continue;const w=Math.min(m*.62,86*s),turn=span(0,6.3),form=rnd(),b=branch(x,y),L=[],made=(u,v)=>{const n=node(x+u,y+v,'small',{b,star:stars});L.push(n);return n},join=(p,q,k=0)=>{const e={a:p,b:q,q:k,p:trace(p,q,k,8)};const X=e.p.map(v=>v[0]),Y=e.p.map(v=>v[1]);Object.assign(e,{lx:Math.min(...X),hx:Math.max(...X),ly:Math.min(...Y),hy:Math.max(...Y)});E.push(e)};
 const most=Math.floor(Math.PI*2*w/(40*s));if(most<4)continue;const from=N.length,was=E.length;
 if(form<.62){const c=Math.min(most,4+(rnd()*4|0));for(let i=0;i<c;i++){const q=turn+i/c*6.283+span(-.16,.16),k=w*span(.8,1.05);made(Math.cos(q)*k,Math.sin(q)*k*.92)}for(let i=0;i<c;i++)if(i||rnd()<.72||c<5)join(L[i],L[(i+1)%c],form<.2?-.09:span(-.05,.05));if(c>5&&w>58*s&&rnd()<.6)join(L[1],L[4],span(-.06,.06))}
 else if(form<.85){const c=4+(rnd()*2|0);for(let i=0;i<c;i++){const k=(i/(c-1)-.5)*2*w,o=(i%2?1:-1)*w*span(.3,.52);made(Math.cos(turn)*k-Math.sin(turn)*o,Math.sin(turn)*k+Math.cos(turn)*o)}for(let i=1;i<c;i++)join(L[i-1],L[i],span(-.08,.08))}
 else{const c=Math.min(most,3+(rnd()*2|0)),m0=made(0,0);for(let i=0;i<c;i++){const q=turn+i/c*6.283+span(-.2,.2);join(m0,made(Math.cos(q)*w*.95,Math.sin(q)*w*.95),span(-.1,.1))}}
 /* its way in, from the nearest of the same branch */const ways=[];for(const n of L)for(let i=0;i<from;i++){const o=N[i];if(o.b!==b||o.k==='start'||o.k==='key')continue;const l=d(n,o);if(l<330*s)ways.push({n,o,l})}ways.sort((p,q)=>p.l-q.l);let ok=false;for(const w of ways.slice(0,24))if(lay(w.o,w.n)){ok=true;break}
 if(!ok){N.length=from;E.length=was;continue}if(rnd()<.34)for(const w of ways.slice(3,24))if(!has(w.o,w.n)&&deg(w.n)<3&&lay(w.o,w.n))break;stars++}
/* ---- what each gives: neighbours give the same, so that a cluster is one thing ---- */
const notables=N.filter(n=>n.k==='notable');for(const n of notables)n.g=Math.floor(rnd()*4);for(const n of N)if(n.k==='small'||n.k==='cross'){const near=notables.reduce((p,q)=>d(q,n)<d(p,n)?q:p);n.g=n.k==='cross'&&rnd()<.5?4+(rnd()*2|0):near.g}
{const by=[[],[],[]];for(const n of N)if(n.k==='key')by[n.b].push(n);for(const L of by)L.sort((a,b)=>a.r-b.r).forEach((n,i)=>n.g=i);const ic=[[],[],[]];for(const n of notables.sort((a,b)=>a.r-b.r)){const L=ic[n.b];if(!L.length)L.push(...Array.from({length:16},(_,i)=>i).sort(()=>rnd()-.5));n.p=L.pop()}}
N.sort((a,b)=>a.r-b.r);N.forEach((n,i)=>n.i=i);
/* a little room between the few that touch */for(let t=0;t<30;t++)for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],q=d(a,b),m=size(a)+size(b)+9;if(q>=m)continue;const n=size(a)<=size(b)&&a.k!=='start'?a:b,o=n===a?b:a,l=q||1;n.x=o.x+(n.x-o.x)/l*(m+1);n.y=o.y+(n.y-o.y)/l*(m+1)}
for(const e of E)e.p=trace(e.a,e.b,e.q,8);
/* ---- checks ---- */
const kinds=N.reduce((o,n)=>(o[n.k]=(o[n.k]||0)+1,o),{});let near=0;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)if(d(N[i],N[j])<size(N[i])+size(N[j])+4)near++;const seen=part();
console.log(N.length,'nodes',kinds,E.length,'roads,',E.filter(e=>e.a.b!==e.b.b).length,'from branch to branch,',stars,'constellations,',lost,'main roads broken,',near,'too close,',N.length-seen.size,'cut off, by branch',[0,1,2].map(b=>N.filter(n=>n.b===b).length).join(' '));
if(near||seen.size!==N.length)process.exitCode=1;
if(process.argv.includes('--write')){const K={start:0,small:1,cross:2,notable:3,key:4},f=v=>Math.round(v),body=`export const NODES=[\n${N.map(n=>`[${K[n.k]},${n.b},${f(n.x)},${f(n.y)},${n.g??0},${n.p??0}]`).join(',\n')}\n];\nexport const ROADS=[\n${E.map(e=>`[${e.a.i},${e.b.i},${+(e.q).toFixed(3)}${e.main?',1':''}]`).join(',\n')}\n];\n`,mark=t=>crypto.createHash('sha1').update(t.replaceAll('\r','')).digest('hex').slice(0,12);
 if(fs.existsSync(OUT)&&!process.argv.includes('--again')){const t=fs.readFileSync(OUT,'utf8'),m=t.match(/made: (\w+)/)?.[1];if(m!==mark(t.slice(t.indexOf('export const NODES'))))throw Error('the layout was changed by hand since; --again writes over it')}
 fs.writeFileSync(OUT,`// Where everything in the skill tree stands. Laid out once by tools/vista/ui/tree-layout.mjs and since then simply data: change it by hand as you like (what is taken is saved by the number of the line in NODES, so add at the end and take none away). made: ${mark(body)}
//   NODES  [kind, branch, x, y, gift, picture]   kind: 0 start, 1 small, 2 crossing, 3 notable, 4 keystone. branch: 0 Bless, 1 Chaos, 2 Fate. x to the right, y up from the start, in pixels of a 1080 high window at rest. gift: which line of GIFTS (keystones: of KEYS) in skill-tree.js. picture: which emblem a notable has
//   ROADS  [from, to, bend, main]                bend: how far the middle of the road is off the straight line, in parts of its length, to the left of the way there
// How large a node is grows with its distance from the start: skill-tree.js, size()
export const REACH=${R};
${body}`);console.log('written')}
if(process.argv.includes('--svg')){const c=['#caa24a','#b03350','#3fa39c'];fs.writeFileSync(process.argv[process.argv.indexOf('--svg')+1],`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4700 -5350 9400 5500" width="1880" height="1100"><rect x="-4700" y="-5350" width="9400" height="5500" fill="#111"/>${E.map(e=>`<polyline points="${e.p.map(([x,y])=>x.toFixed(0)+','+(-y).toFixed(0)).join(' ')}" fill="none" stroke="${e.bridge?'#fff':'#8a7a5a'}" stroke-width="${e.main?14:6}"/>`).join('')}${N.map(n=>`<circle cx="${n.x.toFixed(0)}" cy="${(-n.y).toFixed(0)}" r="${size(n).toFixed(0)}" fill="${n.k==='start'?'#fff':c[n.b]}" stroke="#000" stroke-width="4"/>`).join('')}</svg>`)}
