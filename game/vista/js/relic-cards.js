// The cards of the relics, and the icon of the one he carries. Only what stands on the glass: the rules are relics.js, the keys and the things on the ground fight-arms.js (Bearing) and weapons-page.js.
//   const C=new RelicCards(F,A,words)   F: the Fight, A: the armed one (A.skills there), words: the box that says in words what he carries (#relic); it steps back for whoever has a card
//   C.step(raw,near,calm)               once a frame. near: the relic he would take up now (Relics.near) or null, calm: he is not striking. Gives back true while a card stands there; if not, the caller writes the small name with its key
//   C.entry(id) C.usable(id)            what weapons.json says of it, and whether its skill is there
// A NEW RELIC NEEDS NO LINE HERE. In weapons.json its entry has
//   "name", "cooldown" (seconds; left out, the card says nothing about it), "card": {"picture": "assets/relics/cards/<name>", "text": "One or two plain sentences."}
// <name>.webp is the card, <name>-icon.webp the icon: tools/vista/relic-cards/make.mjs makes both from the approved picture. An entry without "card" gets the plain small name only.
// A relic whose skill does not exist yet stands under "coming" instead of "relics": it lies nowhere in the fights and its card says so. Once the skill is there its entry goes to "relics"; as long as the id stands in both they are one, and what "relics" says wins.
import {tierLabel,tierCSS} from './item-cards.js';import {ITEMS} from '../assets/ui/items/index.js';
const HERE=new URL('../',import.meta.url),NEAR=11/* metres: an enemy that is awake so close leaves no room for a card */,CALM=1.4/* seconds until there is again */;
const CSS=tierCSS("#cards")+`:root{--u:clamp(64px,6.9vh,100px)}
#cards{position:absolute;top:13vh;right:max(28px,3vw);display:flex;gap:2.4vh;--c:min(55vh,60vw);opacity:0;transform:translateY(1vh);transition:opacity .13s ease-in,transform .13s ease-in}#cards.left{right:auto;left:max(28px,3vw)}#cards.two{--c:min(47vh,35vw)}#cards.on{opacity:1;transform:none;transition:none}
#cards .rc{width:calc(var(--c)*2/3);position:relative;text-align:center}
/* a slab of iron: it falls the last hand's breadth, faster and faster, and stands. Where it stops the light runs once over it */#cards .slab{position:relative;height:var(--c);background:center/100% 100% no-repeat;box-shadow:0 0 0 1px #000,0 1.2vh 3.4vh #000c;animation:slab .2s cubic-bezier(.5,.05,.9,.7) both,struck .34s .19s ease-out}
@keyframes slab{0%{transform:translateY(-6vh) scale(1.045);opacity:0;box-shadow:0 0 0 1px #000,0 7vh 7vh #0008}45%{opacity:1}100%{transform:none;box-shadow:0 0 0 1px #000,0 1.2vh 3.4vh #000c}}@keyframes struck{0%{filter:brightness(1.32)}100%{filter:none}}
#cards .rc.his .slab:before{content:"";position:absolute;inset:0;background:#0706059c}#cards .rc.his .slab{animation:slab .2s .05s cubic-bezier(.5,.05,.9,.7) both}#cards .rc.his .name{color:#c3b698}
/* on the plate of the frame: cut into the iron */#cards .name{position:absolute;left:10%;right:10%;top:87%;height:9.6%;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-weight:500;font-size:calc(var(--c)*.066);letter-spacing:.01em;color:#dccfae;text-shadow:0 -1px 1px #000,0 1px 2px #000,0 0 6px #000}
#cards .whose{position:absolute;left:0;right:0;bottom:calc(100% + .8vh);font-size:clamp(17px,2.5vh,38px);line-height:1;color:#f0e2bf;animation:words .16s .17s ease-out both}#cards .whose:before{content:"";position:absolute;z-index:-1;inset:-.9vh 16%;background:#060504a8;filter:blur(1.2vh)}#cards .his .whose{color:#c6ba9d}
#cards .words{position:relative;margin:1.5vh -.6vh 0;font-size:clamp(16px,2.4vh,38px);line-height:1.18;color:#e0d4b7;animation:words .16s .17s ease-out both}#cards .words:before{content:"";position:absolute;z-index:-1;inset:-1.4vh -1.2vh -1.2vh;background:#060504b8;filter:blur(1.5vh)}@keyframes words{from{opacity:0}to{opacity:1}}
#cards p{margin:0 0 .7vh;text-wrap:balance}#cards .head{justify-content:center;flex-wrap:wrap;gap:0 .8em;margin-bottom:.7vh}#cards .head .waits{margin:0}#cards .waits{color:#bfb294}#cards .not{color:#d08c70}#cards .his .words{color:#c6ba9d}#cards .key{color:#f0dfb4;font-size:1.08em}#fight #cards kbd,#fight #socket kbd{font:500 .95em Grenze,Georgia,serif;color:#f0dfb4;border:1px solid #7d6c50;border-radius:2px;padding:0 .4em;margin:0 .4em 0 0;background:#14110ccc}
/* Below the fight menu on smaller screens, put the painting beside the
   words and reuse the brass nameplate across the top of the text. */
#cards.compact{left:0;right:0;top:var(--roof);justify-content:center;gap:10px;transform:none;transition:none}
#cards.compact .rc{--pic:clamp(84px,12vh,112px);width:min(390px,100vw - 20px);display:grid;grid-template-columns:var(--pic) 1fr;grid-template-rows:auto 1fr;
 background:linear-gradient(115deg,#271f18,#120f0c 62%,#1e1812);box-shadow:0 0 0 1px #070504,inset 0 0 0 1px #796044,0 4px 12px #0009}
#cards.compact.two .rc{width:min(390px,50vw - 15px)}
#cards.compact .rc:before{content:'';grid-area:1/1/3/2;background:var(--art) center top/100% auto no-repeat;height:calc(var(--pic)*1.28);align-self:center}
#cards.compact .slab{grid-column:2;height:30px;background-size:100% auto;background-position:50% 98.4%;animation:none}
#cards.compact .name{top:0;height:100%;font-size:17px}
#cards.compact .whose{bottom:0;width:var(--pic);padding:4px 0;background:#15110ff2;box-shadow:inset 0 1px #68553e;font-size:14px;animation:none}
#cards.compact .words{grid-column:2;align-self:center;margin:5px 8px 7px;font-size:clamp(14px,1.8vh,16px);line-height:1.12;animation:none}
#cards.compact .words:before,#cards.compact .whose:before{display:none}
#cards.compact p{margin:0}#cards.compact p+p{margin-top:4px}
@media(max-width:599px),(max-height:600px){
 #cards.compact .rc{--pic:80px}
 #cards.compact .words{margin:3px 6px 5px;font-size:14px}
 #cards.compact .words .waits,#cards.compact .key{display:inline-block;vertical-align:middle}
 #cards.compact .key{margin-left:9px;font-size:1em}
}
@media(max-width:599px){
 #cards.compact.two .his,#cards.compact .whose{display:none}
 #cards.compact.two .rc{width:min(390px,100vw - 20px)}
}
/* the one he carries, at the foot of his health bar, which makes room for it */#socket{position:absolute;left:38px;bottom:22px;width:var(--u);height:var(--u);display:none}.socket #socket{display:block}#fight.socket #hp{left:calc(38px + var(--u) + 16px);bottom:calc(18px + var(--u)/2)}#fight.socket #keys{left:calc(38px + var(--u) + 14px);bottom:calc(38px + var(--u)/2)}
#socket.new{animation:slab .2s cubic-bezier(.5,.05,.9,.7) both}#socket i{position:absolute;inset:6%;background:#070508 center/100% 100%}#socket .dim{filter:brightness(.3) saturate(.3)}#socket .lit{clip-path:inset(calc(100% - var(--p,1)*100%) 0 0 0)}#socket .edge{display:none;inset:6%;background:none}#socket.waits .edge{display:block}#socket .edge:before{content:"";position:absolute;left:0;right:0;bottom:calc(var(--p,1)*100%);height:1.5px;background:#8d8578}#socket .rim{inset:0;background-color:transparent;filter:brightness(1.05)}#socket.waits .rim{filter:brightness(.62)}
#socket em{position:absolute;inset:0;display:grid;place-content:center;font-style:normal;font-weight:700;font-size:calc(var(--u)*.4);line-height:1;color:#efe3c4}#fight #socket kbd{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);margin:0;font-size:clamp(14px,1.7vh,24px);line-height:1.12;background:#14110c}#fight #socket.waits kbd{color:#9d927a;border-color:#55493a}
#socket.no em,#fight #socket.no kbd{color:#d9604a}/* ready again: the iron takes the light once, dully, and that is all */#socket.ready .rim{animation:iron .5s ease-out}#socket.ready .lit{animation:woke .5s ease-out}@keyframes iron{0%{filter:brightness(1)}22%{filter:brightness(2) saturate(.6)}100%{filter:brightness(1.05)}}@keyframes woke{0%{filter:none}22%{filter:brightness(1.22)}100%{filter:none}}
.carried{display:none!important}.socket #how{left:calc(38px + var(--u) + 14px)!important;bottom:calc(46px + var(--u)/2)!important}.cardsleft #keys,.cardsleft #how{opacity:0!important;transition:opacity .15s!important}.bare #cards,.bare #socket{display:none!important}`;

