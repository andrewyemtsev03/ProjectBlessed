// WebGPU fights. Bearing owns the drops, G, and the cards. The shared hover
// test can read the page bounds of [data-relic-uid] without blocking the canvas.
const CSS=`
#fight.loot .tag.relic,.bare #relic-drops{display:none}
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
#fight #relic-drops kbd{display:none;font:inherit;line-height:1.08;margin:.06em 0 0 -.32em;padding:0 .26em;color:#1a130d;text-shadow:0 1px #ffe4ad;
 background:linear-gradient(#ffe0a6,#c49a60);border:1px solid #eed2a0;box-shadow:0 1px 2px #000,inset 0 0 0 1px #55381966}
#relic-drops .near{z-index:1;color:#ffedc3}
#relic-drops .near:before{background:linear-gradient(105deg,#e4b966,#ffdf95,#bb8754,#f3d299)}
#fight #relic-drops .near kbd{display:block}`;

// Collapse the many bone, cloth and weapon discs into a few horizontal
// strips. Keep the space beside his boots even when his blade is huge.
function silhouette(discs,boxes){
 const bands=new Map(),step=16;
 for(const [x,y,r] of discs){
  for(let top=Math.floor((y-r)/step)*step;top<y+r;top+=step){
   const b=bands.get(top);
   if(b){b[0]=Math.min(b[0],x-r);b[2]=Math.max(b[2],x+r)}
   else bands.set(top,[x-r,top,x+r,top+step])
  }
 }
 boxes.push(...bands.values())
}

// Slide along the edge facing the pin before trying the other side. A little
// slack keeps two adjacent plates apart even after rounding to whole pixels.
function place(d,boxes,W,H,loose){
 const {x,y,w,h}=d,gap=Math.max(16,Math.ceil(h*.48)),mid=Math.round(x-w/2);
 // The mouse is on this one: it stays where it is (item-hover.js: held).
 if(d.held){
  const [a,b,c,e]=d.held,left=Math.round((a+c-w)/2),top=Math.round((b+e-h)/2);
  return put(left,top,Math.max(left,Math.min(x,left+w))-x,top>=y?top-y:top+h<=y?top+h-y:0)
 }
 // Where a drop is at his toes, clear the boots. In a pile a second
 // row can sit just past the first, with a fine stem back to the pin.
 const rows=new Set([y+gap,y-gap-h,y-Math.round(h/2),8,H-h-8]);
 // Nothing free at all (she fills the window, say): then a name may cross
 // her, him or a thing, but still no card, no HUD and no other name.
 const taken=loose?boxes.filter(box=>!box.soft):boxes;
 for(const [,b,,e] of taken){
  rows.add(Math.ceil(e+5));rows.add(Math.floor(b-5-h))
 }
 const cost=top=>Math.abs(top+h/2-y)+(d.side&&d.side!==Math.sign(top-y)?h*.7:0);
 function put(left,top,dx,dy){
  // The connector may touch its own pin, never a weapon label or the hero.
  d.stem.hidden=d.pin.hidden||boxes.some(box=>box!==d.anchor&&
   Math.max(x,x+dx)>box[0]&&Math.min(x,x+dx)<box[2]&&Math.max(y,y+dy)>box[1]&&Math.min(y,y+dy)<box[3]);
  boxes.push([left,top,left+w,top+h]);
  d.stem.style.transform=`rotate(${Math.atan2(-dx,dy)}rad)`;
  d.stem.style.height=Math.hypot(dx,dy)+'px';
  d.plate.style.transform=`translate(${left-x}px,${top-y}px)`;return true
 }
 let spare=null;
 for(const top of [...rows].sort((a,b)=>cost(a)-cost(b))){
  if(top<8||top+h>H-8)continue;
  const dy=top>=y?top-y:top+h<=y?top+h-y:0;
  if(spare&&Math.abs(dy)>Math.max(h*2,spare.score))continue;
  const spans=taken.filter(([,b,,e])=>top+h+4>b&&top<e+4);
  const choices=[mid,6,W-w-6];
  for(const [a,,c] of spans)choices.push(Math.floor(a-w-5),Math.ceil(c+5));
  const left=choices.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid)).find(x=>
   x>=6&&x+w<=W-6&&spans.every(([a,,c])=>x+w+5<=a||x>=c+5));
  if(left===undefined)continue;
  if(Math.abs(left-mid)<=w*.42&&Math.abs(dy)>=gap&&Math.abs(dy)<=h*2){
   d.side=Math.sign(dy);return put(left,top,0,dy)
  }
  // At a viewport edge, beside a card or in a pile, keep the closest
  // free spot anywhere on screen. Only the pin must stay on the drop.
  const dx=Math.max(left,Math.min(x,left+w))-x,score=Math.hypot(dx,dy);
  if(!spare||score<spare.score)spare={left,top,dx,dy,score}
 }
 if(spare)return put(spare.left,spare.top,spare.dx,spare.dy)
 if(!loose)return place(d,boxes,W,H,true);
 // A very small window may be completely reserved by the HUD.
 return put(Math.max(0,Math.min(W-w,mid)),Math.max(0,Math.min(H-h,y+gap)),0,gap)
}

