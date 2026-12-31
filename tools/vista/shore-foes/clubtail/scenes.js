// What is filmed: scenes of the set (set.js). Each: n beasts, make(Y) puts everybody in place, scene(t) what happens when, cam(t) the shots. The same dice every time, so a film can be made in pieces.
// The lagoon: the sundial's flat floor under a metre of water, the dune south-east of it is the beach. The dry sand: round SET.O.
(()=>{const D=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,F=()=>FIGHT,H=()=>FIGHT.pos,X=v=>SET.O[0]+v,Z=v=>SET.O[1]+v;
/* the hero is led with the player's own keys: a way, a roll, a stroke */const lead=()=>{const L={to:null,v:1,at:null,turn:.12};FIGHT.auto=G=>{const p=G.pos;G.shift=false;if(L.at)G.aim.set(L.at.x,1,L.at.z);if(!L.to)return[0,0];const x=L.to[0]-p.x,z=L.to[1]-p.z,d=Math.hypot(x,z);if(d<.15){L.to=null;return[0,0]}const k=L.v*Math.min(1,d/.5+.2);return[x/d*k,z/d*k]};L.cut=()=>{ARMS.hands.press('r');L.up=3};L.roll=(x,z)=>{FIGHT.want=[x,z];FIGHT.begin('dodge')};
 L.tick=()=>{if(L.up&&--L.up===0)ARMS.hands.release('r');if(L.at&&!L.to&&FIGHT.state==='free'){const p=H(),a=Math.atan2(L.at.x-p.x,L.at.z-p.z),e=Math.atan2(Math.sin(a-F().face),Math.cos(a-F().face));F().face+=e*L.turn}};return L};
const at=list=>{const L=list.map(([t,f])=>({t,f})).sort((a,b)=>a.t-b.t);return t=>{while(L.length&&t>=L[0].t-1e-6)L.shift().f()}},shots=list=>t=>{let s=list[0];for(const q of list)if(t>=q[0]-1e-6)s=q;return s[1]?.(t-s[0])??null},hero=()=>({x:H().x,y:H().y,z:H().z});
const V=(...a)=>SET.view(...a),C=(...a)=>SET.close(...a),beside=(q,yaw,pit,d,f,h,lead=0)=>C(q.x+Math.sin(q.yaw)*lead,q.z+Math.cos(q.yaw)*lead,q.yaw/D+yaw,pit,d,f,h);
window.SCENES={
 stand:{n:1,len:60,async make(Y){Y.A[0].put(Y.O[0],Y.O[1],90)},scene(){},cam(){return null}},
 // grazing, drinking, noticing him, the warning beside him, walking and turning
 life:{n:1,len:52,async make(Y){const [a]=Y.A,h=this.h=lead();Y.hero(X(14),Z(9),-120);a.put(X(-1),Z(0),70,'graze');
   this.go=at([[8,()=>{Y.water=.82;Y.hero(30,20,0);a.put(17.9,5.5,-112,'drink')}],
    /* he comes; it hears him, looks, and turns to him */[16,()=>{Y.water=null;a.put(X(-2),Z(0),35,'graze',1.2);Y.hero(X(13),Z(-1),-90);h.to=[X(6.4),Z(-1.4)];h.v=.45;h.at=a}],[17.9,()=>{a.watch=hero;a.play('idle')}],[19.7,()=>a.go(function*(){yield*this.turnTo(this.to(H().x,H().z));this.play('idle')})],
    /* too near: it turns its back on him and shows him what he would get */[23.6,()=>{a.put(X(0),Z(0),-78,'idle');a.watch=hero;Y.hero(X(5.1),Z(1.5),-105);a.go(function*(){yield*this.wait(.7);this.g={tail:this.behind(H())+(-.42)};yield*this.say('warn');this.g={};this.play('idle')})}],[25.3,()=>{h.to=[X(6.8),Z(2.2)];h.v=.5}],
    [28.4,()=>{a.put(X(0),Z(0),-78,'idle');a.watch=hero;Y.hero(X(5.4),Z(2.4),-105);h.to=null;a.go(function*(){yield*this.wait(.6);this.g={tail:-.22};yield*this.say('warn');this.g={};this.play('idle')})}],
    [32,()=>{Y.hero(X(16),Z(9),-120);a.watch=null;h.at=null;a.put(X(-9),Z(-1),88,'idle');a.go(function*(){yield*this.wait(.5);yield*this.way(X(9),Z(0),1.7);this.play('idle')})}],
    [44,()=>{a.put(X(0),Z(0),60,'idle');a.go(function*(){yield*this.wait(.4);yield*this.turnTo(this.yaw+1.9);this.play('idle');yield*this.wait(1.2);yield*this.turnTo(this.yaw-1.9);this.play('idle')})}]])},
  scene(t){this.h.tick();this.go(t)},
  shots(){const a=SET.A[0];return shots([[0,()=>V(X(0),Z(1),20)],[3.6,t=>beside(a,38+t,8,8.6,30,.8,2)],[8,()=>V(16.6,5.0,52)],[11.6,t=>beside(a,64-t,8,9,31,.7,1.6)],[16,()=>V(X(1.8),Z(0),0)],[19.6,()=>V(X(1.6),Z(-.2),0)],[23.6,()=>V(X(2.2),Z(.4),0)],[28.4,t=>C(X(1.4),Z(.3),32,9,13.5,33,1.3)],
   [32,()=>V(X(-4),Z(0),0)],[36.2,()=>beside(a,-78,6,12.5,32,1.25,-1)],[40.4,()=>beside(a,-22,9,12.5,31,1.2,0)],[44,()=>V(X(0),Z(.4),0)],[48,()=>C(X(0),Z(0),20,14,14,33,1.1)]])}},
 // every blow at its real time, as the player sees it, then near; the shell, the sword, its weak end, its death
 attacks:{n:1,len:76,async make(Y){const [a]=Y.A,h=this.h=lead();h.at=a;const place=(hx,hz,x,z,yaw,job,clip='idle')=>{Y.hero(X(hx),Z(hz),0);F().face=F().turn=F().hero.yaw=Math.atan2(X(x)-X(hx),Z(z)-Z(hz));a.put(X(x),Z(z),yaw,clip);a.met=null;a.takes=null;a.hp=2000;a.watch=hero;h.to=null;h.at=a;if(job)a.go(job)},then=function*(q){yield*this.wait(.4);yield*q;this.play('idle')},J=f=>function*(){yield*then.call(this,f.call(this))};
   this.go=at([
    [0,()=>place(4.6,1.4,0,0,-80,J(function(){return this.sweep(1,H())}))],[4,()=>place(6.0,-3.5,0,0,-90,J(function(){return this.sweep(-1,null)}))],
    [7.4,()=>place(5.4,.6,0,0,-90,J(function(){return this.hammer({x:H().x,z:H().z},H())}))],[8.75,()=>h.roll(.3,1)],[12.2,()=>place(7.6,1.5,0,0,-90,J(function(){return this.hammer({x:X(5.0),z:Z(-.4)},null)}))],
    [16.6,()=>place(-3.8,3.2,0,0,-70,J(function(){return this.circle(1,H())}))],[20.6,()=>place(-7.4,3.6,0,0,-90,J(function(){return this.circle(-1,null)}))],
    [24.8,()=>place(-7.0,.2,1.5,0,-90,J(function(){return this.shove(H())}))],[29,()=>place(-5.4,3.4,1.5,0,-90,J(function(){return this.shove(null)}))],
    [32.8,()=>place(-.4,2.7,0,0,-90,J(function(){return this.drop(-1,H())}))],[33.95,()=>h.roll(-.25,1)],[37,()=>place(-.6,-4.6,0,0,-90,J(function(){return this.drop(-1,null)}))],
    /* flat: the blade slides off */[41,()=>place(.9,2.5,0,0,-90,function*(){yield*this.wait(.3);yield*this.say('hunker_in',.6,{side:1});yield*this.say('hunker',2.8,{side:1});yield*this.say('hunker_out',.5,{side:1});this.play('idle')})],[42.6,()=>h.cut()],[43.5,()=>h.cut()],
    /* and where it is not horn */[46.4,()=>{place(2.6,2.2,0,0,-90);a.takes='sag'}],[46.9,()=>h.cut()],
    [50.4,()=>place(-5,3,0,0,-90,function*(){yield*this.wait(.2);yield*this.say('dazed',3.4);this.play('idle')})],
    [54.4,()=>{place(-4.6,3.2,0,0,-90)}],[55,()=>{a.hp=0;a.watch=null;a.play('die',{side:1})}],[60.4,()=>{place(-6,4.6,0,0,-90)}],[60.8,()=>{a.hp=0;a.watch=null;a.play('die',{side:-1})}]])},
  scene(t){this.h.tick();this.go(t)},
  shots(){const a=SET.A[0],g=(x,z)=>()=>V(X(x),Z(z),0),c=(x,z,...q)=>()=>C(X(x),Z(z),...q);return shots([[0,g(1.6,.2)],[4,c(1.6,0,-14,24,15,34,.9)],[7.4,g(1.6,.2)],[12.2,c(1.6,0,24,8,14.5,34,1.7)],[16.6,g(0,.2)],[20.6,c(0,0,20,20,17,35,.8)],[24.8,g(-2,.2)],[29,c(-1.8,0,-28,7,14,34,1.1)],[32.8,g(0,.8)],[37,c(-.2,1.6,-16,12,12,33,1)],[41,g(.4,.4)],[43.4,c(.6,.6,24,10,11.5,32,.9)],[46.4,g(.6,.4)],[48,c(.8,.2,30,9,12,33,1.1)],[50.4,c(-1.2,0,-34,9,11.5,32,1.2)],[54.4,g(0,.2)],[60.4,c(.6,0,28,10,14,33,.9)]])}},
 // as it was (left, --old) and as it is (right), led alike at the same moment
 compare:{n:2,old:[1],len:78,SEG:[[0,'grazing',-62],[11,'drinking',-62],[19,'at rest',-62],[29,'turning on the spot',-62],[36,'sweep, twice',-100],[42.5,'hammer, stuck, free',-100],[49,'full turn, dizzy',-62],[54.5,'on its side',-90],[59,'hunkered',-62],[65,'dazed',-62],[71,'held',-62],[77,'death',-90]],
  async make(Y){const h=this.h=lead();Y.hero(X(0),Z(24),180);h.at=null;const N=Y.A[0],O=Y.A[1],both=(yaw,job,clip='idle')=>{for(const [q,x] of [[O,-5.2],[N,5.2]]){q.hp=2000;q.watch=null;q.put(X(x),Z(0),yaw,clip);if(job)q.go(job)}},J={
    'grazing':y=>both(y,null,'graze'),'drinking':y=>both(y,null,'drink'),'at rest':y=>both(y,null),
    'turning on the spot':y=>both(y,function*(){yield*this.wait(.4);yield*this.turnTo(this.yaw+2.2);this.play('idle');yield*this.wait(.8);yield*this.turnTo(this.yaw-2.2);this.play('idle')}),
    'sweep, twice':y=>both(y,function*(){yield*this.wait(.4);yield*this.sweep(1,null);this.play('idle');yield*this.wait(.5);yield*this.sweep(-1,null);this.play('idle')}),
    'hammer, stuck, free':y=>both(y,function*(){yield*this.wait(.4);const b=this.yaw+Math.PI,at={x:this.x+Math.sin(b)*4.9,z:this.z+Math.cos(b)*4.9};this.g={at,tail:0};yield*this.say('hammer_wind');yield*this.say('hammer');this.g={stuck:at,tail:0};this.play('hammer_stuck');yield*this.wait(2.4);yield*this.say('hammer_free');this.g={};this.play('idle')}),
    'full turn, dizzy':y=>both(y,function*(){yield*this.wait(.4);yield*this.circle(1,null);this.play('idle')}),
    'on its side':y=>both(y,function*(){yield*this.wait(.3);yield*this.drop(-1,null);this.play('idle')}),
    'hunkered':y=>both(y,function*(){yield*this.wait(.3);yield*this.say('hunker_in',.6,{side:1});yield*this.say('hunker',4,{side:1});yield*this.say('hunker_out',.5,{side:1});this.play('idle')}),
    'dazed':y=>both(y,null,'dazed'),'held':y=>both(y,null,'held'),'death':y=>both(y,function*(){yield*this.wait(.4);this.hp=0;this.play('die',{side:1})})};
   this.go=at(this.SEG.map(([t,n,y])=>[t,()=>J[n](y)]))},
  scene(t){this.h.tick();this.go(t)},cam(){return C(X(0),Z(.2),0,22,19,35,.9)},
  label(x,t,w,h){let n='';for(const q of this.SEG)if(t>=q[0]-1e-6)n=q[1];const k=h/1080;x.font=`${30*k}px Georgia`;x.textAlign='center';const T=(s,X,Y)=>{x.fillStyle='rgba(0,0,0,.45)';const m=x.measureText(s).width/2+16*k;x.fillRect(X-m,Y-31*k,m*2,42*k);x.fillStyle='#f2e8d8';x.fillText(s,X,Y)};T('before',w*.26,h*.94);T('now',w*.74,h*.94);T(n,w*.5,h*.08)}},
 // its face, and what it does of itself, near
 near:{n:1,len:40,async make(Y){Y.hero(X(0),Z(24),180);const a=Y.A[0];a.put(X(0),Z(0),-62,'idle')},scene(t){const a=SET.A[0];if(t>20&&!this.g){this.g=1;a.play('graze')}},cam(){return C(X(-1.6),Z(.9),-22,10,9,32,1.3)}},
 // what it costs: alive, walking, warning and striking about him
 many:{n:1,len:60,async make(Y){const a=Y.A[0];Y.hero(X(0),Z(0),180);a.watch=hero;a.put(X(-5),Z(1),90);a.go(function*(){for(let k=0;;k++){yield*this.way(X(k%2?-5:5),Z(1.5),1.7);yield*this.say('warn');yield*this.sweep(k%2?1:-1,null)}})},scene(){},cam(){return null}}
};
for(const k in SCENES){const S=SCENES[k];if(S.shots){let f=null;S.cam=t=>(f??=S.shots())(t)}}
})();
