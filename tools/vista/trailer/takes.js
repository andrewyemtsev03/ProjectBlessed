// THE TAKES. Each is one run of the game in one place: query (the page), lead (seconds lived through before the film), secs, make (who stands where), auto (what he does), cam (a free camera; left out: the game's own), hud (the glass is filmed as well). shoot.mjs films one, cut.mjs cuts them.
{const picture=(name,to,sec,o={})=>{let a;return t=>{a??=(()=>{const v=VISTA.place.views[name];return{pos:v.pos,at:v.target,fov:v.fov}})();return SET.push(a,{pos:SET.mix(a.pos,a.at,to),at:a.at,fov:a.fov},sec,o)(t)}};
TAKES.e_choir={query:'enemy=lady&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_court={query:'enemy=pack&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_field={query:'enemy=serpent&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_glass={query:'enemy=door&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_ossuary={query:'enemy=hand&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_ringers={query:'enemy=bellwraith&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_sundial={query:'enemy=scorpion&demo=1',lead:2,secs:4,cam:picture('picture',.25,5)};
TAKES.e_shrine={query:'enemy=dead&demo=1',lead:2,secs:4,cam:SET.push({pos:[-3.2,1.6,-1.2],at:[-8.2,1.0,-5.6],fov:46},{pos:[-4.2,1.8,-2.2],at:[-8.2,1.2,-5.6],fov:46},5)};


const Y=SET.push?0:0,demo='&demo=1';void Y;
/* ---- the shore ---- */
TAKES.s_gate={query:'roam=shore&demo=1&packs=0&lone=0&chests=0',lead:2,secs:5,make(F,S){S.put(-2.6,4.2,Math.PI+.1)},cam:SET.push({pos:[1.5,1.1,15.5],at:[-1.5,3.4,-8],fov:46},{pos:[.4,1.5,10.5],at:[-1.6,3.9,-8],fov:46},5.5),auto:(F,t)=>t>1.0?[-.05,-.5]:[0,0]};
TAKES.s_beach={query:'roam=shore&demo=1&lone=0&chests=0',lead:2,secs:5,make(F,S){S.put(-86,2.5,1.6)},cam:SET.push({pos:[-92,2.2,7],at:[-60,2.2,-2],fov:44},{pos:[-88,2.8,6.5],at:[-58,2.4,-2],fov:44},5.5),auto:(F,t)=>{F.shift=true;return[1,.05]}};
TAKES.s_pack={query:'roam=shore&demo=1&lone=0&chests=0',lead:5,secs:9,hud:1,make(F,S){S.arm('torch','longsword');S.put(-58,3,1.6);S.b=S.brawl({hands:'rrl',gap:.48})},auto:(F,t,S)=>{F.shift=t<-2.5;return S.b(F,t)}};
TAKES.s_packlow={query:'roam=shore&demo=1&lone=0&chests=0',lead:5,secs:9,make:TAKES.s_pack.make,auto:TAKES.s_pack.auto,cam:null};
TAKES.s_rex={query:'roam=shore&one=tyrant&packs=0&chests=0&demo=1',lead:2,secs:6,make(F,S){const m=S.m=S.great(-26,0,1.9);S.arm('torch','longsword');S.put(-16,3.6,-1.9)},cam:null,auto:(F,t,S)=>{const f=S.m.f;S.at(t,.3,'roar',()=>S.m.begin('roar'));S.at(t,3.0,'bite',()=>{S.m.begin('bite')});S.at(t,3.72,'away',()=>S.roll());return t>3.68&&t<4.1?[.2,1]:[0,0]}};
/* ---- the shrine ---- */
TAKES.d_open={query:'enemy=dead&demo=1',lead:3,secs:6,make(F,S){S.arm('torch','longsword');S.put(6.2,3.7,4.2)},cam:SET.push({pos:[10.2,1.2,8.4],at:[1,1.3,.2],fov:40},{pos:[8.6,1.5,6.9],at:[1,1.4,.2],fov:40},7)};
TAKES.d_sword={query:'enemy=dead&demo=1',lead:6,secs:8,make(F,S){S.arm('torch','longsword');S.put(-3.6,-2.6,-2);S.b=S.brawl({hands:'rrl',gap:.55,from:-1})},auto:(F,t,S)=>{if(t<-.8){F.safe=9;const b=S.near(F.him.targets());if(b)S.aim(b.x,b.z);return[0,0]}return S.b(F,t)},cam:null};
/* ---- the great ones ---- */
TAKES.g_bell={query:'enemy=bellwraith&demo=1',lead:5,secs:10,make(F,S){S.arm('torch','longsword');S.b=BOTS.fighter()},auto:(F,t,S)=>S.b(F),cam:null};
TAKES.g_lady={query:'enemy=lady&demo=1',lead:6,secs:10,make(F,S){S.arm('torch','longsword');S.b=BOTS.pilgrim()},auto:(F,t,S)=>S.b(F),cam:null};
TAKES.g_wheels={query:'enemy=pack&demo=1',lead:6,secs:10,make(F,S){S.arm('torch','longsword');S.b=S.brawl({hands:'rl',gap:.5})},auto:(F,t,S)=>S.b(F,t),cam:null};
TAKES.g_door={query:'enemy=door&demo=1',lead:7,secs:10,make(F,S){S.arm('torch','longsword');S.b=BOTS.knocker()},auto:(F,t,S)=>S.b(F),cam:null};
TAKES.g_beast={query:'enemy=scorpion&demo=1',lead:4,secs:10,make(F,S){S.arm('torch','longsword');S.b=S.brawl({hands:'rl',gap:.5})},auto:(F,t,S)=>S.b(F,t),cam:null};
TAKES.g_serpent={query:'enemy=serpent&demo=1',scripts:['../fight/serpent-bot.js'],lead:3,secs:10,make(F,S){S.arm('torch','longsword');const M=F.him;SNAKE.at(-.6,9);delete M.hunt.ground;M.wait=.8;S.b=SNAKE.hunter({miss:0})},auto:(F,t,S)=>S.b(F),cam:null};
if(SET.chase){const foe=F=>F.him.f||F.f;
TAKES.s_packlow.cam=SET.chase({pitch:20,dist:8,yaw:25});TAKES.s_rex.cam=(t,F)=>{const f=SET.m.f;return{pos:[-12.5-.15*t,1.6,8.2],at:[-22,2.6,1],fov:44}};
TAKES.d_sword.cam=SET.chase({pitch:22,dist:7.5});
for(const [n,o] of Object.entries({g_bell:{dist:10,pitch:12,yaw:-18,up:1.6},g_lady:{dist:11,up:1.5,yaw:35,pitch:16},g_wheels:{dist:9},g_door:{dist:13,up:2},g_beast:{dist:12},g_serpent:{dist:14,pitch:18,up:1}}))TAKES[n].cam=SET.chase({whom:F=>F.f,k:.4,pitch:22,...o})}

/* ---- weapons and relics ---- */
// he waits for them, unhurt, and looks at the nearest
const wait=(F,S)=>{F.safe=9;const b=S.near(F.him.targets());if(b)S.aim(b.x,b.z);return b};
// what he does at which second: do([[t,name,f],..])
const does=(list,walk)=>(F,t,S)=>{const b=wait(F,S);for(const [s,n,f] of list)S.at(t,s,n,()=>{f(F,S,b);S.note(n)});return walk?.(F,t,S,b)||[0,0]};
const near=(F,t,S,b,d=1.6)=>b&&S.d(b)>d?S.to(b.x,b.z):[0,0];
TAKES.w_storm={query:"enemy=dead&demo=1&hold=mjolnir",lead:6,secs:8,make(F,S){S.put(-3.9,-2.7,-2)},auto:does([[-1.9,"hold",(F,S)=>S.down("l")],[.1,"let go",(F,S)=>S.up("l")],[1.0,"2",(F,S)=>S.click("l")],[1.9,"3",(F,S)=>S.click("l")],[3.6,"throw",(F,S)=>S.click("r")],[4.9,"call",(F,S)=>S.click("r")]])};
TAKES.w_maw={query:"roam=shore&demo=1&lone=0&chests=0&hold=pistol",lead:3.2,secs:6,make(F,S){S.arm("longsword","pistol");S.put(-59,2.2,1.6)},auto:(F,t,S)=>{const b=wait(F,S);F.hp=100;S.at(t,.2,"shot",()=>S.click("r"));S.at(t,1.9,"shot2",()=>S.click("r"));S.at(t,3.6,"shot3",()=>S.click("r"));return t<-1.3?S.to(-49,.5):[0,0]}};
TAKES.w_hook={query:"roam=shore&demo=1&lone=0&chests=0&hold=widowhook",lead:3.4,secs:6,make(F,S){S.put(-56.5,2.2,1.6)},auto:(F,t,S)=>{const b=wait(F,S);S.at(t,.3,"dash",()=>S.click("r"));S.at(t,1.4,"swing",()=>S.click("l"));S.at(t,2.2,"swing2",()=>S.click("l"));S.at(t,2.9,"swing3",()=>S.click("l"));S.at(t,3.8,"dash2",()=>S.click("r"));return t<-.4?S.to(-50.5,.8):[0,0]}};
TAKES.w_bone={query:"enemy=pack&demo=1",lead:6,secs:8,make(F,S){S.arm(null,"longsword");S.relic("giants_bone");S.b=S.brawl({hands:"lr",gap:1.1,reach:2.6,from:1.7})},auto:(F,t,S)=>{S.at(t,0,"bone",()=>ARMS.skills.use());return t<0?(wait(F,S),[0,0]):S.b(F,t)}};
TAKES.w_freeze={query:"enemy=dead&demo=1",lead:6.5,secs:6,make(F,S){S.arm("torch","longsword");S.relic("frost_bind");S.put(-3.9,-2.7,-2);S.b=S.brawl({hands:"r",gap:.5,from:1.5})},auto:(F,t,S)=>{S.at(t,.1,"frost",()=>{wait(F,S);ARMS.skills.use()});return t<1.5?(wait(F,S),[0,0]):S.b(F,t)}};
TAKES.w_thorn={query:"roam=shore&demo=1&lone=0&chests=0&hold=thornblade",lead:3.6,secs:6,make(F,S){S.put(-56.5,2.2,1.6)},auto:(F,t,S)=>{const b=wait(F,S);S.at(t,-.9,"hold",()=>S.down("l"));S.at(t,1.1,"let go",()=>S.up("l"));return t<-1?S.to(-50,.6):[0,0]}};
TAKES.w_chest={query:"chest=fresh&enemy=dead",lead:2,secs:7,make(F,S){F.reset([9.75,6.95,Math.atan2(.63,-1.33)])},auto:(F,t,S)=>{S.at(t,.2,"open",()=>S.key("KeyE"));return[0,0]}};
/* ---- more of the shore ---- */
TAKES.s_flyers={query:"roam=shore&demo=1&lone=0&chests=0",lead:2.5,secs:8,make(F,S){S.arm("torch","longsword");S.put(1,8,2.9);S.b=S.brawl({hands:"rrl",gap:.5,far:16})},auto:(F,t,S)=>S.b(F,t)};
TAKES.s_stalk={query:"roam=shore&demo=1&lone=0&chests=0",lead:3,secs:8,make(F,S){S.arm("torch","longsword");S.put(22,8,1.2);S.b=S.brawl({hands:"rrl",gap:.5,far:20})},auto:(F,t,S)=>S.b(F,t)};
TAKES.s_club={query:"roam=shore&one=clubtail&packs=0&chests=0&demo=1",lead:2,secs:6,make(F,S){const m=S.m=S.great(-24,1,-1.1);S.arm("torch","longsword");const [x,z]=m.at({ahead:-5,side:.4});S.put(x,z,Math.atan2(-24-x,1-z))},auto:(F,t,S)=>{S.aim(S.m.f.x,S.m.f.z);S.at(t,-.25,"behind",()=>{const [x,z]=S.m.at({ahead:-4.6,side:.3});S.put(x,z,Math.atan2(S.m.f.x-x,S.m.f.z-z))});S.at(t,.1,"hammer",()=>S.m.begin("hammer"));S.at(t,1.02,"away",()=>{S.roll();S.way=[Math.cos(S.m.f.face),-Math.sin(S.m.f.face)]});if(t>1&&t<1.5)return S.way;if(t>2)return S.sb??=null,[0,0];return[0,0]}};
TAKES.s_run={query:"roam=shore&one=tyrant&packs=0&chests=0&demo=1",lead:1.6,secs:6,make(F,S){const m=S.m=S.great(-34,1,1.45);S.arm("torch","longsword");S.put(-18,2.6,-1.6)},auto:(F,t,S)=>{const f=S.m.f;S.aim(f.x,f.z);S.at(t,.1,"run",()=>S.m.begin("run"));S.at(t,1.72,"away",()=>S.roll());return t>1.68&&t<2.2?[.1,1]:t>2.9?[0,0]:[0,0]}};
if(SET.chase){const C=SET.chase,N=F=>F.him.targets&&SET.near(F.him.targets());
TAKES.w_storm.cam=C({pitch:16,dist:6.5,yaw:8,fov:42,creep:.1});TAKES.w_maw.cam=C({pitch:17,dist:6.4,yaw:-25,fov:44});TAKES.w_hook.cam=C({pitch:20,dist:8,yaw:-20,fov:44,lag:5});TAKES.w_bone.cam=C({pitch:17,dist:7,yaw:10,fov:42});
TAKES.w_freeze.cam=C({pitch:17,dist:6.5,yaw:8,fov:42});TAKES.w_thorn.cam=C({pitch:15,dist:6.5,yaw:-15,fov:44});TAKES.w_chest.cam=SET.push({pos:[12.6,-1.0,10.6],at:[10.1,-1.55,5.9],fov:38},{pos:[11.9,-.9,9.6],at:[10.2,-1.5,5.8],fov:38},7);
TAKES.s_flyers.cam=C({pitch:12,dist:9,yaw:20,lift:2.2,fov:48});TAKES.s_stalk.cam=C({pitch:16,dist:8,yaw:0,fov:46});
TAKES.s_club.cam=(t,F)=>{const f=SET.m.f,c=SET.cp=t<-.1||!SET.cp?(()=>{const p=F.pos,a=p.x-f.x,b=p.z-f.z,l=Math.hypot(a,b),u=a/l,v=b/l,g=v*.5-u>0?1:1;void g;const P=[p.x+u*4.6+v*2.6,0,p.z+v*4.6-u*2.6],y=(F.arena.y(P[0],P[2])??0);return{pos:[P[0],y+1.0,P[2]],at:[(p.x+f.x)/2,y+1.9,(p.z+f.z)/2]}})():SET.cp;return{...c,fov:54}};
TAKES.s_run.cam=(t,F)=>({pos:[-12.2,1.25,5.6+.1*t],at:[-20,2.5,1.9],fov:42});
TAKES.s_rex.cam=(t,F)=>({pos:[-9.5-.2*t,1.3,8.6],at:[-20.5,3.6,1.4],fov:46})}

/* ---- new since 1 January: the great scythe, the Fate gun, two of the same ---- */
const crowd=(L,walk)=>(F,t,S)=>{const b=wait(F,S);for(const [s,n,f] of L)S.at(t,s,n+s,()=>{f(S);S.note(n)});return t<walk?S.to(-49.5,.6):[0,0]},shore="roam=shore&demo=1&lone=0&chests=0",Lc=[ "click",S=>S.click("l")],Rc=["right",S=>S.click("r")],hold=(h,a,b)=>[[a,"down",S=>S.down(h)],[b,"up",S=>S.up(h)]];
TAKES.w_reap={query:shore+"&hold=harvester",lead:3.6,secs:7,make(F,S){S.put(-57,2.2,1.6)},auto:crowd([[.1,...Lc],[1.3,...Lc],[2.5,...Lc],[4.3,...Rc]],-.5)};
TAKES.w_reapd={query:"enemy=dead&demo=1&hold=harvester",lead:6.5,secs:7,make(F,S){S.put(-3.9,-2.7,-2)},auto:does([[.1,"1",(F,S)=>S.click("l")],[1.3,"2",(F,S)=>S.click("l")],[2.5,"3",(F,S)=>S.click("l")],[4.3,"r",(F,S)=>S.click("r")]])};
TAKES.w_fate={query:shore,lead:3.4,secs:6,make(F,S){S.arm("longsword","fategun");S.put(-59,2.2,1.6)},auto:(F,t,S)=>{F.hp=100;return crowd([[.2,...Rc],[1.7,...Rc],[3.2,...Rc]],-1.2)(F,t,S)}};
TAKES.p_swords={query:"enemy=dead&demo=1",lead:6.5,secs:7,make(F,S){S.arm("longsword","longsword");S.put(-3.9,-2.7,-2)},auto:does([...hold("l",.1,.9),...hold("r",2.4,3.2),...hold("l",4.6,5.4)].map(([a,n,f])=>[a,n+a,(F,S)=>f(S)]))};
TAKES.p_swordsb={query:shore,lead:3.4,secs:7,make(F,S){S.arm("longsword","longsword");S.put(-57,2.2,1.6)},auto:crowd([...hold("r",.1,.9),...hold("l",2.2,3),...hold("r",4.4,5.2)],-.4)};
TAKES.p_torch={query:"enemy=dead&demo=1",lead:6.5,secs:7,make(F,S){S.arm("torch","torch");S.put(-3.9,-2.7,-2)},auto:does([...hold("l",.1,.9),...hold("r",2.4,3.2),...hold("l",4.6,5.4)].map(([a,n,f])=>[a,n+a,(F,S)=>f(S)]))};
TAKES.p_guns={query:shore,lead:3.4,secs:7,make(F,S){S.arm("pistol","pistol");S.put(-57,2.2,1.6)},auto:(F,t,S)=>{F.hp=100;S.cr??=crowd([...hold("r",.1,.9),...hold("l",2.3,3.1),...hold("r",4.5,5.3)],-.4);return S.cr(F,t,S)}};
TAKES.p_dag={query:"enemy=dead&demo=1",lead:6.5,secs:7,make(F,S){S.arm("dagger","dagger");S.put(-3.9,-2.7,-2)},auto:does([...hold("l",.1,.9),...hold("r",2.6,3.4),...hold("r",4.6,5.4)].map(([a,n,f])=>[a,n+a,(F,S)=>f(S)]))};
/* the Tyrant ploughs, and swings his tail */
TAKES.s_plough={query:"roam=shore&one=tyrant&packs=0&chests=0&demo=1",lead:1.6,secs:5,make(F,S){S.m=S.great(-30,1,1.45);S.arm("torch","longsword");S.put(-19,2.4,-1.6)},auto:(F,t,S)=>{const f=S.m.f;S.aim(f.x,f.z);S.at(t,.1,"plough",()=>S.m.begin("plough"));S.at(t,1.0,"away",()=>S.roll());return t>.96&&t<1.5?[0,1]:[0,0]}};
TAKES.s_tail={query:"roam=shore&one=tyrant&packs=0&chests=0&demo=1",lead:1.6,secs:4,make(F,S){S.m=S.great(-24,1,-1.45);S.arm("torch","longsword");S.put(-18,1.6,-1.6)},auto:(F,t,S)=>{const f=S.m.f;S.aim(f.x,f.z);S.at(t,.1,"tail",()=>S.m.begin("tail"));return[0,0]}};
if(SET.chase){const C=SET.chase,b={pitch:16,dist:7,yaw:-20,fov:44,lag:5};TAKES.w_reap.cam=C({...b,dist:8.5,pitch:15});TAKES.w_reapd.cam=C({...b,dist:8.5,yaw:8});TAKES.w_fate.cam=C({...b,yaw:-25});for(const k of ["p_swords","p_torch","p_dag"])TAKES[k].cam=C({...b,yaw:8,dist:6.2,fov:42});TAKES.p_swordsb.cam=C({...b});TAKES.p_guns.cam=C({...b,dist:7.5});
TAKES.s_plough.cam=(t,F)=>({pos:[-13.2,1.2,7.6+.1*t],at:[-20.5,2.3,1.4],fov:46});TAKES.s_tail.cam=(t,F)=>({pos:[-13.6,1.4,8.2],at:[-20.5,2.6,1],fov:48})}

/* ---- second round, on the main of 2 January ---- */
TAKES.g_bell2={...TAKES.g_bell};TAKES.g_wheel={query:"enemy=wheel&demo=1",lead:5,secs:8,make(F,S){S.arm("torch","longsword");S.b=S.brawl({hands:"rl",gap:.55})},auto:(F,t,S)=>S.b(F,t)};
TAKES.g_serpent2={...TAKES.g_serpent,secs:8};TAKES.s_hud={...TAKES.s_pack,lead:3.6,secs:3.6,cam:undefined};
if(SET.chase){const C=SET.chase;TAKES.g_bell2.cam=C({whom:F=>F.f,k:.45,dist:7,pitch:9,yaw:24,up:1.2,fov:44});TAKES.g_wheel.cam=C({whom:F=>F.f,k:.4,dist:8.5,pitch:13,yaw:-15,up:1.4,fov:44});
TAKES.g_serpent2.cam=C({whom:F=>{const L=F.him.s?.heads;return L?.length?SET.near([...L].map(h=>h.pos)):F.f},k:.45,dist:9.5,pitch:11,yaw:-34,up:.6,fov:46,lag:3})}
}
