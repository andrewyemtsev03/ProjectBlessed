// WebGPU fights. Bearing owns the drops, G, and the cards. Project with the
// unjittered camera once it has moved for this frame (World.early).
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

// Slide along the edge facing the pin before trying the other side. A little
// slack keeps two adjacent plates apart even after rounding to whole pixels.
function place(d,boxes,W,H){
 const {x,y,w,h}=d,gap=Math.ceil(h*.48),mid=Math.round(x-w/2);
 // Where a drop is at his toes, clear the boots. In a pile a second
 // row can sit just past the first, with a fine stem back to the pin.
 const rows=[y+gap,y-gap-h];
 for(const [,b,,e] of boxes){
  if(e>y&&e<y+3*h)rows.push(Math.ceil(e+5));
  if(b<y&&b>y-3*h)rows.push(Math.floor(b-5-h))
 }
 const cost=top=>Math.abs(top+h/2-y)+(d.side&&d.side!==Math.sign(top-y)?h*.7:0);
 function put(left,top,dx,dy){
  boxes.push([left,top,left+w,top+h]);
  d.stem.style.transform=`rotate(${Math.atan2(-dx,dy)}rad)`;
  d.stem.style.height=Math.hypot(dx,dy)+'px';
  d.plate.style.transform=`translate(${left-x}px,${top-y}px)`;return true
 }
 for(const top of rows.sort((a,b)=>cost(a)-cost(b))){
  const dy=top>=y?top-y:top+h-y;
  if(top<8||top+h>H-8||Math.abs(dy)<gap||Math.abs(dy)>h*(d.near?3:2))continue;
  const spans=boxes.filter(([,b,,e])=>top+h+4>b&&top<e+4);
  const choices=[mid,6,W-w-6];
  for(const [a,,c] of spans)choices.push(Math.floor(a-w-5),Math.ceil(c+5));
  const left=choices.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid)).find(x=>
   Math.abs(x-mid)<=w*.42&&x>=6&&x+w<=W-6&&spans.every(([a,,c])=>x+w+5<=a||x>=c+5));
  if(left===undefined)continue;
  d.side=Math.sign(dy);return put(left,top,0,dy)
 }
 // A weapon prompt or several other pins can block both rows.
 for(const top of [y-Math.round(h/2),y+gap,y-gap-h])for(const side of [x<W/2?-1:1,x<W/2?1:-1]){
  const dx=side*gap,left=x+dx-(side<0?w:0);
  if(left<6||left+w>W-6||boxes.some(([a,b,c,e])=>top+h+4>b&&top<e+4&&left+w+5>a&&left<c+5))continue;
  return put(left,top,dx,top+Math.round(h/2)-y)
 }
 return false
}

const installed=new WeakSet();
export function groundLabels(B){
 if(installed.has(B))return;installed.add(B);
 const {F,A,R,cards}=B,root=document.createElement('div'),style=document.createElement('style'),labels=new Map();
 style.textContent=CSS;document.head.append(style);root.id='relic-drops';F.hud.r.classList.add('loot');F.hud.r.prepend(root);
 const v=F.pos.clone(),project=({x,y,z},up=0)=>{
  v.set(x,y+up,z).project(F.rig.cam);
  return v.z>=0&&v.z<1?[Math.round((1+v.x)*innerWidth/2),Math.round((1-v.y)*innerHeight/2)]:null
 };
 function label(t){
  const el=document.createElement('div');el.className='drop';
  el.innerHTML='<i class="stem"></i><i class="pin"></i><div class="plate"><kbd>G</kbd></div>';
  const plate=el.lastChild;plate.append(R.kit[t.id].name);root.append(el);
  const d={el,plate,stem:el.firstChild};labels.set(t,d);return d
 }
 const resize=()=>{for(const d of labels.values())d.w=0};
 addEventListener('resize',resize);document.fonts.ready.then(resize);
 F.world.early.push(()=>{
  const W=innerWidth,H=innerHeight,p=F.pos,active=[],hot=cards.hot>0||B.quiet>0;
  root.hidden=!!F.fallen||F.rig.mode!=='game';if(root.hidden||document.body.classList.contains('bare'))return;
  for(const t of R.things){
   const d=labels.get(t)||label(t),a=t.at,dist=a?Math.hypot(a.x-p.x,a.z-p.z):Infinity;
   const point=dist<9&&project(a);
   if(!point||point[0]<16||point[0]>W-16||point[1]<76||point[1]>H-90){
    if(!d.el.hidden)d.el.hidden=true;d.side=0;continue
   }
   if(d.el.hidden)d.el.hidden=false;
   [d.x,d.y]=point;d.el.style.transform=`translate(${d.x}px,${d.y}px)`;
   const near=B.near===t;
   if(near!==d.near){d.plate.classList.toggle('near',near);d.near=near;d.w=0}
   d.el.style.opacity=Math.min(1,(9-dist)/2)*(hot&&!near ? .46 : 1);
   d.show=near||!hot;active.push(d)
  }
  if(!active.length)return;
  const boxes=[[0,0,W,72],[0,H-108,W,H]];
  if(F.hud.shown)boxes.push([W/2-340,H-195,W/2+340,H]);
  if(F.hud.keys.style.opacity!=='0')boxes.push([0,H-196,335,H]);
  // Wielding already knows the card, weapon and tag rectangles when a
  // weapon is within reach. Otherwise only the cards reserve extra room.
  if(A.wield.full)for(const [box] of A.wield.full)boxes.push(box);
  else boxes.push(...cards.rooms);
  for(const t of [p,...A.marks]){
   const a=project(t),b=project(t,t===p?2.2:t.h||2);if(!a||!b)continue;
   const r=Math.max(22,(a[1]-b[1])*(t===p ? .29 : (t.r||.6)/(t.h||2)));
   boxes.push([a[0]-r,b[1]-6,a[0]+r,a[1]+7]);
   // Don't pin a distant drop to a face when the camera lines them up.
   for(const d of active)if(!d.near&&Math.abs(d.x-a[0])<r&&d.y>b[1]-6&&d.y<a[1]-r)d.el.hidden=true
  }
  for(const d of active){
   if(d.el.hidden)continue;
   boxes.push([d.x-10,d.y-7,d.x+10,d.y+7]);
   if(d.show&&!d.w){d.w=d.plate.offsetWidth;d.h=d.plate.offsetHeight}
  }
  active.sort((a,b)=>b.near-a.near);
  // Later rows and their stems pass behind the first plate, especially G.
  for(const [i,d] of active.entries()){
   if(d.el.hidden)continue;
   d.el.style.zIndex=active.length-i;
   d.stem.style.visibility=d.plate.style.visibility=d.show&&place(d,boxes,W,H)?'':'hidden'
  }
 })
}
