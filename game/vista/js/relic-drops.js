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

// The camera moves a name with its pin. Slide along an obstacle if needed,
// keeping the previous side of a pile. No timer, aim direction or hover state.
function place(d,boxes,reserved,W,H){
 const {plate,x,y,w,h}=d,mid=x-w/2,below=y+d.gap;
 const prev=plate.anchor,travel=prev?Math.hypot(x-prev.x,y-prev.y):Infinity;
 const was=travel<Math.max(40,H*.08)?prev:null;
 let tx=mid,ty=below;
 if(was){
  // Bring a displaced name back only as far as the item moved on screen.
  const dx=was.left+was.w/2-was.x,dy=was.top-was.y-d.gap;
  const distance=Math.hypot(dx,dy),slack=Math.max(w*.32,h*1.6);
  const k=distance<=slack?1:1-Math.min(distance-slack,travel*.5,2)/distance;
  tx+=dx*k;ty+=dy*k
 }
 // Keep space for the rest of this stack when a pickup prompt grows.
 // In motion a ground pin may pass behind a plate instead of forcing a jump.
 const hard=boxes.filter(b=>!b.soft);
 const stack=hard.concat(reserved);
 const tight=d.pin?hard.filter(b=>!b.margin):hard;
 const attempts=[boxes.concat(reserved),stack,stack,tight.concat(reserved),tight];
 let best;
 for(const [pass,taken] of attempts.entries()){
  // Use the spare pixels between plates before changing rows.
  const pad=pass<2?4:1,gap=pad+1;
  const rows=new Set([ty,8,H-h-8]);
  if(was)rows.add(was.top+y-was.y);
  for(const [,b,,e] of taken)rows.add(e+gap).add(b-h-gap);
  for(const top of rows){
   if(top<8||top+h>H-8||best&&Math.abs(top-ty)>best.cost)continue;
   const spans=taken.filter(([,b,,e])=>top+h+pad>b&&top<e+pad);
   const xs=[tx,6,W-w-6];
   if(was)xs.push(was.left+x-was.x);
   for(const [l,,r] of spans)xs.push(l-w-gap,r+gap);
   for(const left of xs){
    const cost=Math.hypot(left-tx,top-ty);
    if(best&&cost>=best.cost||left<6||left+w>W-6)continue;
    if(spans.every(([a,,c])=>left+w+pad<=a||left>=c+pad))best={left,top,cost}
   }
   if(best?.cost===0)break
  }
  if(best&&(!was||was.w!==w||best.cost<=(pass===0?0:pass===1?3:6)))break
 }
 const {left,top}=best||{left:Math.max(0,Math.min(W-w,mid)),top:Math.max(0,Math.min(H-h,below))};
 plate.anchor={left,top,w,h,x,y};
 const rect=plate.rect=[left,top,left+w,top+h];
 if(d.pin){
  const dx=Math.max(left,Math.min(x,left+w))-x,dy=Math.max(top,Math.min(y,top+h))-y;
  d.stem.hidden=d.pin.hidden||boxes.some(box=>box!==d.anchor&&
   Math.max(x,x+dx)>box[0]&&Math.min(x,x+dx)<box[2]&&Math.max(y,y+dy)>box[1]&&Math.min(y,y+dy)<box[3]);
  d.stem.style.transform='rotate('+Math.atan2(-dx,dy)+'rad)';
  d.stem.style.height=Math.hypot(dx,dy)+'px';
  plate.style.transform='translate('+(left-x)+'px,'+(top-y)+'px)'
 }else plate.style.transform='translate('+left+'px,'+top+'px)';
 boxes.push(rect)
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
  const d={uid:t.uid,el,plate,stem:el.firstChild,pin:el.children[1]};labels.set(t.uid,d);return d
 }
 let keys,hud,last;
 const resize=()=>{last=keys=null;for(const d of labels.values()){d.w=0;d.plate.anchor=null}for(const g of A.wield.tags.values())g.w=g.h=g.anchor=undefined};
 addEventListener('resize',resize);document.fonts.ready.then(resize);
 const controls=[A.wield.box,document.getElementById('panel')];
 const observer=new ResizeObserver(()=>{keys=null});
 for(const el of controls)observer.observe(el);
 B.layout=weapons=>{
  const W=innerWidth,H=innerHeight,active=[],bare=document.body.classList.contains('bare');
  const pickup=!F.fallen&&B.can&&!A.pick&&R.near(F.pos);
  for(const [uid,d] of labels)if(!R.things.some(t=>t.uid===uid)){d.el.remove();labels.delete(uid)}
  for(const t of R.things){
   const d=labels.get(t.uid)||label(t),point=!bare&&t.at&&project(t.at);
   if(!point||point[0]<0||point[0]>=W||point[1]<0||point[1]>=H){
    if(!d.el.hidden){d.el.hidden=true;delete d.plate.dataset.relicUid}
    d.plate.anchor=null;continue
   }
   if(d.el.hidden)d.el.hidden=false;
   if(!d.plate.hasAttribute('data-relic-uid'))d.plate.dataset.relicUid=String(t.uid);
   [d.x,d.y]=point;d.el.style.transform=`translate(${d.x}px,${d.y}px)`;
   const near=pickup===t;
   if(near!==d.near){d.plate.classList.toggle('near',near);d.near=near;d.w=0}
   active.push(d)
  }
  if(bare||!active.length&&!weapons.length){last=null;return}
  const boxes=[[0,0,W,Math.max(72,H*.08)]];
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
  boxes.push(...hud,keys);
  // Keep the approach card's slot when a hover card temporarily replaces it.
  // Reserve its footprint from the pickup and viewport, never animated bounds.
  if(pickup&&cards.entry(pickup.id)?.card){
   const two=R.held&&cards.entry(R.held.id)?.card;
   if(W<1180||H<640||W<1.55*H){
    const half=two&&W>=600?395:195;
    boxes.push([W/2-half,0,W/2+half,Math.max(245,110+Math.min(144,H*.16))])
   }else{
    const side=Math.max(28,W*.03)+H*(two?.66:.38);
    boxes.push([W-side,0,W,H*.91])
   }
  }
  // A fixed clearance around his feet and shoulders. Turning towards the
  // mouse moves his bones, cloak, weapons and torch within this space.
  const p=project(F.pos),head=project(F.pos,2.5);
  if(p&&head){
   const r=(p[1]-head[1])*.64;
   // In a tight moving stack use the space beside the boots before
   // sending a label around the whole pile.
   boxes.push([p[0]-r*.46,head[1],p[0]+r*.46,p[1]+r*.22]);
   boxes.push(Object.assign([p[0]-r*.77,head[1]-r*.12,p[0]+r*.77,p[1]+r*.42],{margin:true}));
   boxes.push(Object.assign([p[0]-r,head[1]-r*.25,p[0]+r,p[1]+r*.55],{soft:true}))
  }
  const soft=boxes.length;
  for(const {q} of weapons)boxes.push(q);
  active.sort((a,b)=>a.uid-b.uid);
  for(const [i,d] of active.entries()){
   d.el.style.zIndex=active.length-i;
   d.pin.hidden=d.x<13||d.x>W-13||boxes.some(([a,b,c,e])=>d.x+12>a&&d.x-12<c&&d.y+12>b&&d.y-12<e);
   if(!d.pin.hidden)boxes.push(d.anchor=[d.x-11,d.y-11,d.x+11,d.y+11]);
   if(!d.w){d.w=d.plate.offsetWidth;d.h=d.plate.offsetHeight}
   d.gap=Math.max(16,Math.ceil(d.h*.48))
  }
  for(let i=soft;i<boxes.length;i++)boxes[i].soft=true;
  // Stable order within each family (the two uid ranges overlap).
  const order=[];
  for(const {g,q:[l,u,r,b]} of weapons.sort((a,b)=>a.t.uid-b.t.uid)){
   const w=g.w??=g.offsetWidth,h=g.h??=g.offsetHeight;
   order.push({plate:g,x:(l+r)/2,y:(u+b)/2,gap:(b-u)/2+7,w,h})
  }
  order.push(...active);
  // The same projected items and prompt sizes have the same solution.
  // In particular, opening or closing a card never starts another pass.
  if(last?.length===order.length&&order.every(({plate,x,y,w,h},i)=>{
   const a=plate.anchor;
   return last[i]===plate&&a&&a.x===x&&a.y===y&&a.w===w&&a.h===h
  }))return;
  last=order.map(d=>d.plate);
  const slots=order.map(({plate,x,y})=>{
   const a=plate.anchor;
   if(!a||Math.hypot(x-a.x,y-a.y)>=Math.max(40,H*.08))return null;
   // Move the whole stack with the camera before testing for collisions.
   // Allow a pixel for perspective changes between neighbouring pins.
   const left=a.left+(x-a.x),top=a.top+(y-a.y);
   return [left+1,top+1,left+a.w-1,top+a.h-1]
  });
  for(const [i,d] of order.entries())place(d,boxes,slots.slice(i+1).filter(Boolean),W,H)
 }
}
