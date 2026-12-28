// The broken brass halo and glass stay still. Only the two surfaces beneath them move.
// Keep #hp as the frost cue used by the serpent, and #socket as the card icon.
const CSS=`
#fight.vitals{--orb:clamp(136px,min(18vh,14vw),248px);--case:calc(var(--orb)*.425);--pad:clamp(12px,1.65vw,44px);--foot:clamp(10px,2vh,34px)}
#fight.vitals #hp{position:absolute;left:var(--pad);bottom:var(--foot);width:var(--orb);height:var(--orb);border-radius:50%;font-size:var(--orb);box-shadow:none}
#hp svg,#hp .reading{position:absolute;inset:0;width:100%;height:100%}
#hp .reading{display:flex;align-items:center;justify-content:center;gap:.17em;color:#fff1d6;font-weight:500;font-size:max(23px,.164em);line-height:1;text-shadow:0 1px 2px #000,0 0 5px #180102,0 0 10px #100303}
#hp .reading small{font-size:.69em;color:#ead2b1}
#hp .reading span{font-size:.64em;color:#dab48f}
#hp .warning{opacity:0;transition:opacity .25s}
#hp.critical .warning{opacity:1}
#hp.critical .reading{color:#ff9a82}
#hp.critical .reading:before{content:'LOW';position:absolute;bottom:62%;font-size:.49em;letter-spacing:.16em;color:#ffa088}
#hp.cold .lip{stroke:#c1e9ff;stroke-width:3}
#fight.vitals #keys{left:calc(var(--pad) + var(--orb)*.08);bottom:calc(var(--foot) + var(--orb) + 6px);font-size:clamp(15px,1.68vh,23px)}
.bare #fight.vitals #hp,#fight.vitals #relic{display:none}
#fight.vitals #socket{display:block;left:calc(var(--pad) + var(--orb)*1.025);bottom:calc(var(--foot) + var(--orb)*.275);width:var(--case);height:var(--case);background:#090707;box-shadow:0 0 0 1px #0b0704,0 3px 10px #000}
#fight.vitals #hp:before{content:"";position:absolute;left:91%;top:45%;width:13%;height:10%;background:linear-gradient(#120f0d,#a8855e 8%,#312723 21%,#0c0b0a 47%,#694f36 55%,#221b16 72%,#0a0807 88%,#73614b)}
#fight.vitals #socket .lit{box-shadow:inset 0 0 0 1px #cb9e5a,inset 0 0 8px #8c50163b}
#fight.vitals #socket .edge:before{height:2px;background:linear-gradient(90deg,#94643e,#ffe09a,#94643e);box-shadow:0 1px 2px #000}
#fight.vitals #socket .rim{filter:brightness(1.32)}
#fight.vitals #socket.waits .rim,#fight.vitals #socket.empty .rim{filter:brightness(.76)}
#fight.vitals #socket em{font-size:max(24px,calc(var(--case)*.39));text-shadow:var(--ink)}
#fight.vitals #socket.waits em{inset:9%;background:radial-gradient(ellipse 60% 36%,#090606d9 22%,transparent)}
#fight.vitals #socket kbd{bottom:auto;top:99%;height:1.23em;font-size:max(15px,calc(var(--case)*.22));line-height:1.15;padding:0 .34em;white-space:nowrap;border-color:#86633e;background:linear-gradient(#33281d,#100e0d 65%);box-shadow:0 1px 2px 1px #080605;color:#ffe6b0}
#fight.vitals #socket kbd:after{content:'Ready';margin-left:.38em;padding-left:.38em;border-left:1px solid #836346;font-size:.93em}
#fight.vitals #socket.waits kbd:after,#fight.vitals #socket.empty kbd{display:none}
#fight.vitals #socket.waits kbd{color:#b4a590;border-color:#514435}
#fight.vitals #socket.no kbd,#fight.vitals #socket.no em{color:#ff947d}
#fight.vitals #socket.empty .lit,#fight.vitals #socket.empty .dim,#fight.vitals #socket.named .lit,#fight.vitals #socket.named .dim{background-image:none!important}
#fight.vitals #socket.empty .lit{box-shadow:inset 0 0 14px #000;background:radial-gradient(ellipse,#231f1b,#0b0a09)}
#fight.vitals #socket.empty em,#fight.vitals #socket.named:not(.waits) em{inset:6%;text-align:center;font-size:max(14px,calc(var(--case)*.225));font-weight:500}
#fight.vitals #socket.empty em{color:#ab9b83}
@media(max-width:1380px){
 body:has(#fight.vitals) #panel{max-width:calc(50vw - 165px);right:10px;bottom:7px;font-size:11px}
}
@media(max-width:1050px){
 #fight.vitals #say{max-width:54vw}
}
@media(max-width:850px),(max-height:540px){
 #fight.vitals{--orb:118px;--case:54px;--pad:8px;--foot:6px}
 #fight.vitals #keys{font-size:14px;line-height:1.2}
 #fight.vitals #say{bottom:134px}
 #fight.vitals #say b{font-size:26px}
 #fight.vitals #say span{font-size:16px}
}
@media(max-width:760px){
 #fight.vitals #hands{left:calc(50% + 94px);bottom:68px;gap:7px}
 #fight.vitals #hands .slot{font-size:16px;width:min(23vw,125px);white-space:normal}
 body:has(#fight.vitals) #panel{max-width:calc(100vw - 215px);line-height:1.1}
 #fight.vitals #say{max-width:88vw}
}
@media(max-width:480px){
 #fight.vitals #hands{bottom:96px}
 #fight.vitals #hands .slot{width:calc(50vw - 120px);font-size:14px}
 #fight.vitals #say{bottom:150px}
}
`;

