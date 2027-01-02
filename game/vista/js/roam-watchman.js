// THE DROWNED WATCHMEN of a roaming place: the night watch of Rainward, who went under with their city and still keep its last post. How a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, the body hauler.js with a table of moves of its own (watchman-clips.js), the boat hook watch-hook.js, their sounds watchman-snd.js. Here is what is theirs alone:
//   THEY LIE WHERE THEY STOOD, face down in the shallow water, five in one row across the way, and look like weed. Who comes near has them get up one after the other, from one end of the row to the other
//   ONE ROW: they stand shoulder to shoulder across the way he comes, turn to him, and come no farther than a few steps. Whoever falls, the row closes up. They do not leave their post: who goes back a little way is let go, and they lie down again where they lay
//   THE ROUND: when nobody strikes, a knock goes along the row, butt on stone, each in his turn, as a watch tells that all is well. Where one is missing it waits that long, and goes on
//   TWO STRIKE, the others hold the row: the HOOK, over the shoulder and round (inside it, close to the man, it is harmless), and the THRUST straight on
// WHAT THEY NEED WHERE THEY LIVE: 7 m of level ground across the way, 4 m deep, best under a hand of water (place.depth(x,z)). The anchor's rotationY says which way the row looks; without it, toward the start
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 13); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[5,5],        // so many of them
 health:60,         // two blows of the longsword. The hero has 100
 size:.93,          // 1.8 metres
 finds:6.5,hears:3.5,     // metres at which they know of him (proposal)
 wakes:.28,rises:1.7,     // seconds from one getting up to the next; and how long one needs (proposal)
 wades:1.15,land:.75,     // metres a second, in the water and out of it (proposal: "as the Frozen Dead, slower out of water")
 turns:2.2,               // radians a second (proposal)
 row:1.42,                // metres from man to man (proposal)
 comes:1.7,               // so far the row comes forward from its post,
 along:2.0,               // and so far to either side with him (proposal)
 leash:3.2,patience:2.0,  // metres beyond their ground, and seconds out there, before they let him go (proposal)
 pause:[1.2,1.9],         // seconds between two attacks of the pack (proposal; never under .8)
 rests:[1.4,2.4],         // seconds one of them waits after his own blow (proposal)
 round:[4.5,7],           // seconds from one round of knocks to the next (proposal)
 //     warns: the whole tell   locks: for so much of its end the place no longer moves   lands: the blow itself   rests: he is open
 hook:{damage:12,push:.5/* proposal */,warns:.80,locks:.28,lands:.16,rests:.90,from:3.0,inner:1.0,reach:3.2,arc:.6},
 thrust:{damage:10,push:.4/* proposal */,warns:.70,locks:.25,lands:.14,rests:.90,near:2.0,from:4.0,long:4.0,half:.35}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Bed} from './roam-fordcrab.js';import {Body} from './roam-hauler.js';import {WatchHook} from './watch-hook.js';import {give} from './roam-marks.js';
const N=NUMBERS,R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),some=([a,b])=>a+(b-a)*R(),WHITE=.02,SUNK=.27/* metres of him that the silt has covered */;
const blow=(name,B,o)=>({name,clips:[name+'_wind',name,name+'_rest'],times:[B.warns,B.locks,B.lands,B.rests],from:B.from,near:B.near,dmg:B.damage,push:B.push,cool:N.rests,...o});
export const WATCHMAN={id:'watchman',name:'Drowned watchman',r:.36,h:1.65,hp:N.health,light:true,open:true,bony:true/* no blood in them: gpu/hit-fx.js */,apart:1.0,varies:.03,back:1,bowls:8,lies:7,sinks:2.4,down:1.0,rises:1.1,alert:N.rises,steps:1e9/* his feet tell for themselves */,
 pace:{walk:N.wades,run:N.wades,turn:N.turns,quick:6},stride:{walk:N.wades,run:N.wades},sight:{far:N.finds,arc:3.2,near:N.hears},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,watch:[0,0],turns:2,together:.2,apart:N.pause,sides:.25/* they stand in one row */,ring:[3,4],open:1.5,call:[11,.1],roams:[1e6,1e6]/* each stays where he lies */,does:['idle']},
 moves:{idle:'idle',walk:'walk',run:'walk',ready:'ready',hurt:'reel',step:'flinch',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[blow('hook',N.hook,{at:.07,inner:N.hook.inner,reach:N.hook.reach,arc:N.hook.arc,step:.30}),blow('thrust',N.thrust,{shape:'lane',length:N.thrust.long,half:N.thrust.half,nose:3.05/* as far as his hook reaches before he goes */,aim:.5})]};

