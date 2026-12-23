import { WORLDS, swapWorld } from '../js/tree-worlds.js';
const gameTree = window.frameElement.tree;
const data = gameTree.d, sheet = './icons.webp', trees = gameTree.trees;
const portraitBlob = await (await fetch('./hero.webp')).blob();
const portrait = await new Promise((resolve, reject) => {
 const reader = new FileReader();
 reader.onload = () => resolve(reader.result);
 reader.onerror = () => reject(reader.error);
 reader.readAsDataURL(portraitBlob);
});
const $ = id => document.getElementById(id);
let order = gameTree.order, nodes = gameTree.n, owned = gameTree.has, selected = 824, full = false;
$('exit').onclick = () => gameTree.hide();
document.addEventListener('keydown', e => {
 if (e.repeat || (e.target.tagName === 'INPUT' && e.code !== 'Escape')) return;
 if (e.code === 'Escape' || e.code === 'KeyP') {
  e.preventDefault();
  gameTree.hide();
 }
});

const colors={retro:'#77edf9',dark:'#f4c174',ink:'#ff9388'}, deep={retro:'#0a596a',dark:'#754313',ink:'#9c202d'}, paper={retro:'#b5fbff',dark:'#ffdf98',ink:'#ffede0'};
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const xy=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)];
const g=(tr,content,props='')=>'<g transform="'+tr+'" '+props+'>'+content+'</g>';
const rot=(a,content)=>g('rotate('+a+')',content);
const at=([x,y],content,props)=>g('translate('+x+' '+y+')',content,props);
const C=(r,s='none',w=1,f='none',o=1,extra='')=>'<circle r="'+r+'" stroke="'+s+'" stroke-width="'+w+'" fill="'+f+'" opacity="'+o+'" '+extra+'/>';
const P=(d,s='none',w=1,f='none',o=1)=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="'+f+'" opacity="'+o+'"/>';
const gem=(r,c)=>P('M0 -'+r+'L'+r*.74+' 0 0 '+r+' '+(-r*.74)+' 0Z','none',0,c);
const paint=id=>'url(#'+id+')';
function gradient(id,c,linear=false){
 const name=linear?'linearGradient':'radialGradient';
 return '<'+name+' id="'+id+'" '+(linear?'x2="25%" y2="100%"':'')+'>'+c.map((color,i)=>'<stop offset="'+(i/(c.length-1))+'" stop-color="'+color.slice(0,7)+'" stop-opacity="'+(color.length===9?parseInt(color.slice(7),16)/255:1)+'"/>').join('')+'</'+name+'>';
}
const defs='<defs>'+gradient('brass',['#fff1bb','#d59741','#ffe5a2','#865021','#e0ad58'],true)+gradient('mist',['#10161f','#111824','#10151e00'])+gradient('sun',['#eab56e','#996037','#251c16'])+gradient('shine',['#ffd282b0','#ffad4044','#fea13000'])+gradient('shade',['#040408','#050609cc','#07091000'])+
Object.keys(colors).map(w=>gradient('glow'+w,[colors[w]+'aa',colors[w]+'44',colors[w]+'00'])+gradient('face'+w,[deep[w],{retro:'#092430',dark:'#2b180e',ink:'#4e0e1e'}[w],'#100e14'])+gradient('rim'+w,[paper[w],colors[w],deep[w],paper[w],colors[w]],true)).join('')+
'<clipPath id="crop"><circle r="63"/></clipPath></defs>';
const pix=[
'    ##    |    ##    |    ##    |##########|##########|    ##    |    ##    |    ##    ',
'   #  #   |  ######  | ##    ## | #  ##  # |##  ##  ##| #      # | ##    ## |  ######  |   #  #   ',
'  ##  ##  |   ##  ## |    ##  ##|    ##  ##|   ##  ## |  ##  ##  ',
'      ### |     #### |    ##### |   ###### |  ######  | # ####   | ## ##    |  ##      | #        ',
'##########|##      ##|##      ##|##      ##| ##    ## | ##    ## |  ##  ##  |   ####   |    ##    ',
'     ###  |    ###   |   ###    |  ####### |    ####  |    ###   |   ###    |   ##     |  #       '];
function glyph(w,i) {
 const ivory=paper[w];
 if(w==='retro') {
  const rows=pix[i].split('|');
  return at([-21,-2.1*rows.length],P(rows.map((row,y)=>[...row].map((v,x)=>v==='#'?'M'+x*4.2+' '+y*4.2+'h4.27v4.27h-4.27Z':'').join('')).join(''),'none',0,ivory));
 }
 const fill=d=>P(d,'none',0,ivory),line=(d,l=3)=>P(d,ivory,l);
 if(w==='dark') return [
 fill('M-3 -25Q16 -15 8 -4Q16 -7 14 -13C28 4 13 18 2 21Q10 13 0 1Q-2 14 -8 10L-6 19Q-24 10 -15 -10L-12 -3Q-1 -11 -3 -25Z'),
 line('M-15 -19H15M-15 19H15M-11 -18C-12 -6 10 3 11 17M11 -18C12 -6 -10 3 -11 17')+fill('M-9 -12H9L0 -1ZM-10 16L0 7L10 16Z'),
 fill('M0 -26L5 -9L2 -12V4L18 -12L15 -18L22 -15L15 0L15 -5L3 10V23H-3V10L-15 -5L-15 0L-22 -15L-15 -18L-18 -12L-2 4V-12L-5 -9Z'),
 fill('M0 -25C-3 -10 -17 -4 -15 8A15 15 0 0 0 15 8C17 -4 4 -11 0 -25M-9 1Q-12 13 1 17Q-15 17 -9 1Z'),
 fill('M0 -26L7 -9V-4L12 -7L14 -16L19 -7V15L3 21V7Q0 -2 -3 7V21L-19 15V-7L-14 -16L-12 -7L-7 -4V-9Z'),
 repeat(8,j=>rot(j*45,fill('M0 -25L5 -13L1.6 -15L1 0H-1L-1.6 -15L-5 -13Z')))+C(10,ivory,2,'#351710')+gem(7,ivory)
 ][i];
 const sword=fill('M0 -30Q6 -10 2 10H11L9 13H2V23H-2V13H-10L-12 10H-2Q2 -9 0 -30Z');
 return [
 repeat(5,j=>rot(j*36-72,fill('M0 13Q-13 -4 0 -20Q13 -4 0 13Z')))+line('M-14 16Q0 21 14 16',2),
 rot(43,sword)+g('scale(-1 1)',rot(43,sword))+at([0,-16],C(4,'none',0,ivory)),
 fill('M0 -26L6 -7L18 -15L14 -3L24 0L6 10L12 15L1 13V23H-1V13L-12 15L-6 10L-24 0L-14 -3L-18 -15L-6 -7Z'),
 fill('M10 -23A24 24 0 1 0 22 5Q10 23 -6 11Q-23 -10 10 -23Z')+at([10,-6],gem(8,ivory)),
 fill('M-26 -20Q0 -13 26 -20L22 -13H16L15 -6H21V-2H15L18 21L12 20L10 -2H-10L-12 20L-18 21L-15 -2H-21V-6H-15L-16 -13H-22ZM-10 -12V-6H-2V-12ZM2 -12V-6H10V-12Z'),
 repeat(5,j=>rot(j*72,fill('M0 -5Q-13 -17 -4 -22L0 -19L4 -22Q13 -17 0 -5Z')))+C(3,'none',0,ivory)
 ][i];
}
function emblem(w,i){
 const c=colors[w], rim=paint('rim'+w), face=paint('face'+w),lit=paper[w];
 let frame;
 if(w==='retro'){
 const block='M-31 -39H31V-33H38V33H31V39H-31V33H-38V-33H-31Z';
 frame=P(block,c,2.5,face)+g('scale(.83)',P(block,c,1.6,'none',.55))+repeat(4,j=>rot(j*90,P('M-40 -16V-33H-33V-40H-16',lit,4)+P('M-8 -43H8',c,4)+P('M-28 -28H-22V-22H-28Z','none',1,c)));
 } else if(w==='dark'){
 frame=repeat(8,j=>rot(j*45,g('scale(1 '+(j%2?.92:1)+')',P('M0 -53L9 -34L0 -25L-9 -34Z',rim,2,'#492713')+P('M0 -51V-31L-5 -35Z','none',1,lit))))+C(38,rim,4,face)+C(32,c,1.3)+C(35,c,2,'none',.9,'stroke-dasharray="1.5 4"');
 } else{
 frame=repeat(5,j=>rot(j*72,P('M-23 -25Q-20 -49 -6 -47L0 -42L6 -47Q20 -49 23 -25L0 0Z',rim,2,'#782532')+P('M-14 -28Q-8 -41 -5 -40L0 -36L5 -40Q8 -41 14 -28L0 -17Z','none',1,'#ff9a85')))+C(34,rim,2.7,face)+C(30,'#f98d7c',1.1);
 }
 return C(63,'none',0,paint('shade'))+frame+glyph(w,i);
}