// Light from the upper left catches the edges of the castings and the facets of each stud.
const mount=`
<g id="orb-leaf" stroke-linejoin="round">
 <path fill="url(#orb-iron)" stroke="#100d0b" stroke-width="2" d="M100 190Q47 191 22 147L27 149Q7 124 7 91L22 116Q41 168 97 171Z"/>
 <path stroke="url(#orb-gilt)" stroke-width="2" fill="none" d="M96 186Q32 178 13 113M78 178Q50 161 34 134"/>
 <path fill="url(#orb-gilt)" stroke="#2e2116" stroke-width=".8" d="M88 183Q48 175 29 138Q38 148 45 148Q42 154 65 169Q47 148 67 155Q56 154 63 163Q72 175 88 183M37 150Q14 130 11 99Q14 115 24 121Q19 120 20 126Q23 135 37 150"/>
 <path fill="none" stroke="#e1c68f" stroke-width=".85" d="M70 175Q51 166 37 148M24 136L16 119"/>
</g>
<g id="orb-clasp">
 <path d="M-13 -85L-8 -90L0 -100L8 -90L13 -85L0 -71Z" fill="url(#orb-iron)" stroke="#100b09" stroke-width="2"/>
 <path d="M-10 -85L0 -96L10 -85L0 -74Z" fill="#150f0c" stroke="url(#orb-gilt)" stroke-width="1.5"/>
 <path d="M0 -92L6 -85L0 -79L-6 -85Z" fill="#70513a"/><path d="M0 -92V-85H-6Z" fill="#f7d79e"/><path d="M0 -85H6L0 -79Z" fill="#301c10"/>
</g>
<linearGradient id="orb-iron" x2=".34" y2="1"><stop stop-color="#897765"/><stop offset=".12" stop-color="#312b29"/><stop offset=".34" stop-color="#171619"/><stop offset=".55" stop-color="#59504a"/><stop offset=".79" stop-color="#211c1a"/><stop offset="1" stop-color="#514237"/></linearGradient>
<linearGradient id="orb-gilt" x2=".86" y2=".6"><stop stop-color="#674324"/><stop offset=".17" stop-color="#efd29c"/><stop offset=".31" stop-color="#9c7042"/><stop offset=".51" stop-color="#503119"/><stop offset=".67" stop-color="#d1a16b"/><stop offset=".81" stop-color="#85603c"/><stop offset="1" stop-color="#c4a171"/></linearGradient>
<filter id="orb-wear"><feTurbulence type="fractalNoise" baseFrequency=".43" numOctaves="3" seed="15"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="4" intercept="-1.65"/><feFuncG type="linear" slope="4" intercept="-1.7"/><feFuncB type="linear" slope="4" intercept="-1.76"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter>
`;
const frame=`
<circle r="82" stroke="#0d0b0a" stroke-width="16"/>
<circle r="82" stroke="url(#orb-iron)" stroke-width="13"/>
<circle r="88" stroke="#afa18a" stroke-width=".9"/>
<circle r="85" stroke="#100d0d" stroke-width="4"/>
<circle r="85" stroke="url(#orb-gilt)" stroke-dasharray="114 3 13 5 62 4 35 5" stroke-width="2"/>
<circle r="80" stroke="#17100d" stroke-width="3"/>
<circle r="78.8" stroke="url(#orb-gilt)" stroke-width="1.8"/>
<circle r="82" stroke="#b89a6a" stroke-dasharray="1 7.05" stroke-width="1.8"/>
<path d="M-94 -9Q-85 -76 -16 -93L-22 -96L-8 -98L-14 -90Q-73 -80 -94 -9 M94 -9Q85 -76 16 -93L11 -90L5 -98L18 -96Q85 -83 94 -9" fill="url(#orb-gilt)" stroke="#110f0b"/>
<use href="#orb-leaf" x="-100" y="-100"/><use href="#orb-leaf" x="-100" y="-100" transform="scale(-1 1)"/>
${[90,180,270].map(a=>`<use href="#orb-clasp" transform="rotate(${a})"/>`).join('')}
`;
const glass=`
<svg viewBox="0 0 200 200" aria-hidden="true">
 <defs>
  <clipPath id="orb-bowl"><circle cx="100" cy="100" r="77"/></clipPath>
  <radialGradient id="orb-empty" cx=".44" cy=".72" r=".64"><stop stop-color="#413331"/><stop offset=".6" stop-color="#191517"/><stop offset="1" stop-color="#050609"/></radialGradient>
  <radialGradient id="orb-wine" cx=".4" cy=".78" r=".73"><stop stop-color="#ff4c34"/><stop offset=".19" stop-color="#dd1016"/><stop offset=".5" stop-color="#980210"/><stop offset=".81" stop-color="#560309"/><stop offset="1" stop-color="#230005"/></radialGradient>
  <radialGradient id="orb-shade"><stop offset=".48" stop-color="#0f0308" stop-opacity="0"/><stop offset=".84" stop-color="#100308" stop-opacity=".36"/><stop offset=".96" stop-color="#0b0406" stop-opacity=".82"/><stop offset="1" stop-color="#000" stop-opacity=".95"/></radialGradient>
  <linearGradient id="orb-sky" x2=".25" y2=".95"><stop stop-color="#d7e0ed" stop-opacity=".35"/><stop offset=".74" stop-color="#f7e6eb" stop-opacity="0"/></linearGradient>
  <linearGradient id="orb-edge"><stop stop-color="#ff572b"/><stop offset=".33" stop-color="#ffd6a2"/><stop offset=".55" stop-color="#ff4a32"/><stop offset="1" stop-color="#c3241c"/></linearGradient>
  <linearGradient id="orb-drain" x2="0" y2="1"><stop stop-color="#e29561"/><stop offset="1" stop-color="#531512"/></linearGradient>
  <clipPath id="orb-cut"><path/></clipPath>
  <filter id="orb-dregs" color-interpolation-filters="sRGB">
   <feTurbulence type="fractalNoise" baseFrequency=".05 .105" numOctaves="4" seed="6"/>
   <feColorMatrix values="0 0 0 0 .19  0 0 0 0 0  0 0 0 0 0  2 0 0 0 -.83"/>
  </filter>
 </defs>
 <circle cx="100" cy="101" r="88" fill="#090706" style="filter:drop-shadow(0 3px 5px #000)"/>
 <g clip-path="url(#orb-bowl)">
  <circle cx="100" cy="100" r="77" fill="url(#orb-empty)"/>
  <path class="trail" fill="url(#orb-drain)" opacity=".75"/>
  <g clip-path="url(#orb-cut)">
   <circle cx="100" cy="100" r="77" fill="url(#orb-wine)"/>
   <rect x="23" y="23" width="154" height="154" filter="url(#orb-dregs)" opacity=".51"/>
   <path d="M30 128Q59 168 110 149T174 92Q157 147 117 162T30 128M24 106Q36 149 101 141Q40 155 24 106" fill="#ff602e" opacity=".2"/>
   <path d="M41 130Q73 189 144 149Q90 198 41 130" fill="#ff9563" opacity=".43"/>
   <path d="M55 155Q90 184 135 157" fill="none" stroke="#ffb17d" stroke-width="2"/>
  </g>
  <path class="surface" fill="none" stroke="#f61d18" stroke-width="5"/>
  <path class="crest" fill="none" stroke="url(#orb-edge)" stroke-width="1.45" transform="translate(0 -1.5)"/>
  <circle cx="100" cy="100" r="77" fill="url(#orb-shade)"/>
  <path d="M31 90A70 70 0 0 1 159 64Q100 50 42 113Z" fill="url(#orb-sky)"/>
  <path d="M37 79Q56 27 107 32Q56 38 37 79M143 151Q169 129 169 92Q175 125 143 151" fill="#f6e4cf" opacity=".54"/>
  <path d="M45 72Q56 49 78 44L70 53Q55 60 45 72M83 43L94 41L85 45Z" fill="#fff0e2" opacity=".76"/>
  <path d="M34 96Q31 111 40 122L41 111M129 159L144 150L134 158" fill="#dddce1" opacity=".35"/>
  <circle class="warning" cx="100" cy="100" r="73" fill="none" stroke="#dc321d" stroke-width="3"/>
  <circle class="lip" cx="100" cy="100" r="75" fill="none" stroke="#ae8d79" stroke-width=".8"/>
 </g>
</svg>
<svg viewBox="0 0 200 200" aria-hidden="true" fill="none">
 <defs>${mount}<g id="orb-frame">${frame}</g></defs>
 <g transform="translate(100 100)"><use href="#orb-frame"/><use href="#orb-frame" filter="url(#orb-wear)" opacity=".39"/></g>
</svg>
<div class="reading"><strong></strong><span>/</span><small></small></div>`;

