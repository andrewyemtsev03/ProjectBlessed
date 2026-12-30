// Both fight pages. Bearing owns the drops and the cards, interact.js the key E. The shared hover
// test can read the page bounds of [data-relic-uid] without blocking the canvas.
import {nearest,goes} from './interact.js';
const CSS=`
.bare #relic-drops{display:none}
#relic-drops{position:absolute;inset:0;overflow:hidden;isolation:isolate;pointer-events:none;font:500 clamp(18px,2vh,29px)/1.1 Grenze,Georgia,serif}
#relic-drops .drop{position:absolute;left:0;top:0}
#relic-drops .stem{position:absolute;width:1px;transform-origin:top left;background:#d8b375;box-shadow:0 0 2px 1px #080605b3}
/* A gilt lozenge pinned to the floor. The two fine shoulders stay level. */
#relic-drops .pin{position:absolute;left:-.81em;top:-1px;width:1.62em;height:2px;background:linear-gradient(90deg,transparent,#c19a5e,transparent);filter:drop-shadow(0 1px 1px #000)}
#relic-drops .pin:before{content:"";position:absolute;left:50%;top:50%;width:.42em;height:.42em;transform:translate(-50%,-50%) rotate(45deg);
 background:linear-gradient(135deg,#ffe3a0,#b78746);border:2px solid #19140f;box-shadow:0 0 0 1px #c49b60,0 0 0 2px #090806}
#relic-drops .plate{position:absolute;box-sizing:border-box;display:flex;align-items:center;gap:.4em;width:max-content;height:1.67em;padding:0 .88em .06em;
 white-space:nowrap;letter-spacing:.018em;color:#f0ddb4;text-shadow:0 1px 2px #000,0 -1px #000;filter:drop-shadow(0 2px 2px #000b);
 --cut:polygon(5px 0,calc(100% - 5px) 0,100% 5px,100% calc(100% - 5px),calc(100% - 5px) 100%,5px 100%,0 calc(100% - 5px),0 5px)}
#relic-drops .plate:before,#relic-drops .plate:after{content:"";position:absolute;inset:0;z-index:-1;clip-path:var(--cut);
 background:linear-gradient(110deg,#665039,#c8a571 8%,#55493d 27%,#88745a 55%,#40382f 84%,#be9862 96%,#584634)}
#relic-drops .plate:after{inset:1px;background:
 radial-gradient(circle at .37em 50%,#b89862 1px,#050404 1.6px,transparent 2px),
 radial-gradient(circle at calc(100% - .37em) 50%,#b89862 1px,#050404 1.6px,transparent 2px),
 linear-gradient(165deg,#93745226,transparent 22%,#08070766 60%,transparent),
 repeating-linear-gradient(114deg,#a5896509 0 1px,transparent 1px 4px, #0807051a 4px 6px,transparent 6px 11px),
 linear-gradient(#46413b,#201e1c 10%,#131211 46%,#0e0d0d 88%,#29241f 94%,#070606)}
#fight #relic-drops .plate kbd{position:absolute;right:100%;display:none;font:inherit;line-height:1.08;margin:.06em 0 0 -.32em;padding:0 .26em;color:#1a130d;text-shadow:0 1px #ffe4ad;
 background:linear-gradient(#ffe0a6,#c49a60);border:1px solid #eed2a0;box-shadow:0 1px 2px #000,inset 0 0 0 1px #55381966}
#relic-drops .near{color:#ffedc3}
#relic-drops .near:before{background:linear-gradient(105deg,#e4b966,#ffdf95,#bb8754,#f3d299)}
#fight #relic-drops .near kbd{display:block}
#relic-drops .plate{transition:opacity .14s}
#fight #relic-drops .behind{opacity:.24}
/* Over himself the name of what E takes goes faint like any other, but not the letter. */
#fight #relic-drops :is(.near,.reach).behind{opacity:1}
#fight #relic-drops .near.behind{color:#ffedc33d;text-shadow:none;filter:none}
#fight #relic-drops .near.behind:before,#fight #relic-drops .near.behind:after,#fight #relic-drops .reach.behind :is(b,em){opacity:.24}
#fight #relic-drops .reach.behind,#fight #relic-drops .reach.behind span{background:#12100e3d;border-color:#85704e3d;box-shadow:none}
#fight #relic-drops .tag span{position:absolute;right:100%;bottom:-1px;margin:0;padding:4px 2px 4px 6px;background:#151210f5;border:1px solid #85704e}
#fight #relic-drops [hidden]{display:none}
#fight #relic-drops .stem{bottom:0}
/* The last 16px below the plates are always free, even at the nearest edge. */
#fight.loot #hands.tucked{bottom:0;height:16px;align-items:center;background:linear-gradient(90deg,transparent,#100d09ed 24% 76%,transparent)}
#fight.loot #hands.tucked .slot{font-size:16px;line-height:12px;padding-bottom:4px}
#fight.loot #hands.tucked .mouse{width:11px;height:13px;margin-bottom:1px}
#fight.loot #hands.tucked u{height:6px}`;