const installed=new WeakSet();
export function groundLabels(B){
 if(installed.has(B))return;installed.add(B);
 const {F,A,R,cards}=B,root=document.createElement('div'),style=document.createElement('style'),labels=new Map();
 style.textContent=CSS;document.head.append(style);root.id='relic-drops';F.hud.r.classList.add('loot');F.hud.r.prepend(root);
 const v=F.pos.clone(),project=({x,y,z},up=0)=>{
  v.set(x,y+up,z).project(F.rig.cam);
  return v.z>=0&&v.z<1?[(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]:null
 };
 function label(t){
  const el=document.createElement('div');el.className='drop';
  el.innerHTML='<i class="stem"></i><i class="pin"></i><div class="plate"><kbd>G</kbd></div>';
  const plate=el.lastChild;plate.append(R.kit[t.id].name);root.append(el);
  const d={el,plate,stem:el.firstChild,pin:el.children[1]};labels.set(t.uid,d);return d
 }
 let keys,hud;
 const resize=()=>{keys=null;for(const d of labels.values())d.w=0};
 addEventListener('resize',resize);document.fonts.ready.then(resize);
 const controls=[A.wield.box,document.getElementById('panel')];
 const observer=new ResizeObserver(()=>{keys=null});
 for(const el of controls)observer.observe(el);
 F.world.early.push(()=>{
  const W=innerWidth,H=innerHeight,active=[],bare=document.body.classList.contains('bare');
  const pickup=!F.fallen&&B.can&&!A.pick&&R.near(F.pos);
  for(const [uid,d] of labels)if(!R.things.some(t=>t.uid===uid)){d.el.remove();labels.delete(uid)}
  for(const t of R.things){
   const d=labels.get(t.uid)||label(t),point=!bare&&t.at&&project(t.at);
   if(!point||point[0]<0||point[0]>=W||point[1]<0||point[1]>=H){
    if(!d.el.hidden){d.el.hidden=true;delete d.plate.dataset.relicUid}
    d.side=0;continue
   }
   if(d.el.hidden)d.el.hidden=false;
   if(!d.plate.hasAttribute('data-relic-uid'))d.plate.dataset.relicUid=String(t.uid);
   d.x=Math.round(point[0]);d.y=Math.round(point[1]);d.el.style.transform=`translate(${d.x}px,${d.y}px)`;
   const near=pickup===t;
   if(near!==d.near){d.plate.classList.toggle('near',near);d.near=near;d.w=0}
   d.held=A.hover?.held.get(t);active.push(d)
  }
  if(!active.length)return;
  const boxes=[[0,0,W,72]];
  if(!keys){
   const k=F.hud.keys.getBoundingClientRect(),hp=F.hud.r.querySelector('#hp'),socket=cards.icon.getBoundingClientRect();
   // The two readings sit at the same height, even when the empty socket hides its own.
   const top=hp.querySelector('.reading').getBoundingClientRect().top-4;
   keys=[0,k.top-4,k.right+4,k.bottom+4];
   hud=[[0,top,hp.getBoundingClientRect().right+4,H],[socket.left-4,top,W,H]];
   for(const el of controls){
    const r=el.getBoundingClientRect();hud.push([r.left,r.top,r.right,r.bottom])
   }
  }
  boxes.push(...hud);if(F.hud.keys.style.opacity!=='0')boxes.push(keys);
  // The camera and cards have moved since Wielding placed its tags.
  // Refresh only its silhouette. room() would erase the weapon labels.
  const wield=A.wield;
  wield.body();
  // The words the fight says come with it, as they are measured (3.5).
  // Replace the broad hands estimate (2) and previous card position (4) with measured bounds.
  for(const [box,weight] of wield.full||[])if(weight!==2&&weight!==4&&weight!==6){box.soft=weight===2.5;boxes.push(box)}
  boxes.push(...cards.rooms);
  const soft=boxes.length;
  for(const t of A.marks){
   const a=project(t),b=project(t,t.h||2);if(!a||!b)continue;
   const r=Math.max(22,(a[1]-b[1])*(t.r||.6)/(t.h||2));
   boxes.push([a[0]-r,b[1]-6,a[0]+r,a[1]+7]);
  }
  active.sort((a,b)=>!!b.held-!!a.held||b.near-a.near);
  for(const d of active){
   // Test the small pin against the discs themselves so it can still
   // sit in a gap between his cloak and a raised weapon.
   d.pin.hidden=d.x<13||d.x>W-13||boxes.some(([a,b,c,e])=>d.x+12>a&&d.x-12<c&&d.y+12>b&&d.y-12<e)||
    wield.him.some(([x,y,r])=>(d.x-x)**2+(d.y-y)**2<(r+15)**2);
   if(!d.pin.hidden)boxes.push(d.anchor=[d.x-11,d.y-11,d.x+11,d.y+11]);
   if(!d.w){d.w=d.plate.offsetWidth;d.h=d.plate.offsetHeight}
  }
  silhouette(wield.him,boxes);
  for(let i=soft;i<boxes.length;i++)boxes[i].soft=true;
  // Later rows and their stems pass behind the first plate, especially G.
  for(const [i,d] of active.entries()){
   d.el.style.zIndex=active.length-i;
   place(d,boxes,W,H)
  }
 })
}