class Watchman extends Body{
 constructor(r,hook,herd){super(r,herd);this.hook=hook;this.deep=1;this.fresh=true;const step=r.step.bind(r);/* both hands are on the hook before the pose, and the hook is in his hand after it */r.step=dt=>{const q=this.q,held=!q||q.lives&&!/^(fly|down|up)$/.test(q.state)&&!(q.caught>0);hook.holds(r,dt,held);step(dt);hook.lays(r,dt,r.ground)}}
 get lying(){return this.deep>.02}
 place(x,y,z,f){const s=ss(this.deep)*SUNK;super.place(x,y-s,z,f);this.at.y=y-s}
 play(w,o={}){if(!w)return;if(this.q?.lives&&this.lying&&/^(idle|walk|ready|watch|rest)$/.test(w))return;if(w==='idle'&&!this.hunts){this.word=w;this.foot=false;return this.r.play('post',{keep:true})}super.play(w,o)}
 gait(){if(this.r.clip!=='walk')this.r.play('walk')}
 hide(on=true){super.hide(on);this.hook.hide(on)}
}

class Row extends Bed{
 constructor(L,hooks){super(L,N);this.hooks=hooks}
 enter(w,prime){Herd.prototype.enter.call(this,w,prime);for(const c of this.L)w.own?.sea?.wake?.who?.push({o:c.root,hips:c.bones.Hips,L:['Left','Right'].map(s=>['Leg','Foot'].map(n=>({j:c.bones[s+n],r:.13})))});for(const h of this.hooks){w.join(h.b);w.own?.known?.(h.root);prime(w,h.root)}}
 begin(F,host){Herd.prototype.begin.call(this,F,host);this.place_=F.arena.w?.place;for(const r of this.L)r.ground=(x,z)=>(F.arena.y(x,z)??0)-(r.man?ss(r.man.deep)*SUNK:0);return this}
 body(i){const r=this.L[i],b=r.man=new Watchman(r,this.hooks[i],this);this.hooks[i].back();r.play('lie');return b}
 // the row they lie and stand in
 beds(P){const a=P.area,W=P.W,L=P.live,s=this.host?.start||this.F.arena.w?.place?.spots?.first;let f=a.rotationY??a.yaw;if(f===undefined)f=Array.isArray(s)?Math.atan2(s[0]-a.x,s[1]-a.z):0;P.row={x:a.x,z:a.z,f,s:Math.cos(f),c:-Math.sin(f),u:0,w:0,next:3,at:-1};P.settle=()=>{};L.forEach((q,i)=>{const o=(i-(L.length-1)/2)*N.row,x=a.x+P.row.s*o,z=a.z+P.row.c*o;q.n_=i;q.seat=[x,z];q.x=x;q.z=z;q.y=W.y(x,z)??q.y;q.face=f+pn()*.5;q.b.yaw=q.face;q.role='idle';q.sat=true;q.shift=1e9;q.b.r.play('lie',{from:R()})})}
 meets(q){super.meets(q);q.b.wait=0}