const brass=paint('brass');
function hero(){
 return C(115,'none',0,paint('shine'),.42)+C(78,'#bc9b60',1,'#10141b')+C(74,'#977249',4,'none',1,'stroke-dasharray="1 4"')+C(66,brass,4,paint('sun'))+
 '<image href="'+portrait+'" x="-157" y="-76" width="226" height="269" clip-path="url(#crop)"/>'+C(63,brass,1.5)+repeat(12,i=>rot(i*30,at([0,-78],gem(i%3===0?10:5,'#efcd90'))));
}
const radius=[135,237,344], angle=n=>n.r*60+(n.band===1?30:0), pos=n=>xy(radius[n.band],angle(n));
function wheel(){
 let art=C(428,'none',0,paint('mist'))+C(402,'#ae9058',1,'none',.55)+C(392,'#8e7347',.8,'none',.55)+C(389,'#cba464',.6,'none',.35);
 art+=repeat(240,i=>rot(1.5*i,P('M0 -400v'+(i%10===0?15:i%5===0?9:4),'#d2ae75',i%5===0?1.7:.8,'none',i%5===0?.78:.53)));
 art+=repeat(12,i=>rot(30*i,at([0,-399],P('M0 -16L8 0L0 16L-8 0Z','#e1bb79',1,'#141820')+gem(9,'#e1bb79'))+P('M0 -383V-82','#be9a64',.75,'none',.2)));
 art+=repeat(108,i=>at(xy(83+(i*163)%298,137.51*i),C(.65+(i%4)*.27,'none',0,'#edd4a1',.23+i%3*.12)));
 radius.forEach((r,b)=>{
  art+=C(r,colors[order[b]],1.3,'none',.45)+C(r-6,colors[order[b]],.7,'none',.23);
  art+=repeat(6,i=>rot(i*60+(b===1?0:30),at([0,-r],gem(6,colors[order[b]]))+repeat(2,j=>rot(j?8:-8,at([0,-r],C(2.8,colors[order[b]],1.2,'#13151b'))))));
 });
 const target=nodes[selected];
 const links=[];
 function connect(a,b,q){
   const d='M'+a+'Q'+q+' '+b,c='#bc9861';
   let s=P(d,c,1.4,'none',.5);
   for(const t of [.34,.5,.66]){
    const pt=a.map((v,i)=>v*(1-t)**2+2*(1-t)*t*q[i]+t*t*b[i]);
    s+=at(pt,C(t===.5?4.5:2.6,c,1.3,'#161920',.84));
   }
   links.push(s);
 }
 for(let i=0;i<6;i++){
  const a=i*60;
  connect(xy(72,a),xy(135,a),xy(94,a));
  for(const j of [-1,1]){
   connect(xy(135,a),xy(237,a+j*30),xy(205,a+j*6));
   connect(xy(237,a+j*30),xy(344,a),xy(311,a+j*23));
  }
 }
 art+=links.join('');
 art+=hero();
 for(const n of nodes.filter(n=>n.local).sort((a,b)=>(a.id===selected)-(b.id===selected))){
  const w=n.world,c=colors[w],active=selected===n.id,lit=owned.has(n.id),r=active?48:39,sc=(active?.88:n.band===0?.63:.75);
  let body=C(71,'none',0,paint('glow'+w),active?.93:lit?.83:.28)+C(67,'none',0,paint('glow'+w),0,'class="aura"');
  if(active||lit) body+=C(r,'#ffdf9b',1.6)+C(r+4,brass,1,'none',.8)+repeat(4,i=>rot(i*90,at([0,-r-4],gem(8,'#ffe7b5'))));
  body+=g('scale('+sc+')',emblem(w,n.r));
  if(lit)body+=at([22,22],C(11,'#ffe9b2',1.5,'#3a2e1e')+P('M-6 0L-2 4L6 -5','#ffe9b2',2.7));
  const width=30+n.name.length*8;
  body+=at([0,pos(n)[1]<-260?61:-62],'<rect x="'+(-width/2)+'" y="-16" width="'+width+'" height="32" fill="#10131b" stroke="'+c+'"/><text text-anchor="middle" y="5" fill="#f6e5c5" font-family="Georgia" font-size="16">'+n.name+'</text>','class="hovername"');
  art+=at(pos(n),body,'class="token" role="button" tabindex="0" aria-label="'+n.name+'" data-node="'+n.id+'"');
 }
 $('atlas').innerHTML=art;
 for(const el of $('atlas').querySelectorAll('.token')){
  el.onclick=()=>{selected=+el.dataset.node;render()};
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.onclick();$('atlas').querySelector('[data-node="'+selected+'"]').focus()}};
  el.onmouseenter=()=>{if(el.nextElementSibling)el.parentElement.appendChild(el)};
 }
}

