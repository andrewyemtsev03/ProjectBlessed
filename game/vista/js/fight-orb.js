// The Benediction. Both the cutout and the unfilled glass use pixels from
// design/approved/health-orb-the-benediction.png. All coordinates are at source size.
const art=new URL('../assets/hud/benediction.png',import.meta.url);
const empty=new URL('../assets/hud/benediction-glass.png',import.meta.url);
const woman=new URL('../assets/hud/relic-orb.png',import.meta.url);
const bowl=new URL('../assets/hud/relic-orb-glass.png',import.meta.url);
const CSS=`
/* Source alpha starts at x=17 and ends on row 1170. Tuck the transparent
   margins under the viewport so the stone and the outer feathers meet it. */
body:has(#fight.vitals){--orb:clamp(166px,min(23.5vh,17vw),322px)}
#fight.vitals{--outer:calc(var(--orb)*-17/1254)}
#fight.vitals :is(#hp,#socket){display:block;position:absolute;bottom:calc(var(--orb)*-6/1254);width:var(--orb);height:calc(var(--orb)*1176/1254);font-size:var(--orb);box-shadow:none!important;animation:none}
#fight.vitals #hp{left:var(--outer)}
#fight.vitals #socket{left:auto;right:var(--outer)}
#fight.vitals :is(#hp,#socket) svg{position:absolute;inset:0;display:block;width:100%;height:100%;filter:drop-shadow(0 2px 3px #000c)}
#hp .reading,#socket .reading{position:absolute;bottom:99%;left:59.8%;transform:translateX(-50%);display:flex;align-items:baseline;justify-content:center;gap:.22em;color:#fff2d7;font-weight:500;font-size:max(20px,.11em);line-height:1;white-space:nowrap}
#hp .reading:before,#socket .reading:before{content:'';position:absolute;z-index:-1;inset:-.3em -1.2em -.08em;background:radial-gradient(ellipse,#110c09ce,transparent 72%)}
#hp .reading small{font-size:.78em;color:#efdabc}
#hp .reading span{font-size:.75em;color:#d2ab7b}
#hp.cold .reading{color:#c5eaff;text-shadow:var(--ink),0 0 6px #92cbfe}
#hp.critical .reading strong{color:#ff9279}
#hp.critical .reading:after{content:'LOW';align-self:center;font-size:.57em;letter-spacing:.08em;color:#ffa38c}
#fight.vitals #keys{left:clamp(14px,1.8vw,42px);bottom:calc(var(--orb)*1.07 + 10px);font-size:clamp(15px,1.65vh,23px)}
.bare #fight.vitals #hp,#fight.vitals #relic{display:none}
#fight.vitals #socket i,#socket.empty .reading,#socket:not(.waits) em{display:none}
#fight.vitals #socket:not(.empty,.named) .lit{display:block;z-index:1;inset:44% auto auto 40%;width:41%;height:43.72%;transform:translate(-50%,-50%);background-color:transparent;clip-path:none;filter:url(#relic-cut) drop-shadow(0 2px 2px #110700);animation:none}
#fight.vitals #socket.waits .lit{filter:url(#relic-cut) brightness(.87) drop-shadow(0 2px 2px #110700)}
/* The painted ones (assets/ui/items) come already cut out. */
#fight.vitals #socket[data-cut="1"]:not(.empty,.named) .lit{background-size:contain;background-repeat:no-repeat;filter:brightness(1.12) drop-shadow(0 2px 2px #110700)}
#fight.vitals #socket[data-cut="1"].waits .lit{filter:brightness(.87) drop-shadow(0 2px 2px #110700)}
#socket .reading{left:40.2%;align-items:center;gap:.38em}
#fight.vitals #socket kbd{position:static;transform:none;margin:0;font-size:.72em;line-height:1.1;padding:0 .32em;border-color:#987854;background:linear-gradient(#33281d,#100e0d 65%);box-shadow:0 1px 2px #080605;color:#ffe6b0}
#fight.vitals #socket em{position:static;font-size:1em;text-shadow:var(--ink)}
#socket:not(.waits) .reading:after{content:'Ready';font-size:.91em;color:#ffe6af}
#fight.vitals #socket.no kbd,#fight.vitals #socket.no em{color:#ff947d}
#socket.named:after{content:attr(aria-label);position:absolute;left:40%;top:44%;transform:translate(-50%,-50%);font-size:max(14px,.105em);text-align:center;line-height:1.05;color:#ffedca;width:42%}
body:has(#fight.vitals) #panel{right:calc(var(--orb) + 12px);max-width:calc(50vw - var(--orb) - 176px);bottom:12px}
#fight.vitals #say{max-width:min(680px,100vw - 2*var(--orb) - 18px)}
/* As with the tutorial, give the pickup text priority on its side. */
@media(min-aspect-ratio:1/1){
 #fight.vitals:has(#cards.on.right) #socket,#fight.vitals:has(#cards.on.left) #hp{opacity:.12}
}
@media(max-width:1150px){
 body:has(#fight.vitals) #panel{font-size:11px;line-height:1.12}
 body:has(#fight.vitals) #panel .k b{margin-left:5px}
}
@media(max-width:850px),(max-height:540px){
 body:has(#fight.vitals){--orb:min(136px,32vw)}
 #fight.vitals #keys{font-size:14px;line-height:1.2}
 #fight.vitals #say{bottom:156px;max-width:84vw}
 #fight.vitals #say b{font-size:26px}
 #fight.vitals #say span{font-size:16px}
}
/* While the tutorial is up, keep the caption centred until it reaches
   the five lines of controls (14px inset, 213px of text at this size). */
@media(min-width:360px) and (max-width:850px){
 #fight.vitals #keys:not([style*="opacity: 0"]) ~ #say{
  transform:translateX(max(-50%,250px - 50vw));max-width:calc(100vw - 264px);text-wrap:balance}
}
@media(width < 360px){
 #fight.vitals #keys:not([style*="opacity: 0"]) ~ #say{bottom:calc(var(--orb)*1.11 + 112px)}
}
@media(max-width:930px){
 body:has(#fight.vitals) #panel{left:calc(var(--orb) + 6px);right:calc(var(--orb) + 6px);max-width:none;text-align:center;bottom:6px}
 #fight.vitals #hands{bottom:68px;gap:9px}
 #fight.vitals #hands .slot{width:min(19vw,138px);font-size:17px;white-space:normal}
}
@media(max-width:600px){
 body:has(#fight.vitals) #panel{left:9px;right:9px;top:100px;bottom:auto;font-size:11px}
 #fight.vitals #hands{bottom:16px;gap:4px}
 #fight.vitals #hands .slot{width:calc(50vw - var(--orb) - 13px);font-size:13px}
 #fight.vitals #keys{bottom:calc(var(--orb)*1.11 + 12px)}
}
`;