export class RelicCards{
 constructor(F,A,words=null){this.F=F;this.A=A;this.words=words;this.pics=new Map();this.hot=0;this.up=null;this.sent=null;this.root=F.hud.r;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  const c=this.box=document.createElement('div');c.id='cards';const k=this.icon=document.createElement('div');k.id='socket';k.innerHTML='<i class="dim"></i><i class="lit"></i><i class="edge"></i><i class="rim"></i><em></em><kbd>Q</kbd>';k.children[3].style.backgroundImage=`url(${new URL('assets/relics/cards/rim.webp',HERE)})`;this.root.insertBefore(c,F.hud.dark.nextSibling);this.root.insertBefore(k,F.hud.say);this.secs=k.children[4];
  /* what he laid down for another lies at his feet now: its card waits until he has gone a step */A.on((k,d)=>{if(k==='relic took')this.sent=d.laid;else if(k==='waits')this.blink()});
  /* what may be needed is fetched before he comes to it */for(const t of this.R.things)this.pic(t.id)}
 get R(){return this.A.skills.relic}
 /* one that this fight does not allow is out of its list: the bag still knows what it is (inventory.js: names) */entry(id){const a=this.A.kit.coming?.[id],b=this.R.kit[id]||this.A.bag?.names.relics[id];return a||b?{...a,...b}:null}
 usable(id){return!!this.R.kit[id]?.events?.length}
 // the two pictures of a relic, null as long as they are on their way, and for whoever has none
 pic(id){const p=this.entry(id)?.card?.picture;if(!p)return null;let q=this.pics.get(p);if(!q){q={card:new URL(p+'.webp',HERE).href,icon:new URL(p+'-icon.webp',HERE).href,there:false};this.pics.set(p,q);Promise.all([q.card,q.icon].map(u=>{const i=new Image();i.src=u;(q.keep??=[]).push(i);return i.decode()})).then(()=>q.there=true,()=>console.warn('relic-cards: no picture '+p))}return q.there?q:null}