let footprints,activeEdges;
const elbows=new Map();
function layout(){
 const placed={nodes:gameTree.n,edges:gameTree.e,sites:gameTree.sites};
 nodes=placed.nodes;activeEdges=placed.edges;footprints=placed.sites;
 elbows.clear();
 for(const row of adj)row.length=0;
 for(const [a,b,k,via] of activeEdges){
  adj[a].push(b);adj[b].push(a);
  if(via?.length)elbows.set(a+':'+b,via);
 }
}

let lit=true;
const homeImg=new Image();
homeImg.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="-115 -115 230 230">'+defs+hero()+'</svg>');
await homeImg.decode();
const tones={retro:'#146177',dark:'#825323',ink:'#892b43'};
function field(W,H,cx,cy,x,y){
 const r=trees.dark.extent*cam.z/3;
 ctx.save();
 ctx.translate(x,y);
 if(lit){
  const light=ctx.createRadialGradient(0,0,0,0,0,3.24*r);
  for(let i=0;i<3;i++){
   const c=tones[order[i]];
   light.addColorStop((i+.12)/3.24,c+'21');
   light.addColorStop((i+.62)/3.24,c+'31');
   light.addColorStop((i+.91)/3.24,c+'29');
  }
  light.addColorStop(1,'#17172000');
  ctx.fillStyle=light;
  ctx.fillRect(-cx-x,-cy-y,W,H);
  // Dust stays fixed to the plane while panning. Its contrast stays below the quietest link.
  ctx.fillStyle='#efdfbc';
  for(let i=0;i<1400;i++){
   const a=i*2.399963,dist=3.12*r*Math.sqrt((i+.5)/1400);
   const dx=Math.sin(a)*dist,dy=Math.cos(a)*dist;
   if(Math.abs(dx+x)>W||Math.abs(dy+y)>H)continue;
   ctx.globalAlpha=.065+.13*(i%7)/7;
   ctx.beginPath();ctx.arc(dx,dy,Math.min(1.45,(.48+(i%5)/6)*Math.sqrt(cam.z*2)),0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  for(let i=1;i<=3;i++){
   const rad=r*i+(i===3?23*cam.z:0);
   ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);
   ctx.strokeStyle='#d4bd8733';ctx.lineWidth=.95;ctx.stroke();
   ctx.save();ctx.setLineDash([1.25,6]);ctx.beginPath();ctx.arc(0,0,rad+4,0,Math.PI*2);ctx.strokeStyle='#d4bd8759';ctx.stroke();ctx.restore();
  }
 }
 ctx.restore();
}
function fade(W,H,cx,cy){
 const left=innerWidth>900?$('left').offsetWidth:0,right=innerWidth>900?$('right').offsetWidth:0;
 if(!right||left+right+140>=W)return;
 const mask=ctx.createLinearGradient(-cx,0,W-cx,0);
 if(left){mask.addColorStop(0,'#0b0e14');mask.addColorStop((left+8)/W,'#0b0e14');mask.addColorStop((left+70)/W,'#0b0e1400')}
 mask.addColorStop((W-right-70)/W,'#0b0e1400');mask.addColorStop((W-right-8)/W,'#0b0e14');mask.addColorStop(1,'#0b0e14');
 ctx.fillStyle=mask;ctx.fillRect(-cx,-cy,W,H);
}

const canvas=$('focus'),ctx=canvas.getContext('2d'),img=new Image(),tiles=new Image();
img.src=portrait;tiles.src=sheet;await Promise.all([tiles.decode(),img.decode()]);
const medals={};
await Promise.all(Object.keys(colors).flatMap(w=>Array.from({length:6},async(_,r)=>{
 const m=new Image(180,180);
 m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="-56 -56 112 112">'+defs+emblem(w,r)+'</svg>');
 await m.decode();medals[w+r]=m;
})));
function skillIcon(n){
 if(n.local)return emblem(n.world,n.r);
 const c=document.createElement('canvas');c.width=c.height=88;
 const icon=n.i||0;
 c.getContext('2d').drawImage(tiles,icon%18*88,Math.floor(icon/18)*88,88,88,0,0,88,88);
 return C(43,paint('rim'+n.world),3,paint('face'+n.world))+'<image href="'+c.toDataURL()+'" x="-32" y="-32" width="64" height="64"/>';
}
let cam={x:0,y:0,z:.24},drag=null;
function home(){
 showing=null;
 const {width,H}=area();
 cam={x:0,y:0,z:Math.min((width-95)/1620,(H-52)/1310)};
 draw();
}
function area(){
 const W=canvas.clientWidth,H=canvas.clientHeight,l=matchMedia('(min-width:901px)').matches?$('left').offsetWidth:0,r=matchMedia('(min-width:901px)').matches?$('right').offsetWidth:0;
 return {W,H,cx:(W+l-r)/2,cy:H/2,width:W-l-r};
}
function frame(all){
 showing=null;
 const {width,H}=area(),list=(all?nodes:route(selected).map(id=>nodes[id]).concat(nodes[0]));
 const axis=k=>[Math.min(...list.map(n=>n[k])),Math.max(...list.map(n=>n[k]))];
 const [x,X]=axis('x'),[y,Y]=axis('y');
 const scale=Math.min(.95,(width-92)/(X-x+205),(H-75)/(Y-y+240));
 if(scale<=0)return;
 cam={x:(x+X)/2,y:(y+Y)/2,z:scale};
 draw();
}
function zoomSkill(){cam={x:nodes[selected].x,y:nodes[selected].y,z:1.15};draw()}
function point(n){return [(n.x-cam.x)*cam.z,(n.y-cam.y)*cam.z]}
function draw(){
 if(!full)return;
 const {W,H,cx,cy}=area(),d=Math.min(2,devicePixelRatio);
 if(canvas.width!==Math.floor(W*d)||canvas.height!==Math.floor(H*d)){canvas.width=W*d;canvas.height=H*d}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);ctx.translate(cx,cy);
 const pts=nodes.map(point),path=showing!==null?[]:route(selected),orderOnPath=new Map(path.map((id,i)=>[id,i]));
 field(W,H,cx,cy,...pts[0]);

 const groups=new Map();
 function inkPath(poly){
  for(const [i,[x,y]] of poly.entries())ctx[i?'lineTo':'moveTo']((x-cam.x)*cam.z,(y-cam.y)*cam.z);
 }
 for(const site of footprints.values()){
  if(cam.z<.28)continue;
  ctx.fillStyle=colors[site.world]+(site.p===showing?'19':'0d');
  for(const poly of site.polys){ctx.beginPath();inkPath(poly);ctx.closePath();ctx.fill()}
 }
 const edge=(a,b,k)=>{
  const [x,y]=pts[a],[X,Y]=pts[b];
  ctx.moveTo(x,y);
  const via=elbows.get(a+':'+b);
  if(via||nodes[a].motif||nodes[b].motif){
   if(via)for(const [u,v] of via)ctx.lineTo((u-cam.x)*cam.z,(v-cam.y)*cam.z);
   ctx.lineTo(X,Y);return;
  }
  ctx.quadraticCurveTo((x+X)/2+(Y-y)*k,(y+Y)/2-(X-x)*k,X,Y);
 };
 ctx.beginPath();
 const bright=[],paid=[];
 for(const [a,b,k] of activeEdges) {
  if(owned.has(a)&&owned.has(b))paid.push([a,b,k]);else if(Math.abs(orderOnPath.get(a)-orderOnPath.get(b))===1)bright.push([a,b,k]);else if(nodes[a].motif&&nodes[a].p===nodes[b].p){
   const p=nodes[a].p;
   if(!groups.has(p))groups.set(p,[]);
   groups.get(p).push([a,b,k]);
  }else edge(a,b,k);
 }
 ctx.lineWidth=cam.z>.35?1.25:1;ctx.strokeStyle='#6d77888f';ctx.stroke();
 ctx.lineJoin='round';
 for(const [p,list] of groups){
  const site=footprints.get(p);
  ctx.beginPath();for(const e of list)edge(...e);
  ctx.strokeStyle=colors[site.world]+(cam.z<.32?'65':p===showing?'e6':'a8');
  ctx.lineWidth=cam.z<.32?1:Math.max(1.6,cam.z*(p===showing?2.1:1.45));
  if(p===showing){ctx.shadowColor=colors[site.world]+'73';ctx.shadowBlur=8}
  ctx.stroke();ctx.shadowBlur=0;
 }
// Each arrow sits on a real connection from a travel node into the selected cluster.
 const activeP=showing??nodes[selected].p;
 if(activeP>=0&&cam.z>.4){
  for(const [a,b] of activeEdges){
   const u=nodes[a],v=nodes[b];
   if(!((u.p===activeP&&v.t===0)||(v.p===activeP&&u.t===0)))continue;
   const road=u.t===0?a:b,inside=road===a?b:a;
   const [x,y]=pts[road],[X,Y]=pts[inside],L=Math.hypot(X-x,Y-y);
   if(L<34||owned.has(inside)&&owned.has(road))continue;
   const c=colors[nodes[inside].world];
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));
   ctx.lineWidth=Math.min(3,1.45+cam.z*.75);ctx.strokeStyle=c+'cf';
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();
   ctx.translate(.52*L,0);
   const s=Math.min(8,L*.095);
   ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(-s,-.8*s);ctx.lineTo(-s*.62,0);ctx.lineTo(-s,.8*s);ctx.closePath();
   ctx.shadowBlur=7;ctx.shadowColor=c;ctx.fillStyle='#fff6da';ctx.fill();ctx.restore();
  }
 }

 for(const group of [paid,bright]){
  ctx.beginPath();for(const e of group)edge(...e);
  ctx.setLineDash(group===paid?[]:[6,3]);ctx.strokeStyle=group===paid?'#ffbb5d':'#ffe7aa';ctx.lineWidth=group===paid?3:2;ctx.shadowBlur=7;ctx.shadowColor='#f69d45';ctx.stroke();ctx.shadowBlur=0;ctx.setLineDash([]);
 }
 const mark=n=>{
  const [x,y]=pts[n.id];if(x<-cx-45||x>W-cx+45||y<-cy-45||y>H-cy+45)return;
  const hi=owned.has(n.id)||orderOnPath.has(n.id),active=n.id===selected;
  const s=Math.min(1.6,cam.z**.8),r=Math.max(active?10:1.55,s*(n.local?26:[7,10,18,25,32][n.t]));
  ctx.save();ctx.translate(x,y);
  if(!n.id){
   const a=Math.min(182,cam.z*195);
   ctx.drawImage(homeImg,-a,-a,2*a,2*a);
   ctx.restore();return;
  }
  if(active&&showing===null){
   ctx.beginPath();ctx.arc(0,0,r+6,0,Math.PI*2);ctx.lineWidth=1.6;ctx.strokeStyle='#fff0b6';ctx.shadowBlur=6;ctx.shadowColor='#ffac40';ctx.stroke();ctx.shadowBlur=0;
   ctx.save();ctx.fillStyle='#ffdb91';
   for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,-r-12);ctx.lineTo(3,-r-6);ctx.lineTo(0,-r-2);ctx.lineTo(-3,-r-6);ctx.closePath();ctx.fill()}ctx.restore();
  }
  if(n.local){
   const a=Math.max(5,1.33*r);
   ctx.drawImage(medals[n.world+n.r],-a,-a,2*a,2*a);
   if(owned.has(n.id)){ctx.beginPath();ctx.arc(0,0,r+2,0,Math.PI*2);ctx.strokeStyle='#ffbb5d';ctx.lineWidth=2;ctx.stroke()}
   ctx.restore();return;
  }
  ctx.beginPath();
  if(n.world==='retro'&&n.id)ctx.rect(-r*.89,-r*.89,r*1.78,r*1.78);
  else if(n.world==='ink'&&n.id){ctx.moveTo(0,-1.15*r);ctx.lineTo(r,0);ctx.lineTo(0,1.15*r);ctx.lineTo(-r,0);ctx.closePath()}
  else ctx.arc(0,0,r,0,Math.PI*2);
  ctx.lineWidth=hi?2:r>6?1.4:.85;
  ctx.globalAlpha=hi||n.motif?1:n.t>1?.94:.75;
  ctx.fillStyle=owned.has(n.id)?(r>8?'#986330':'#ffce76'):r<3?colors[n.world]:deep[n.world];
  ctx.strokeStyle=hi?'#fff3ca':colors[n.world];ctx.fill();ctx.stroke();
  ctx.clip();
  if(r>=7&&n.i!=null)ctx.drawImage(tiles,n.i%18*88,Math.floor(n.i/18)*88,88,88,-r*.75,-r*.75,r*1.5,r*1.5);
  ctx.restore();
 };
 for(const n of nodes)if(!owned.has(n.id)&&!orderOnPath.has(n.id))mark(n);
 for(const id of owned)if(id!==selected)mark(nodes[id]);
 for(const id of path)if(!owned.has(id)&&id!==selected)mark(nodes[id]);
 mark(nodes[selected]);
 fade(W,H,cx,cy);
}
function zoom(f,x=0,y=0){
 const prev=cam.z;cam.z=Math.max(.042,Math.min(2.6,prev*f));cam.x+=x*(1/prev-1/cam.z);cam.y+=y*(1/prev-1/cam.z);draw();
}
$('fit').onclick=()=>frame(true);$('in').onclick=()=>zoom(1.5);$('out').onclick=()=>zoom(1/1.5);
canvas.onwheel=e=>{e.preventDefault();let {cx,cy}=area();zoom(Math.exp(-e.deltaY*.0014),e.offsetX-cx,e.offsetY-cy)};
function pick(e){
 const {cx,cy,width}=area();
 if(Math.abs(e.offsetX-cx)>width/2)return 0;
 let best=Infinity,hit=0;
 for(const n of nodes)if(n.id){
  const [x,y]=point(n),dist=Math.hypot(e.offsetX-cx-x,e.offsetY-cy-y);
  if(dist<best&&dist<Math.max(e.pointerType==='touch'?15:9,(n.local?26:[7,10,18,25][n.t])*cam.z**.8)){best=dist;hit=n.id}
 }
 return hit;
}
const peek=$('peek');
canvas.onpointerdown=e=>{peek.hidden=true;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:cam.x,b:cam.y}};
canvas.onpointermove=e=>{
 if(drag){
  cam.x=drag.a+(drag.x-e.clientX)/cam.z;cam.y=drag.b+(drag.y-e.clientY)/cam.z;draw();return;
 }
 if(e.pointerType==='touch')return;
 const id=pick(e);
 canvas.style.cursor=id?'pointer':'grab';
 peek.hidden=!id;
 if(!id)return;
 const n=nodes[id],cost=route(id).length-1;
 peek.style.marginTop=canvas.offsetTop+'px';peek.innerHTML='<span style="color:'+colors[n.world]+'">'+n.name+'</span><small>'+effects(n).join('<br>')+'</small><small>'+(owned.has(id)?'Unlocked':cost+' point'+(cost===1?'':'s')+' to reach')+'</small>';
 const {cx,width}=area();
 peek.style.left=(e.offsetX+peek.offsetWidth+24>cx+width/2?e.offsetX-peek.offsetWidth-17:e.offsetX+17)+'px';
 peek.style.top=Math.max(0,Math.min(canvas.clientHeight-peek.offsetHeight-3,e.offsetY+12))+'px';
};
canvas.onpointerleave=()=>peek.hidden=true;
canvas.addEventListener('wheel',()=>peek.hidden=true);
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
  const hit=pick(e);if(hit){showing=null;selected=hit;render()}
 }
 drag=null;
};
window.addEventListener('resize',()=>{if(full)showing!==null?atSite(showing):frame(false)});