// The left side follows the feather tips, shoulder and hanging cloth.
// The lower notch leaves the brass point in front of the liquid.
const glass=`
<svg viewBox="0 0 1254 1176" aria-hidden="true">
 <defs>
  <clipPath id="hp-glass">
   <path d="M396 305 C472 160 602 88 749 88 C976 88 1158 280 1158 515
    C1158 752 978 937 761 943 L751 921 741 943
    C599 938 500 860 438 763 Q403 693 396 636 L404 524
    L408 470 412 446 418 456 418 416 416 394 420 396 405 337 409 341 Z"/>
  </clipPath>
  <clipPath id="hp-line"><path/></clipPath>
  <radialGradient id="hp-loss" gradientUnits="userSpaceOnUse" cx="744" cy="560" r="440">
   <stop stop-color="#d89059" stop-opacity=".66"/><stop offset=".75" stop-color="#a44329" stop-opacity=".59"/>
   <stop offset="1" stop-color="#7e1b15" stop-opacity=".28"/>
  </radialGradient>
  <linearGradient id="hp-wine" x2="0" y2="1">
   <stop stop-color="#ea0a18" stop-opacity=".42"/><stop offset="1" stop-color="#b60612" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="hp-sheen" gradientUnits="userSpaceOnUse" x1="383" x2="1160">
   <stop stop-color="#750813"/><stop offset=".18" stop-color="#ff9482"/><stop offset=".38" stop-color="#ffd09f"/>
   <stop offset=".68" stop-color="#e44538"/><stop offset=".88" stop-color="#f48857"/><stop offset="1" stop-color="#610712"/>
  </linearGradient>
 </defs>
 <image href="${art}" width="1254" height="1176"/>
 <g class="drain" clip-path="url(#hp-glass)" visibility="hidden">
  <g clip-path="url(#hp-line)">
   <image href="${empty}" x="380" y="80" width="790" height="870"/>
   <path class="trail" fill="url(#hp-loss)"/>
  </g>
  <path class="wine" fill="url(#hp-wine)"/>
  <path class="surface" fill="none" stroke="#b30913" stroke-width="17" opacity=".82"/>
  <path class="crest" fill="none" stroke="url(#hp-sheen)" stroke-width="5" transform="translate(0 -4)"/>
 </g>
</svg>
<div class="reading"><strong></strong><span>/</span><small></small></div>`;


