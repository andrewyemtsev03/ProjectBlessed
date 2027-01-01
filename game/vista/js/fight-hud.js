import {HealthOrb} from './fight-orb.js';
const CSS=`@font-face{font-family:Grenze;font-weight:500;src:url(${new URL('../fonts/grenze-500.woff2',import.meta.url)}) format("woff2")}@font-face{font-family:Grenze;font-weight:700;src:url(${new URL('../fonts/grenze-700.woff2',import.meta.url)}) format("woff2")}
#fight{position:fixed;inset:0;pointer-events:none;font-family:Grenze,Georgia,serif;color:#d8ccb0;--s:clamp(.8,100vh/1080px,1.5);text-shadow:var(--ink)}
/* words over any ground, noon sand as well as night: a hard dark rim, and round it a breath of soot that ends before one sees a shape. Behind each block lies a stain of the same soot without an edge. On dark ground nobody sees any of it. The page's own words (gpu-fight.html: #panel, #foes) take the same */#keys:before,#hands:before,#relic:before,#say:before,#panel:before{content:"";position:absolute;z-index:-1;inset:-4px -14px;background:var(--soot);filter:blur(20px)}#hands:before{inset:0 56px -8px}:root{--soot:#0605048a;--ink:0 0 1px #000,0 1px 1px #000,0 0 2px #000,0 0 3px #000,0 0 5px #000d,0 0 9px #000b,0 0 18px #0008}
#fight .bar{position:absolute;height:7px;background:linear-gradient(#0b0a09e6,#151210e6);box-shadow:0 0 0 1px #000,0 0 0 2px #4a4136,0 0 18px #000a;transition:opacity .8s}#fight #foe{transition-duration:.35s}
#fight .bar i{position:absolute;inset:0;transform-origin:left;transform:scaleX(1)}#fight .lag{background:#c9b48a}#fight .now{background:linear-gradient(#9c2a20,#5d120d 60%,#3b0907)}
#fight .bar:before,#fight .bar:after{content:"";position:absolute;top:50%;width:9px;height:9px;background:#2a241d;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #6b5d49;transform:translate(-50%,-50%) rotate(45deg);z-index:1}#fight .bar:before{left:-2px}#fight .bar:after{left:calc(100% + 2px)}
#hp{left:46px;bottom:52px;width:min(330px,40vw)}#foe{left:50%;top:52px;width:min(620px,64vw);margin-left:calc(min(620px,64vw)/-2);height:6px!important;opacity:0}#foe .now{background:linear-gradient(#b07a34,#6d4416 60%,#3d2409)}#foe .half{position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:#000;box-shadow:1px 0 #7d6c50}
#foe b{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-weight:500;font-size:23px;letter-spacing:.05em;color:#ddcfae}
#say{position:absolute;left:50%;top:79%;transform:translateX(-50%);width:max-content;max-width:min(680px,86vw);text-align:center;opacity:0;transition:opacity .7s}#say b{display:block;font-weight:500;font-size:38px;line-height:1.1;letter-spacing:.02em;color:#e6d8b6}#say span{font-size:20px;color:#d3c7aa}
#dark{position:absolute;inset:0;background:#030303;opacity:0}#keys{position:absolute;left:46px;bottom:72px;font-size:17px;color:#bdb196;line-height:1.4;transition:opacity 1.5s}#keys b{font-weight:500;color:#d8ccb0}
.bare #fight .bar,.bare #keys,.bare #say{display:none}`;
export class Hud{
 constructor(name,marks=[.5]){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const r=this.r=document.createElement('div');r.id='fight';r.innerHTML=`<div id="dark"></div><div id="foe" class="bar"><b>${name}</b><i class="lag"></i><i class="now"></i>${marks.map(k=>`<u class="half" style="left:${k*100}%"></u>`).join('')}</div><div id="hp" class="bar"><i class="lag"></i><i class="now"></i></div><div id="keys"><b>WASD</b> move, <b>Shift</b> sprint, <b>Space</b> roll<br><b>Mouse</b> aims, <b>left</b> and <b>right click</b> attack<br><b>Hold</b> or <b>combine clicks</b> for other moves<br><b>E</b> take up${globalThis.VISTA_PLACE?', open a chest<br><b>Q</b> use your relic, <b>middle click</b> inventory':' or swap, hold to lay down<br><b>Q</b> use your relic'}</div><div id="say"><b></b><span></span></div>`;document.body.append(r);const q=x=>r.querySelector(x);this.b={hp:[q('#hp .now'),q('#hp .lag'),1,1,0],foe:[q('#foe .now'),q('#foe .lag'),1,1,0]};this.foe=q('#foe');this.say=q('#say');this.dark=q('#dark');this.keys=q('#keys');this.left=0;this.shown='';
  if(globalThis.VISTA_PLACE)this.orb=new HealthOrb(r)}
 bar(k,v,dt){const b=this.b[k];if(v<b[2])b[4]=.45;b[2]=v;b[4]-=dt;if(v>b[3])b[3]=v;else if(b[4]<=0)b[3]+=(v-b[3])*(1-Math.exp(-dt*7));b[0].style.transform=`scaleX(${v.toFixed(4)})`;b[1].style.transform=`scaleX(${b[3].toFixed(4)})`}
 // k 0..1: every blow now counts for more: his bar burns
 burn(k){k=k<.02?0:Math.round(k*20)/20;if(k===this.hot)return;this.hot=k;this.b.foe[0].style.filter=k?`brightness(${1+1.15*k})`:'';this.foe.style.boxShadow=k?`0 0 0 1px #000,0 0 0 2px rgba(255,190,96,${.35+.65*k}),0 0 ${10+26*k}px ${4*k}px rgba(255,140,40,${.75*k})`:''}
 caption(n,d,sec=5){this.say.children[0].textContent=n;this.say.children[1].textContent=d||'';this.say.style.opacity=1;this.left=sec;this.shown=n}
 // where his bar lies in the picture, [left, top, right, bottom], pixels: with the name
 get lies(){const r=this.foe.getBoundingClientRect();return[r.left,r.top-34,r.right,r.bottom+4]}
 // under: his face is behind his own bar. Then the bar gives way until he has moved on
 step(dt,{hp,foe,on,dim,under}){
  if(this.orb)this.orb.step(dt,hp,globalThis.FIGHT.rule.LIVES);
  else this.bar('hp',hp,dt);
  this.bar('foe',foe,dt);this.foe.style.opacity=on?under?.16:1:0;this.dark.style.opacity=dim.toFixed(3);if(this.left>0&&(this.left-=dt)<=0){this.say.style.opacity=0;this.shown=''}if(on)this.keys.style.opacity=0}
}