export class HealthOrb{
 constructor(root){
  root.classList.add('vitals');
  const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
  const e=this.el=root.querySelector('#hp');e.className='';e.innerHTML=glass;
  this.cut=e.querySelector('#orb-cut path');this.trail=e.querySelector('.trail');
  this.crest=e.querySelector('.crest');this.surface=e.querySelector('.surface');
  this.now=e.querySelector('strong');this.max=e.querySelector('small');
  this.time=this.hold=this.kick=0;this.level=this.lag=this.hp=1;
  this.still=matchMedia('(prefers-reduced-motion: reduce)');
 }
 step(dt,hp,max){
  this.time+=dt;
  if(hp!==this.hp||this.total!==max){
   if(hp<this.hp){this.hold=.38;this.kick=Math.min(6,this.kick+32*(this.hp-hp))}
   if(hp===1){this.level=this.lag=1;this.kick=this.hold=0}
   this.hp=hp;this.total=max;
   this.now.textContent=Math.ceil(hp*max-1e-7);this.max.textContent=max;
   this.el.classList.toggle('critical',hp>0&&hp<=.25);
  }
  this.hold-=dt;
  this.level+=(hp-this.level)*(1-Math.exp(-dt*17));
  if(this.hold<=0)this.lag+=(hp-this.lag)*(1-Math.exp(-dt*7));
  this.kick*=Math.exp(-dt*3.6);
  // A small meniscus even at full, a visible last drop until he actually falls.
  const line=v=>v<.001?186:169-135*v,t=this.still.matches?0:this.time;
  const y=line(this.level),a=Math.sin(t*2)*1.65+this.kick*Math.sin(this.hold*17),b=Math.sin(t*3.3)*1.6;
  const wave=`M20 ${(y-4-a).toFixed(1)} Q44 ${(y+4-a).toFixed(1)} 100 ${(y+b).toFixed(1)} T180 ${(y-4+a).toFixed(1)}`;
  if(wave===this.last&&Math.abs(this.lag-hp)<.0001)return;
  this.last=wave;
  this.trail.setAttribute('d',this.lag-this.level>.002?`M20 ${line(this.lag)}H180V180H20Z`:'');
  this.cut.setAttribute('d',wave+'V190H20Z');
  this.surface.setAttribute('d',wave);this.crest.setAttribute('d',wave);
 }
}