// The Praying Woman has a transparent opening from y=88 to 943. Her frame
// sits over her own empty glass. Reflect only the liquid, sampling just
// inside the old glass so the knight and his brass point never show through.
const reliquary=`
<svg viewBox="0 0 1254 1176" aria-hidden="true">
 <defs>
  <filter id="relic-cut" color-interpolation-filters="sRGB">
   <!-- Drop the black cloth around the relic, including through open links. -->
   <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  12 -1 -2 0 -1.15"/>
  </filter>
  <filter id="relic-gilt" color-interpolation-filters="sRGB">
   <feColorMatrix values="1.47 .24 0 0 .035  1.13 .66 0 0 .012  .54 .72 .13 0 0  0 0 0 1 0"/>
  </filter>
  <radialGradient id="relic-light" cx=".55" cy=".56" r=".47">
   <stop stop-color="#ffffdc" stop-opacity=".66"/><stop offset=".66" stop-color="#ffe99d" stop-opacity=".4"/>
   <stop offset="1" stop-color="#e5af55" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="relic-rim">
   <stop stop-color="#a26c20"/><stop offset=".28" stop-color="#fffed8"/><stop offset=".61" stop-color="#ffe49d"/>
   <stop offset=".78" stop-color="#ffffea"/><stop offset="1" stop-color="#996023"/>
  </linearGradient>
  <clipPath id="relic-level"><path/></clipPath>
  <clipPath id="relic-bowl"><ellipse cx="750" cy="515.5" rx="416" ry="436"/></clipPath>
 </defs>
 <image href="${bowl}" x="90" y="80" width="790" height="870"/>
 <g transform="translate(1254 0) scale(-1 1)" clip-path="url(#relic-bowl)">
  <g clip-path="url(#relic-level)">
   <image href="${art}" width="1254" height="1176" transform="translate(-76 -15) scale(1.08 1.05)" filter="url(#relic-gilt)"/>
   <rect x="350" y="88" width="810" height="856" fill="url(#relic-light)"/>
  </g>
  <path class="tide" stroke="url(#relic-rim)" stroke-width="11" fill="none"/>
 </g>
 <image href="${woman}" width="1254" height="1176"/>
</svg>`;

class RelicOrb{
 constructor(socket){
  // RelicCards still owns the icon, timer, key and their states.
  socket.insertAdjacentHTML('beforeend',reliquary+'<div class="reading"></div>');
  socket.querySelector('.reading').append(socket.querySelector('kbd'),socket.querySelector('em'));
  this.fill=socket.querySelector('#relic-level path');
  this.tide=socket.querySelector('.tide');
 }
 step(relic,t){
  const part=relic.held?relic.part:0;
  if(part===this.part&&(part===0||part===1))return;
  this.part=part;
  // Measure height from the foot of the glass. No interpolation across
  // casts, swaps or resets. Taper the ripple at both ends of the fill.
  const y=943-855*part,amp=Math.min(1,part*24,(1-part)*24);
  const a=Math.sin(t*2.2)*amp*12,b=Math.sin(t*3.3)*amp*7;
  const wave=`M350 ${(y-a).toFixed(1)} Q506 ${(y+a).toFixed(1)} 750 ${(y+b).toFixed(1)} T1170 ${(y-a).toFixed(1)}`;
  this.fill.setAttribute('d',part===0?'':part===1?'M350 70H1170V960H350Z':wave+'V960H350Z');
  this.tide.setAttribute('d',part>0&&part<1?wave:'');
 }
}