const adj=nodes.map(()=>[]);

function route(id){
 const prev=[],queue=[...owned];
 for(const n of owned)prev[n]=-1;
 for(const i of queue){
  if(i===id)break;
  for(const j of adj[i])if(prev[j]==null){prev[j]=i;queue.push(j)}
 }
 const path=[];
 for(let i=id;i!==-1;i=prev[i])path.unshift(i);
 return path;
}
function unlearn(id){
 const keep=new Set([0]);
 for(const i of keep)for(const n of adj[i])if(n!==id&&owned.has(n))keep.add(n);
 return keep;
}
const effects=n=>[...(n.tx||[]),...n.st.map(([key,v])=>data.stat[key][1].replace('#',v)),n.note].filter(Boolean);
const remaining=()=>gameTree.points;
const names=['Inner','Middle','Outer'];
let showing=null,chosen=94;
function atSite(p){
 const site=footprints.get(p);
 if(!site)return;
 chosen=showing=p;selected=site.focus;
 const {width,H}=area(),span=data.p[p].o===2?562:375;
 cam={x:site.x,y:site.y,z:Math.max(.5,Math.min(2.12,(width-46)/span,(H-64)/span))};
 render();
}
function refreshSites(){
 const pick=$('site');
 if(full&&nodes[selected].motif)chosen=nodes[selected].p;

 const here=showing;
 if(pick.dataset.order!==order.join()){
   pick.dataset.order=order.join();
   pick.innerHTML='<option value="">Explore clusters</option>'+[0,1,2].map(i=>{
    const entries=[...footprints.values()].filter(site=>site.band===i).sort((a,b)=>a.p-b.p);
    return '<optgroup label="'+names[i]+' · '+WORLDS[order[i]].name+'">'+entries.map(s=>'<option value="'+s.p+'">'+s.name+(entries.filter(t=>t.name===s.name).length>1?' · '+nodes[s.focus].name:'')+'</option>').join('')+'</optgroup>';
   }).join('');
 }
 pick.value=here??'';
 $('site').title=here==null?'Explore clusters':pick.selectedOptions[0].textContent;

 for(const button of $('compare').children){
  const w=button.dataset.w;
  button.classList.toggle('chosen',here!==null&&footprints.get(chosen).world===w);
  button.style.setProperty('--hue',colors[w]);
  button.title='Move '+WORLDS[w].name+' to this ring and compare cluster shapes';
 }
}
function cycle(delta){
 const list=[...$('site').options].slice(1).map(o=>+o.value);
 atSite(list[(list.indexOf(chosen)+delta+list.length)%list.length]);
}
$('previous').onclick=()=>cycle(-1);
$('next').onclick=()=>cycle(1);
$('site').onchange=e=>{if(e.target.value===''){home();render()}else atSite(Number(e.target.value))};
$('compare').onclick=e=>{
 const w=e.target.dataset.w;if(!w)return;
 reorder(swapWorld(order,footprints.get(chosen).band,w));
 atSite(chosen);
};