// Only a new drop chooses a row. Work upwards from its pin, leaving
// the other drops in their original rows even if one is later picked up.
function pin(d,placed){
 const {plate,x,y}=d,{width:w,height:h}=plate.getBoundingClientRect();
 d.dx=-Math.round(w/2);d.dy=-16-Math.ceil(h);
 const left=x+d.dx,right=left+w;
 for(const r of placed.sort((a,b)=>b[1]-a[1])){
  const top=y+d.dy;
  if(right+6>r[0]&&left<r[2]+6&&top+h+5>r[1]&&top<r[3]+5)d.dy=r[1]-5-Math.ceil(h)-y
 }
 d.stem.style.height=(-d.dy-h)+'px';
 d.w=w;d.h=h
}

export function groundLabels(B){
 if(B.layout)return;
 const {F,A,R}=B,W=A.wield,H=A.hands,labels=new Map();
 const root=document.createElement('div'),marks=document.createElement('div'),style=document.createElement('style');
 style.textContent=CSS;document.head.append(style);root.id='relic-drops';
 marks.style.cssText='position:absolute;inset:0';root.append(marks);
 F.hud.r.classList.add('loot');F.hud.r.prepend(root);
 function create(t,relic){
  const mark=document.createElement('div'),plate=document.createElement('div');
  mark.className='drop';mark.innerHTML='<i class="stem"></i><i class="pin"></i>';
  // Pins and stems paint behind every name. The whole layer precedes the HUD.
  marks.prepend(mark);root.append(plate);
  if(relic){
   plate.className='plate';plate.innerHTML='<kbd>E</kbd>';plate.append(R.kit[t.id].name)
  }else{
   plate.className='tag';plate.innerHTML='<b></b>';plate.firstChild.textContent=H.kit.weapons[t.id].name;
   W.tags.set(t.uid,plate)
  }
  const d={t,relic,plate,mark,stem:mark.firstChild,at:t.at};
  labels.set(t,d);return d
 }
 function remove(d){
  d.mark.remove();d.plate.remove();labels.delete(d.t);
  if(!d.relic)W.tags.delete(d.t.uid)
 }
 function prompt(d,best){
  const {t,plate}=d;
  if(d.relic){
   plate.classList.toggle('near',best===t);
   if(best!==t)d.extra=0;else if(!d.extra||!d.w)d.extra=plate.firstChild.offsetWidth;
   return
  }
  const html=best===t?'<kbd>E</kbd><em>'+goes(A,t).says+'</em>':'';
  if(plate.keys===html){if(html&&!d.w)d.extra=plate.lastChild.offsetWidth;return}
  plate.keys=html;plate.classList.toggle('reach',!!html);plate.querySelector('span')?.remove();
  if(html){const span=document.createElement('span');span.innerHTML=html;plate.append(span)}
  d.extra=html?plate.lastChild.offsetWidth:0
 }
 function draw(d,placed){
  // When the font scales with the viewport, keep the bottom attached to its stem.
  if(!d.w){const rect=d.plate.getBoundingClientRect();d.dy+=Math.ceil(d.h)-Math.ceil(rect.height);d.w=rect.width;d.h=rect.height}
  const {x,y,plate,mark}=d,left=x+d.dx,top=y+d.dy,right=left+d.w,bottom=top+d.h;
  mark.style.transform='translate('+x+'px,'+y+'px)';
  plate.style.transform='translate('+left+'px,'+top+'px)';
  placed.push(plate.rect=[left,top,right,bottom]);
  // Body/cloth discs only. Swinging the weapon cannot displace a name.
  let behind=false;
  for(let i=0;i<W.bodyCount;i++){
   const [a,b,r]=W.him[i];
   if(Math.max(left-d.extra-a,0,a-right)**2+Math.max(top-b,0,b-bottom)**2<r*r){behind=true;break}
  }
  plate.classList.toggle('behind',behind);mark.style.opacity=behind?.24:1
 }
 // Test against the normal row, never its displaced bounds. Leave a little
 // extra room on return so camera shake at the edge can't toggle it every frame.
 let home,sheet,tucked=false;
 function controls(off){
  const box=W.box,side=document.body.classList.contains('sheet');
  // On small screens the bottom edge belongs to the page's own key panel.
  if(off||innerWidth<=930){
   if(tucked){box.classList.remove('tucked');tucked=false;W.look_=0}
   if(marks.style.clipPath){marks.style.clipPath='';home=null}
   return
  }
  const changed=!home||sheet!==side;
  if(changed){
   box.classList.remove('tucked');tucked=false;sheet=side;
   home=box.getBoundingClientRect();W.look_=0
  }
  const gap=tucked?12:4;
  let hit=false;
  for(const d of labels.values())if(d.plate.on){
   const [l,t,r,b]=d.plate.rect;
   if(l-d.extra<home.right+gap&&r>home.left-gap&&t<home.bottom+gap&&b>home.top-gap){hit=true;break}
  }
  if(!changed&&hit===tucked)return;
  if(hit!==tucked){box.classList.toggle('tucked',tucked=hit);W.look_=0}
  // Cut a notch only in the decoration. The plates, anchors and hit areas
  // stay in the same coordinates even when a diamond runs under the HUD.
  const row=tucked?box.getBoundingClientRect():home;
  const l=row.left-6+'px',r=row.right+6+'px',y=row.top-6+'px';
  marks.style.clipPath=`polygon(0 0,100% 0,100% 100%,${r} 100%,${r} ${y},${l} ${y},${l} 100%,0 100%)`
 }
 const measure=()=>{home=null;for(const d of labels.values())d.w=0};
 addEventListener('resize',measure);document.fonts.ready.then(measure);
 B.layout=()=>{
  const off=F.fallen||F.rig.mode!=='game'||document.body.classList.contains('bare');
  const best=!off&&nearest()?.thing;
  const placed=[],fresh=[];
  // The ground lists are authoritative, including bag transfers between frames.
  for(const [t,d] of labels)if(!t.at||t.at!==d.at||!(d.relic?R:H).things.includes(t))remove(d);
  for(const group of [H,R])for(const t of group.things){
   if(!t.at)continue;
   const p=!off&&W.at(t.at.x,t.at.y,t.at.z);
   const on=!!p&&p[0]>=0&&p[0]<innerWidth&&p[1]>=0&&p[1]<innerHeight;
   const d=labels.get(t)||(on&&create(t,group===R));if(!d)continue;
   const {mark,plate}=d;
   if(plate.on!==on){
    mark.hidden=plate.hidden=!on;plate.on=on;
    if(!d.relic)plate.classList.toggle('on',on);
    else if(on)plate.dataset.relicUid=String(t.uid);else delete plate.dataset.relicUid
   }
   if(!on)continue;
   d.x=Math.round(p[0]);d.y=Math.round(p[1]);prompt(d,best);
   if(d.dx===undefined)fresh.push(d);else draw(d,placed)
  }
  // The lowest pin takes the bottom row. Uids break ties in each family.
  fresh.sort((a,b)=>b.y-a.y||a.relic-b.relic||a.t.uid-b.t.uid);
  for(const d of fresh){pin(d,placed);draw(d,placed)}
  controls(off)
 }
}