// The browser makes the shaders for an orb that is not full only when it first paints one: one picture of 110 to 180 ms at the first relic, one more at the first wound (tools/vista/relics/FIRST-FREEZE.md).
// So both are painted once part empty (and one band of the prompts) while the loading screen fades: copies over the real ones, at a hundredth of their strength, and gone again before it is.
function warm(root){
 const L=['#hp','#socket'].map(q=>root.querySelector(q)?.querySelector('svg:last-of-type')).filter(Boolean).map(svg=>{const c=svg.cloneNode(true),d='M350 500 Q506 520 750 510 T1170 500';/* its own names, or its url(#..) would find the clips of the real one, which is full */c.innerHTML=c.innerHTML.replace(/(id="|url\(&quot;#|url\(#)/g,'$1warm-');c.style.opacity=.01;c.querySelector('.drain')?.setAttribute('visibility','visible');
  for(const q of ['.surface','.crest','.tide'])c.querySelector(q)?.setAttribute('d',d);c.querySelector('#warm-hp-line path')?.setAttribute('d',d+'V70H350Z');for(const q of ['.trail','.wine','#warm-relic-level path'])c.querySelector(q)?.setAttribute('d',d+'V960H350Z');svg.after(c);return c});
 /* and the dark band behind "E · Open the chest" (shrine-chest.js, roam-chest.js): the first of its kind took 60 to 110 ms, when he came near a chest. Its own colours, all but clear */{const c=document.createElement('div');c.style.cssText='position:fixed;bottom:18%;left:50%;width:300px;height:32px;margin-left:-150px;pointer-events:none;background:linear-gradient(90deg,transparent,#100e0c03 24% 76%,transparent)';root.append(c);L.push(c)}
 /* .9 s in which they are really shown: a HUD that is hidden, or a page in the background, paints nothing */let shown=0;const every=setInterval(()=>{if(document.hidden||document.body.classList.contains('bare')||++shown<9)return;clearInterval(every);L.forEach(c=>c.remove())},100)}

export class HealthOrb{
 constructor(root){
  root.classList.add('vitals');
  const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
  const e=this.el=root.querySelector('#hp');e.className='';e.innerHTML=glass;
  this.drain=e.querySelector('.drain');this.cut=e.querySelector('#hp-line path');this.trail=e.querySelector('.trail');
  this.wine=e.querySelector('.wine');this.crest=e.querySelector('.crest');this.surface=e.querySelector('.surface');
  this.now=e.querySelector('strong');this.max=e.querySelector('small');
  this.time=this.hold=this.kick=0;this.level=this.lag=this.hp=1;
  this.still=matchMedia('(prefers-reduced-motion: reduce)');
 }
 step(dt,hp,max){
  this.time+=dt;
  const relic=globalThis.FIGHT.skills?.relic;
  if(relic){
   if(!this.reliquary){this.reliquary=new RelicOrb(this.el.parentElement.querySelector('#socket'));warm(this.el.parentElement)}
   this.reliquary.step(relic,this.still.matches?0:this.time);
  }
  if(hp!==this.hp||this.total!==max){
   if(hp<this.hp){this.hold=.38;this.kick=Math.min(35,this.kick+180*(this.hp-hp))}
   if(hp===1){this.level=this.lag=1;this.kick=this.hold=0;this.last=null}
   this.hp=hp;this.total=max;
   this.now.textContent=Math.ceil(hp*max-1e-7);this.max.textContent=max;
   this.el.classList.toggle('critical',hp>0&&hp<=.25);
   this.drain.setAttribute('visibility',hp===1?'hidden':'visible');
  }
  // Completely full uses the unmodified painting, including every reflection.
  if(hp===1)return;
  this.hold-=dt;
  this.level+=(hp-this.level)*(1-Math.exp(-dt*16));
  if(this.hold<=0)this.lag+=(hp-this.lag)*(1-Math.exp(-dt*7));
  this.kick*=Math.exp(-dt*3.6);
  const line=v=>v<.001?980:929-841*v,t=this.still.matches?0:this.time;
  const y=line(this.level),a=Math.sin(t*2)*10+this.kick*Math.sin(this.hold*17),b=Math.sin(t*3.3)*8;
  const wave=`M350 ${Math.round(y-15-a)} Q510 ${Math.round(y+21-a)} 750 ${Math.round(y+b)} T1170 ${Math.round(y-15+a)}`;
  if(wave===this.last&&Math.abs(this.lag-hp)<.0001)return;
  this.last=wave;
  this.trail.setAttribute('d',this.lag-this.level>.002?`M350 ${line(this.lag)}H1170V960H350Z`:'');
  this.cut.setAttribute('d',wave+'V70H350Z');
  this.wine.setAttribute('d',wave+'V960H350Z');
  this.surface.setAttribute('d',wave);this.crest.setAttribute('d',wave);
 }
}