// Summarize the full set of skills, using the current world's actual stat keys.
const terms={
 hp:'Life',hpp:'Life',hr:'Regeneration',lh:'Life on hit',he:'Healing',lk:'Life on kill',
 wd:'Ward',wr:'Ward recovery',kn:'Knockback resist',dr:'Damage reduction',bl:'Block',th:'Retaliation',
 ms:'Movement',rl:'Roll attacks',rd:'Roll distance',rc:'Roll recovery',hs:'Ambush',qt:'Stealth',ev:'Evasion',
 cc:'Critical hits',cd:'Critical damage',sg:'Stun',op:'Stun damage',lo:'Finishers',fu:'Opening hits',
 sd:'Sword damage',ls:'Life steal',sa:'Attack speed',ad:'Damage',rg:'Reach',bk:'Second swing',dbl:'Double hits',
 fh:'After taking a hit',fk:'After a kill',xp:'Experience',ov:'Oven healing',
 bd:'Bless',bh:'Bless healing',br:'Beam range',bs:'Bless speed',bu:'Bless duration',vb:'Blessed targets',
 fd:'Doom',fr:'Thread reach',cu:'Execution',ft:'Extra bindings',mr:'Mana recovery',mp:'Mana',mc:'Mana costs',
 kd:'Chaos',kx:'Wild hits',kw:'Wild hits',kc:'Chaos life cost',kr:'Tendril reach',kl:'Chaos leech',ed:'Elemental damage',mh:'Mana on hit',cw:'Channeling'
};
function clusterTheme(p){
 const weights={};
 for(const id of footprints.get(p).members){
  const n=nodes[id];
  for(const [key] of n.st){
   const term=terms[key];if(term)weights[term]=(weights[term]||0)+(n.t>1?4:1);
  }
 }
 return Object.keys(weights).sort((a,b)=>weights[b]-weights[a]).slice(0,2).join('  ·  ');
}