 // is there an enemy so near that a card would be in his way: awake, not beaten, and his nearest part so close. He may have several parts, or be several
 near(){const F=this.F,M=F.him,f=F.f,p=F.pos,far=(x,z,r=0)=>Math.hypot(x-p.x,z-p.z)-r;if(this.A.marks.some(m=>m.strikes&&far(m.x,m.z)<4))return true;if(F.over||f.dead||!M.shown()&&['sleep','home','dead','die'].includes(f.state))return false;const T=M.targets();return(T.length?Math.min(...T.map(t=>far(t.x,t.z,t.r))):far(f.x,f.z))<NEAR+(this.hot>0?2:0)}
 // the side of the picture where no enemy stands, asleep or not
 side(){const F=this.F,p=F.pos,v=this.v??=p.clone();let L=0,Q=0;for(const t of F.him.targets().concat(this.A.marks)){if(Math.hypot(t.x-p.x,t.z-p.z)>34)continue;v.set(t.x,t.y+1,t.z).project(F.rig.cam);if(v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05)v.x>0?Q++:L++}return Q>L?'left':'right'}

 html(t,q,whose,key){const r=this.entry(t.id),no=!this.usable(t.id);return`<div class="rc ${whose}" style="--art:url(${q.card})"><div class="slab" style="background-image:var(--art)"><div class="name"><span>${r.name}</span></div></div>${whose?`<div class="whose">${whose==='his'?'You carry':'You would get'}</div>`:''}<div class="words">${tierLabel("relic",t.id,t,null,'<p class="waits"></p>')/* on one line: the card reaches no farther down over the glass of the relic */}<p>${r.card.text}</p>${no?'<p class="not">Not usable yet</p>':''}${key?`<p class="key"><kbd>E</kbd>${whose?'change relic':'take up'}</p>`:''}</div></div>`}
 // what of the picture the cards take, for the small names beside things
 get rooms(){
  if(!this.up)return[];
  const cards=[...this.box.children],parts=this.compact?cards:cards.flatMap(c=>[...c.children]);
  return parts.map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0])
 }
 layout(){
  const W=innerWidth,H=innerHeight,k=W+','+H;
  if(k!==this.size){
   this.size=k;this.compact=!!this.F.hud.orb&&(W<1180||H<640||W<1.55*H);
   this.box.className=(this.shows.length===2?'two ':'')+(this.compact?'compact':this.edge)+' on';
   document.body.classList.toggle('cardsleft',!this.compact&&this.edge==='left');
   /* a name longer than the plate */
   for(const n of this.box.querySelectorAll('.name')){
    n.style.fontSize='';const w=n.firstChild.offsetWidth;
    if(w>n.clientWidth)n.style.fontSize=parseFloat(getComputedStyle(n).fontSize)*n.clientWidth/w*.98+'px'
   }
  }
  if(this.compact){
   // Wielding.top() bounds include the caps of both serpent bars. The debug text
   // also sits at the top on phones, outside the fight root.
   const top=this.A.wield.top();
   if(top===this.crown)return;
   this.crown=top;
   const panel=W<=600?document.getElementById('panel').getBoundingClientRect().bottom:0;
   const y=Math.ceil(Math.max(panel,0,...top.map(r=>r[3])))+8;
   this.box.style.setProperty('--roof',y+'px')
  }
 }
 raise(t,q){const h=this.R.held,b=h&&this.pic(h.id),two=!!b;this.up=t;this.had=h;this.box.innerHTML=(two?this.html(h,b,'his',false):'')+this.html(t,q,two?'new':'',true);this.edge=this.A.bears?.layout?'right':this.side();this.size=null;
  this.shows=[...(two?[h]:[]),t].map((t,i)=>({t,e:this.box.children[i].querySelector('.waits'),n:null}));this.layout()}
 fall(){this.up=null;this.box.classList.remove('on');document.body.classList.remove('cardsleft')}
 step(raw,near,calm=true){const F=this.F,p=F.pos;if(this.near())this.hot=CALM;else this.hot=Math.max(0,this.hot-raw);
  if(this.sent&&(!this.sent.at||Math.hypot(this.sent.at.x-p.x,this.sent.at.z-p.z)>1.5))this.sent=null;const q=near&&this.pic(near.id),h=this.R.held,own=!h||!this.entry(h.id)?.card||this.pic(h.id),want=q&&own&&calm&&!this.hot&&near!==this.sent?near:null;
  if(this.up&&(want!==this.up||this.had!==this.R.held))this.fall();if(want&&!this.up)this.raise(want,q);else if(this.up)this.layout();
  if(this.up)for(const s of this.shows){const n=Math.ceil(s.t.left);if(n===s.n)continue;s.n=n;const c=this.entry(s.t.id).cooldown;s.e.textContent=n>0?`Ready in ${n} s`:c?`Ready again after ${c} s`:'';s.e.style.display=s.e.textContent?'':'none'}
  this.mark();return!!this.up}

 /* ---- the icon ---- */
 mark(){const R=this.R,h=R.held,q=h&&(this.pic(h.id)||!this.entry(h.id)?.card&&ITEMS.includes(h.id)&&h.id/* it has no large card, but a painted picture */||null),K=this.icon,orb=this.F.hud.orb,id=q||orb&&h?h.id:null;
  if(id!==this.id||q!==this.picture){
   this.id=id;this.picture=q;this.n=this.k=undefined;K.dataset.relic=id||'';K.dataset.cut=ITEMS.includes(id)?'1':''/* fight-orb.js: painted without a ground, or on black cloth */;
   if(!orb)for(const e of[this.root,document.body])e.classList.toggle('socket',!!id);
   this.words?.classList.toggle('carried',!!id);
   K.className=orb&&!id?'empty':orb&&!q?'named':'';
   if(orb){this.secs.textContent=id?'':'No relic';K.setAttribute('aria-label',R.relic?.name||'No relic')}
   if(q){for(const i of[0,1])K.children[i].style.backgroundImage=`url(${ITEMS.includes(h.id)?new URL('assets/ui/items/'+h.id+'.webp',HERE):q.icon})`;void K.offsetWidth;K.classList.add('new')}
  }
  if(!id)return;const left=R.left,n=left>0?Math.ceil(left):0,k=left>0?R.part.toFixed(3):'1';if(k!==this.k)K.style.setProperty('--p',this.k=k);
  if(n!==this.n){if(!n&&this.n){K.classList.remove('waits','new');K.classList.add('ready')}else if(n&&!this.n){K.classList.remove('ready','new');K.classList.add('waits')}this.n=n;this.secs.textContent=orb?(n?n+'s':q?'':R.relic.name):n||''}}
 blink(){const K=this.icon;K.classList.add('no');clearTimeout(this.w);this.w=setTimeout(()=>K.classList.remove('no'),320)}
}