 /* ---- where they stand: one row, that turns no corner ---- */
 rows(P,dt){const o=P.row,h=P.W.hero,L=P.live.slice().sort((a,b)=>a.n_-b.n_),sx=Math.sin(o.f),sz=Math.cos(o.f),hx=h.x-o.x,hz=h.z-o.z,hunt=P.mode==='hunt',side=hx*o.s+hz*o.c,on=hx*sx+hz*sz,k=1-Math.exp(-dt*2.5);/* toward him, and a few steps along with him */o.u+=((hunt?cl(side,-N.along,N.along):0)-o.u)*k;o.w+=((hunt?Math.sign(on)*cl(Math.abs(on)-2.5,0,N.comes):0)-o.w)*k;L.forEach((q,i)=>{const d=(i-(L.length-1)/2)*N.row+o.u;q.b.post=[o.x+o.s*d+sx*o.w,o.z+o.c*d+sz*o.w]});if(hunt)this.round(P,L,dt)}
 // all is well, and all is well, and all is well
 round(P,L,dt){const o=P.row;if(L.length<2||P.all.some(q=>q.lives&&(q.state==='alert'||q.b.lying)))return;if(o.at<0){if(L.some(q=>q.state==='strike'))return;if((o.next-=dt)>0)return;o.at=0;o.t=0;o.next=some(N.round)}o.t-=dt;if(o.t>0)return;const q=P.all[o.at];o.t=q?.lives?.36:.60/* his place is empty: it waits for him */;if(q?.lives&&q.free&&!(q.b.goes))q.b.r.play('knock');if(++o.at>=P.all.length)o.at=-1}
 held(q,dt){const b=q.b,S=q.state,P=q.pack,hunt=P?.mode==='hunt';if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up'||S==='strike')return null;if(S==='alert'||hunt&&b.lying)return this.wakes(q,dt);
  const to=hunt?b.post:q.seat;if(!to)return null;const ex=to[0]-q.x,ez=to[1]-q.z,e=hyp(ex,ez),far=e>(b.goes?.10:.34),h=q.W.hero;
  if(!hunt&&!far){/* they lie down again where they lay */b.goes=false;q.state='stay';q.speed=0;if(b.deep>=1)return[0,0];if(!(b.deep>0)){const f=turn(P.row.f,q.face);if(Math.abs(f)>.25){q.face+=cl(f,-N.turns*dt,N.turns*dt);return[0,0]}b.foot=false;b.word='lie';b.r.play('lies_down');this.say('sinks',q)}b.deep=Math.min(1,Math.max(b.deep,.001)+dt/1.9);return[0,0]}
  if(b.lying&&!hunt){b.deep=0;b.r.play('rise',{from:.5})}
  const a=Math.atan2(ex,ez),top=this.deep_(q.x,q.z)>.05?N.wades:N.land,want=far?top*cl(e/.5,.35,1):0;q.speed+=cl(want-q.speed,-5*dt,5*dt);const was=b.goes;b.goes=far;q.state=far?'go':'stay';const look=hunt?Math.atan2(h.x-q.x,h.z-q.z):far?a:P.row.f;q.face+=cl(turn(look,q.face),-N.turns*dt,N.turns*dt);if(was!==far||b.word!==(far?'walk':'idle'))b.play(far?'walk':'idle');b.wayA=far?a:b.wayA??a;return[Math.sin(b.wayA)*q.speed*dt,Math.cos(b.wayA)*q.speed*dt]}
 // one after the other, and the water runs off them
 wakes(q,dt){const b=q.b;if(!b.lying){if(q.state==='alert')q.free_();return[0,0]}if(!b.gets){if((b.wait-=dt)>0)return[0,0];b.gets=1e-3;b.r.play('rise');this.say('digs',q)}b.gets+=dt;const u=b.gets/N.rises;b.deep=Math.max(.021,1-u/.45);if(u<.9&&R()<dt*(u<.5?34:14))this.drips(q,u<.45?.25:.9,u<.5?1:.5);if(u>=1){b.deep=0;b.gets=0;b.goes=false;b.word='';b.pours=1.6;q.free_();b.play('idle')}else if(u>.55)q.face+=cl(turn(Math.atan2(q.W.hero.x-q.x,q.W.hero.z-q.z),q.face),-1.2*dt,1.2*dt);return[0,0]}
 drips(q,up,k){const g=this.F.fx?.g,y=this.F.arena.y(q.x,q.z)??q.y,d=this.deep_(q.x,q.z),a=R()*TAU,r=.16+R()*.28,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r;if(g)g.puff(x,y+d+up*R()*1.3+.05,z,pn()*.15,-.3-R()*.8,pn()*.15,.35+R()*.25,.015+R()*.03*k,.45,WHITE);if(R()<.4*k&&d>.03)this.wake?.drop(x,z,.14,.02*k,.5)}