function render(){
 refreshSites();
 const n=nodes[selected],w=n.world,world=WORLDS[w].name,local=n.local,got=owned.has(selected),cost=got?owned.size-unlearn(selected).size:route(selected).length-1;
 $('points').textContent=remaining();$('used').textContent=(owned.size-1)+' spent';
 $('right').style.setProperty('--accent',colors[w]);
 $('family').textContent=n.motif?n.motif+'  ·  '+names[n.band]:'';
 $('shownName').textContent=n.motif?clusterTheme(n.p):'';
 $('sigil').innerHTML=skillIcon(n);
 $('world').textContent=world+'  ·  '+(local?'Notable':['Travel','Minor','Major','Keystone'][n.t]);
 $('scope').textContent=local?world+' only  ·  '+($('location').value===w?'Active here':'Dormant here'):'Applies in all worlds';
 $('title').textContent=n.name;
 $('effects').innerHTML=effects(n).map(s=>'<p>'+s.replace(/([+-]?[0-9]+(?:\.[0-9]+)?%?)/g,'<b>$1</b>')+'</p>').join('');
 $('pathcost').textContent=(got?'Refunds ':'Path cost  ·  ')+cost+' point'+(cost===1?'':'s')+(got&&cost>1?' including dependent skills':'');
$('buy').textContent=showing!==null?'Show skill path':!full?'Show on tree  →':got?(cost===1?'Refund node':'Refund branch'):cost>remaining()?'Need '+(cost-remaining())+' more points':cost===1?'Unlock node':'Unlock path';
 $('buy').disabled=showing===null&&full&&!got&&cost>remaining();
 $('take').hidden=showing!==null||!full||got||cost<=1;
 $('take').disabled=!remaining();
 $('take').textContent='Take next node  ·  1 point';
 $('detail').textContent=showing!==null?'Back to origin':full?'Center on skill':'Return to tree';
 $('refund').hidden=!full;
 $('refund').disabled=owned.size===1;
 if(!full)$('pathcost').textContent=got?'Already unlocked':'Path cost  ·  '+cost+' point'+(cost===1?'':'s');
 $('rings').innerHTML=order.map((w,i)=>'<div class="row" style="--w:'+colors[w]+'"><svg class="icon" viewBox="-55 -55 110 110">'+emblem(w,[1,0,5][['retro','dark','ink'].indexOf(w)])+'</svg><div class="which"><span class="sub">'+names[i]+'</span><span class="name">'+WORLDS[w].name+'</span></div><div class="sort">'+[-1,1].map(d=>'<button data-index="'+i+'" data-delta="'+d+'" aria-label="Move '+WORLDS[w].name+(d<0?' inward':' outward')+'" '+(!order[i+d]?'disabled':'')+'><svg width="15" height="10" viewBox="0 0 14 9"><path d="'+(d<0?'M1 8L7 2L13 8':'M1 1L7 7L13 1')+'" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></button>').join('')+'</div></div>').join('');
 if(full)draw();else wheel();
}
$('rings').onclick=e=>{
 const el=e.target.closest('button');if(!el)return;
 const i=+el.dataset.index;
 reorder(swapWorld(order,i,order[i+Number(el.dataset.delta)]));
};
function reorder(next){gameTree.run.order=next;gameTree.onRun?.(gameTree.run);gameTree.refreshLayout()}
$('shuffle').onclick=()=>{const first=Math.floor(Math.random()*3);let next=swapWorld(order,first,order[(first+1)%3]);if(Math.random()<.4)next=swapWorld(next,(first+1)%3,next[(first+2)%3]);reorder(next)};
$('location').onchange=render;
let treeSelection=selected;
$('buy').onclick=()=>{if(showing!==null){showing=null;render();frame(false);return}
 if(!full){view(true);if(innerWidth<=900)$('showcase').scrollIntoView();return}
 gameTree.take(selected);
 render();
};
$('take').onclick=()=>{if(full&&remaining()>0&&!owned.has(selected)){gameTree.take(route(selected)[1])}};
$('refund').onclick=()=>{gameTree.clear()};
let remembered=null;
function view(detail,restore=false){
 if(full&&!detail)remembered=showing;
 showing=detail&&restore?(full?showing:remembered):null;
 if(full&&!detail)treeSelection=selected;
 if(detail&&restore&&!full)selected=treeSelection;
 full=detail;
 if(!full&&!nodes[selected].local){
  const n=nodes[selected];
  selected=nodes.find(v=>v.local&&v.band===n.band&&v.r===n.r).id;
 }
 $('peek').hidden=true;
 $('focus').hidden=$('zoom').hidden=!full;
 $('atlas').style.visibility=full?'hidden':'visible';
 $('hint').hidden=full;
 document.querySelector('main').classList.toggle('close',full);
 $('mapview').classList.toggle('current',!full);$('graphview').classList.toggle('current',full);
 render();
 if(full&&!restore)frame(false);
}
$('detail').onclick=()=>{if(showing!==null){showing=null;home();render()}else if(!full)view(true,true);else zoomSkill();if(innerWidth<=900)$('showcase').scrollIntoView()};
$('mapview').onclick=()=>view(false);
$('graphview').onclick=()=>view(true,true);
$('home').onclick=()=>{home();render()};$('fit').onclick=()=>{frame(true);render()};
$('light').onclick=()=>{lit=!lit;$('light').setAttribute('aria-pressed',lit);draw()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!full)view(true,true)});
const search=$('find'), matches=$('matches');
function find(){
 const q=search.value.toLowerCase().trim(); matches.hidden=!q;
 if(!q)return;
 matches.innerHTML=nodes.filter(n=>n.id&&[n.name,n.motif,...effects(n)].join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(b.name.toLowerCase().startsWith(q))-Number(a.name.toLowerCase().startsWith(q))||b.t-a.t).slice(0,6).map(n=>'<button data-result="'+n.id+'">'+n.name+' · '+WORLDS[n.world].name+'</button>').join('')||'No matching skills';
}
search.oninput=search.onfocus=find;
search.onkeydown=e=>{if(e.key==='Enter')matches.querySelector('button')?.click();if(e.key==='Escape')matches.hidden=true};
matches.onclick=e=>{if(e.target.dataset.result){selected=+e.target.dataset.result;view(true);search.value='';matches.hidden=true;if(innerWidth<=900)$('showcase').scrollIntoView()}};
document.addEventListener('click',e=>{if(!e.target.closest('#query'))matches.hidden=true});
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute">'+defs+'</svg>');

gameTree.sync = reset => {
 owned = gameTree.has;
 order = gameTree.order;
 if (reset) $('location').value = gameTree.activeWorld;
 if (nodes !== gameTree.n || !footprints) layout();
 render();
};
gameTree.sync(true);
view(true);
atSite(94);
if (gameTree.open) window.focus();
