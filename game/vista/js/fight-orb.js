// The Benediction. Both the cutout and the unfilled glass use pixels from
// design/approved/health-orb-the-benediction.png. All coordinates are at source size.
const art=new URL('../assets/hud/benediction.png',import.meta.url);
const empty=new URL('../assets/hud/benediction-glass.png',import.meta.url);
const arch=new URL('../assets/hud/benediction-arch.png',import.meta.url);
const CSS=`
#fight.vitals{--orb:clamp(166px,min(23.5vh,17vw),322px);--case:calc(var(--orb)*.306);--pad:clamp(10px,1.28vw,36px);--foot:clamp(9px,1.8vh,35px)}
#fight.vitals #hp{position:absolute;left:var(--pad);bottom:var(--foot);width:var(--orb);height:calc(var(--orb)*1176/1254);font-size:var(--orb);box-shadow:none!important}
#hp svg{position:absolute;inset:0;display:block;width:100%;height:100%;filter:drop-shadow(0 2px 3px #000c)}
#hp .reading{position:absolute;bottom:99%;left:59.8%;transform:translateX(-50%);display:flex;align-items:baseline;justify-content:center;gap:.22em;color:#fff2d7;font-weight:500;font-size:max(20px,.11em);line-height:1;white-space:nowrap}
#hp .reading:before{content:'';position:absolute;z-index:-1;inset:-.3em -1.2em -.08em;background:radial-gradient(ellipse,#110c09ce,transparent 72%)}
#hp .reading small{font-size:.78em;color:#efdabc}
#hp .reading span{font-size:.75em;color:#d2ab7b}
#hp.cold .reading{color:#c5eaff;text-shadow:var(--ink),0 0 6px #92cbfe}
#hp.critical .reading strong{color:#ff9279}
#hp.critical .reading:after{content:'LOW';align-self:center;font-size:.57em;letter-spacing:.08em;color:#ffa38c}
#fight.vitals #keys{left:calc(var(--pad) + var(--orb)*.06);bottom:calc(var(--foot) + var(--orb)*1.07 + 10px);font-size:clamp(15px,1.65vh,23px)}
.bare #fight.vitals #hp,#fight.vitals #relic{display:none}
#fight.vitals #socket{display:block;left:calc(var(--pad) + var(--orb)*1.055);bottom:calc(var(--foot) + var(--case)*.53);width:var(--case);height:var(--case);background:#090707;box-shadow:0 3px 9px #000}
#fight.vitals #socket:before{content:'';position:absolute;left:-19.7%;width:139.4%;height:169%;top:-39.4%;background:center/100% 100% no-repeat url(${arch});filter:drop-shadow(0 2px 2px #000);z-index:1}
#fight.vitals #socket .lit{box-shadow:inset 0 0 0 1px #cb9e5a,inset 0 0 8px #8c50163b}
#fight.vitals #socket .edge:before{height:2px;background:linear-gradient(90deg,#94643e,#ffe09a,#94643e);box-shadow:0 1px 2px #000}
#fight.vitals #socket .rim{filter:brightness(1.24)}
#fight.vitals #socket.waits .rim,#fight.vitals #socket.empty .rim{filter:brightness(.76)}
#fight.vitals #socket em{font-size:max(23px,calc(var(--case)*.39));text-shadow:var(--ink)}
#fight.vitals #socket.waits em{inset:9%;background:radial-gradient(ellipse 60% 36%,#090606d9 22%,transparent)}
#fight.vitals #socket kbd{z-index:2;bottom:auto;top:112%;height:1.23em;font-size:max(15px,calc(var(--case)*.24));line-height:1.15;padding:0 .34em;white-space:nowrap;border-color:#987854;background:linear-gradient(#33281d,#100e0d 65%);box-shadow:0 1px 2px 1px #080605;color:#ffe6b0}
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
 #fight.vitals #say{max-width:50vw}
}
@media(max-width:850px),(max-height:540px){
 #fight.vitals{--orb:136px;--case:48px;--pad:8px;--foot:9px}
 #fight.vitals #keys{font-size:14px;line-height:1.2}
 #fight.vitals #say{bottom:157px}
 #fight.vitals #say b{font-size:26px}
 #fight.vitals #say span{font-size:16px}
}
@media(max-width:760px){
 #fight.vitals #hands{left:calc(50% + 102px);bottom:68px;gap:7px}
 #fight.vitals #hands .slot{font-size:16px;width:min(23vw,125px);white-space:normal}
 body:has(#fight.vitals) #panel{max-width:calc(100vw - 225px);line-height:1.1}
 #fight.vitals #say{max-width:88vw}
}
@media(max-width:480px){
 #fight.vitals #hands{bottom:96px}
 #fight.vitals #hands .slot{width:calc(50vw - 128px);font-size:14px}
 #fight.vitals #say{bottom:170px}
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