 /* ---- what one hears and sees of them ---- */
 told(n,q,e,v){const b=q?.b;if(n==='calls'){const L=q.pack.live.slice().sort((a,c)=>a.n_-c.n_),h=q.W.hero,near=(p)=>p?hyp(p.x-h.x,p.z-h.z):99;if(near(L[0])>near(L.at(-1)))L.reverse();L.forEach((o,i)=>{o.b.wait=.1+i*N.wakes});for(const o of L)o.cool=Math.max(o.cool,N.rises+L.length*N.wakes*.6);q.pack.row.next=.4;q.pack.row.at=-1;this.say(n,q,e);return}if(n==='steps'||n==='alert')return;
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1],p=e.p||e.b.p||[q.x,q.y+1.1,q.z],g=this.F.fx?.g;if(!e.iced&&!q.iced&&g)for(let i=0;i<16;i++)g.puff(p[0]+pn()*.12,p[1]+pn()*.2,p[2]+pn()*.12,w[0]*(1+R()*2.4)+pn(),.4+R()*1.6,w[1]*(1+R()*2.4)+pn(),.35+R()*.3,.02+R()*.05,.5,WHITE);b.deep=Math.min(b.deep,.0);b.gets=0;if(!e.dies)b.r.hit(w[0],w[1],cl(.5+(P?.metres||0)*.3,.5,1.4))}
  if(n==='draws')b.goes=false;if(n==='lands'){if(b.air)b.lands();this.splash(q.x,q.z,.6,14,cl((e.v||3)/6,.4,1))}this.say(n,q,e)}
 say(n,q,d={}){(q.voice||this.voice)?.hear(n,{id:q.id,x:q.x,z:q.z,wet:this.deep_(d.x??q.x,d.z??q.z)>.03,...d})}
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const at={x:d.x,z:d.z};if(n==='step'){if(b.lying)return;this.say('steps',q,at);if(this.deep_(d.x,d.z)>.03)this.wake?.drop(d.x,d.z,.2,.02,.5);else if(far<16)this.w?.trail?.press(d.x,d.z,.09,.5)}else if(n==='knock'){const h=b.hook.root.position;this.say('knock',q,{x:h.x,z:h.z});this.wake?.drop(h.x,h.z,.16,.035,.7);const g=this.F.fx?.g,y=this.F.arena.y(h.x,h.z);if(g&&y!==null)for(let i=0;i<5;i++)g.puff(h.x,y+this.deep_(h.x,h.z)+.03,h.z,pn()*.6,.5+R()*.8,pn()*.6,.3,.02+R()*.02,.4,WHITE)}else if(n==='body_down'||n==='knees'){this.say('body',q,at);this.splash(d.x,d.z,.5,10,n==='knees'?.4:.8)}}
 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q)this.meets(q);for(const P of new Set(beasts.map(q=>q.pack)))if(P){if(!P.row){this.beds(P);for(const b of P.live)b.b.place(b.x,b.y,b.z,b.face)}if(dt>0)this.rows(P,dt)}
  for(const q of beasts){const b=q.b;/* who lies there no weapon finds */q.stands=q.lives&&!(b.deep>.9);if(!q.lives){b.deep=Math.max(0,b.deep-dt*5)}else if(/^(fly|down|hurt)$/.test(q.state)||q.caught>0)b.deep=0;if(b.pours>0&&dt>0){b.pours-=dt;if(R()<dt*22*b.pours)this.drips(q,.8,.5)}}
  Herd.prototype.step.call(this,dt,raw,beasts)}
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now,b=q.b;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.t>=A.wind+A.strike)continue;if(A.name==='thrust'){if(q.t<A.wind||!b.from)b.from=[q.x,q.z];L.push([b,{soft:true,x:b.from[0],y:q.y,z:b.from[1],face:q.face,half:A.half,r:.4,R:A.length,p:cl(q.t/A.wind)}])}else L.push([b,{soft:true,x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)}])}give(this.F.fx,'watchman',L,raw)}
}
export default{...WATCHMAN,
 async load({ctx,n}){const [{create},{prime},{Sound},DOES]=await Promise.all([import('./hauler.js'),import('./fight-fx.js'),import('./watchman-own-snd.js'),import('./watchman-clips.js')]),L=[],S=[];for(let i=0;i<n;i++){L.push(await create({assets:ctx.assets,seed:i+81,kind:'watchman',does:DOES}));S.push(await WatchHook.make(ctx.assets))}const H=new Row(L,S);
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
