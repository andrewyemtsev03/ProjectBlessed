// What is filmed: scenes of the set (set.js). Each: n stalkers, make(Y) puts everybody in place, scene(t) what happens when, cam(t) the shots (null: the game's own camera on the hero), len seconds. The same dice every time, so a film can be made in pieces.
// The lagoon: the sundial's flat floor under a metre of water, the dune south-east of it is the beach. The dry sand: round SET.O.
(()=>{const D=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,F=()=>FIGHT,H=()=>FIGHT.pos,X=v=>SET.O[0]+v,Z=v=>SET.O[1]+v;
/* the hero is led with the player's own keys: a way, a roll, a stroke */const lead=()=>{const L={to:null,v:1,at:null,turn:.12};FIGHT.auto=G=>{const p=G.pos;G.shift=false;if(L.at)G.aim.set(L.at.x,1,L.at.z);if(!L.to)return[0,0];const x=L.to[0]-p.x,z=L.to[1]-p.z,d=Math.hypot(x,z);if(d<.15){L.to=null;return[0,0]}const k=L.v*Math.min(1,d/.5+.2);return[x/d*k,z/d*k]};L.cut=()=>{ARMS.hands.press('r');L.up=3};L.roll=(x,z)=>{FIGHT.want=[x,z];FIGHT.begin('dodge')};
 L.tick=()=>{if(L.up&&--L.up===0)ARMS.hands.release('r');if(L.at&&!L.to&&FIGHT.state==='free'){const p=H(),a=Math.atan2(L.at.x-p.x,L.at.z-p.z),e=Math.atan2(Math.sin(a-F().face),Math.cos(a-F().face));F().face+=e*L.turn}};return L};
const at=list=>{const L=list.map(([t,f])=>({t,f})).sort((a,b)=>a.t-b.t);return t=>{while(L.length&&t>=L[0].t-1e-6)L.shift().f()}},shots=list=>t=>{let s=list[0];for(const q of list)if(t>=q[0]-1e-6)s=q;return s[1]?.(t-s[0])??null},hero=()=>({x:H().x,y:H().y,z:H().z});
const V=(...a)=>SET.view(...a),C=(...a)=>SET.close(...a),on=(a,b,k)=>[mix(a.x,b.x,k),mix(a.z,b.z,k)];
window.SCENES={
 stand:{n:1,len:60,async make(Y){Y.A[0].put(Y.O[0],Y.O[1],90,'stand')},scene(){},cam(){return null}},
 // at home: on the beach, in the water, out of it; then on dry sand
 life:{n:5,len:58,async make(Y){const A=Y.A,h=this.h=lead();this.Y=Y;Y.water=1.0;Y.hero(24,9,-90);const [a,b,c,d,e]=A;
   a.put(15.4,15.0,-138,'bask');b.put(19.2,6.6,-160,'bask');c.put(22.3,2.0,-52,'bask');d.put(8.2,3.2,62,'float');e.put(5.2,10.8,100,'float');
   e.go(function*(){yield*this.wait(12.4);yield*this.way(12.5,10.6,2.4,{clip:'swim'});this.play('float')});
   this.go=at([
    [14.6,()=>{e.put(-9,9.5,95,'swim');e.go(function*(){yield*this.way(10.5,5.6,5.5,{clip:'swim',near:.6,ease:3});yield*this.wait(.25);yield*this.say('sink',3)})}],
    /* he comes down to the water. Somebody was there already */[17.2,()=>{Y.hero(20.6,7.2,-90);b.put(28,-20,0);h.to=[18.3,5.6];h.v=.42;h.at={x:12,z:3}}],[19.0,()=>{e.put(12.6,3.4,68,'sink');e.s.pose.t=.79;e.job=null}],
    [20.9,()=>{e.watch=hero;e.go(function*(){yield*this.say('rise',.9);yield*this.wait(.55);yield*this.say('hiss',1.2);yield*this.wait(.5);yield*this.way(15.6,4.4,1.6,{clip:'wade',near:.4});yield*this.way(17.0,5.0,1.2,{near:.5});this.play('stand')})}],[21.05,()=>{h.to=[20.9,6.4];h.v=.8}],
    /* dry sand */[31,()=>{Y.water=null;for(const q of A)q.watch=null;Y.hero(X(15),Z(9),-120);h.at=null;h.to=null;d.put(X(-8),Z(1),90,'walk');d.go(function*(){yield*this.way(X(14),Z(1.6),2.2,{near:.5});this.play('stand')});a.put(X(-10.5),Z(-7.6),84,'walk');a.go(function*(){yield*this.way(X(12),Z(-7.4),2.0,{near:.5});this.play('stand')});c.put(X(-5.5),Z(-3.4),94,'walk');c.go(function*(){yield*this.way(X(12),Z(-3.6),2.35,{near:.5});this.play('stand')});b.put(60,60,0);e.put(60,50,0)}],
    [40,()=>{Y.hero(X(9),Z(3.4),-100);h.at={x:X(0),z:Z(1)};d.put(X(-1.5),Z(1),40,'stand',.2);a.put(X(-7.5),Z(4.5),150,'stand',.6);c.put(X(-6),Z(-3.2),-160,'stand',.1);const see=(q,s)=>{q.go(function*(){yield*this.wait(s);this.watch=hero;yield*this.say('notice',.55);yield*this.turnTo(this.to(H().x,H().z),1.1);this.play('stand')})};see(d,1.0);see(a,1.35);see(c,1.8)}],
    [44.4,()=>d.go(function*(){yield*this.say('hiss',1.2);this.play('stand')})],
    [46.6,()=>{Y.hero(X(13),Z(3),-90);h.to=[X(24),Z(6)];h.v=1;for(const [q,x,z,s,v] of [[d,-9,1,0,3.4],[a,-6.6,-6.4,.25,3.3],[c,-11.5,-2.9,.4,3.5]]){q.put(X(x),Z(z),88,'stand');q.watch=hero;q.go(function*(){yield*this.wait(s);yield*this.way(X(16),Z(z*.9+1),v,{near:.6});this.play('stand')})}}]])},
  scene(t){this.h.tick();this.go(t)},
  cam:null,
  shots(){const A=SET.A,[a,b,c,d,e]=A,side=(q,yaw,pit,dist,f,h,lead=0)=>C(q.x+Math.sin(q.yaw)*lead,q.z+Math.cos(q.yaw)*lead,yaw,pit,dist,f,h);return shots([
   [0,()=>V(16,11.2,52)],[5.2,t=>C(14.2,13.6,-168+t*2,13,6.6,32,.75)],[9.4,t=>C(8.9,3.6,18-t*1.5,9,6.4,32,.28)],[13.4,()=>V(9,8,52)],[14.7,()=>V(6.5,7.5,52)],
   [18.6,()=>V(15.8,4.6,52)],[22.6,t=>C(14.2,4.0,20,10,7.4,32,.7)],[25.6,()=>V(16,5,52)],
   [31.1,t=>V(X(-3.4+t*2),Z(-2.8),20)],[35,()=>side(d,d.yaw/D-74,7,7.2,32,.85)],[40.05,()=>V(X(1),Z(1.4),20)],[43.6,()=>C(d.x+Math.sin(d.yaw)*1.4,d.z+Math.cos(d.yaw)*1.4,d.yaw/D-38,8,5.6,32,1.05)],[46.65,t=>V(X(-4+t*2.6),Z(-2.2),20)],[49.4,()=>side(d,d.yaw/D-76,7,7.4,32,.85,.3)]])}},
 // its blows beside the hero at their real times, first as the player sees them, then near; then the sword; then both deaths
 attacks:{n:1,len:50,async make(Y){const [a]=Y.A,h=this.h=lead();Y.hero(X(0),Z(0),-90);h.at=a;a.watch=hero;a.hits=function(n,t){const p=H();if(t<.02)this.met=false;if(this.met||this.harmless)return;const d=this.far(p.x,p.z),f=this.yaw+(n==='slap'?Math.PI:0),o=this.to(p.x,p.z)-f,off=Math.abs(Math.atan2(Math.sin(o),Math.cos(o)));if(n==='surge'?d*Math.cos(off)<2.9&&d*Math.sin(off)<.9&&off<1.2:t>=(n==='snap'?.08:.11)&&off<(n==='snap'?.6:1.2)&&d<(n==='snap'?4:3.6)){this.met=true;const w=n==='surge'?this.yaw:n==='slap'?this.to(p.x,p.z)-this.s.pose.side*.9:this.to(p.x,p.z);F().hp=100;F().wound(Math.sin(w),Math.cos(w),{big:n==='snap'?.5:.8,dmg:1,again:true,guard:false})}};
   const snaps=(x,z,near)=>function*(){yield*this.wait(near?.3:.5);if(!near)yield*this.way(X(x)+0,Z(z),2.2,{near:.25});yield*this.blow('snap',H(),near?-1:1);this.play('stand');yield*this.wait(.35);yield*this.blow('snap',H(),near?1:-1)};
   const place=(hx,hz,hy,x,z,yaw,clip='stand')=>{Y.hero(X(hx),Z(hz),hy);a.after=null;a.takes=null;a.put(X(x),Z(z),yaw,clip,.2);h.to=null};
   const strike=(t,takes,after)=>[t,()=>{a.takes=takes;a.after=after;h.cut()}];
   this.go=at([[0,()=>{place(0,0,-90,-5.2,.2,90);a.go(snaps(-3.45,.1,false))}],[5.2,()=>h.roll(.9,.35)],
    [7.2,()=>{place(0,0,-90,-3.5,0,90);a.go(snaps(0,0,true))}],[8.3,()=>{h.to=[X(-.2),Z(.1)];h.v=.5}],[10.0,()=>h.roll(1,-.2)],
    /* out of a crouch, along one line */[12.2,()=>{place(0,.2,-90,-6.2,-.2,88);a.go(function*(){yield*this.wait(.4);yield*this.blow('surge',H());this.play('stand')})}],[13.3,()=>h.roll(.15,1)],
    [16.4,()=>{place(.3,3.2,-120,-6.2,0,90);a.harmless=true;a.go(function*(){yield*this.wait(.4);yield*this.blow('surge',{x:X(1),z:Z(0)});this.play('stand')})}],
    /* whoever stands behind it */[20.2,()=>{a.harmless=false;place(-2.75,1.15,70,.2,0,90);a.go(function*(){yield*this.wait(.5);yield*this.blow('slap',H());this.play('stand');yield*this.turnTo(this.to(H().x,H().z),1.4)})}],
    [23.9,()=>{place(-2.85,1.1,68,0,0,90);a.go(function*(){yield*this.wait(.3);yield*this.blow('slap',H());this.play('stand')})}],
    /* the sword */[27,()=>place(0,.2,-125,-1.9,-1.25,90)],strike(27.7,'shoved'),strike(29.2,'shoved'),strike(31.0,'toppled',function*(){this.play('stand');yield*this.turnTo(this.to(H().x,H().z),1.3)}),
    [34.9,()=>place(0,.2,-125,-1.9,-1.25,90)],strike(35.5,'die'),
    [39.2,()=>{a.hp=170;place(3.4,.8,-100,-2.6,.1,90)}],[39.6,()=>{a.hp=0;a.play('die',{side:-1})}],
    [42.6,()=>{Y.water=1.0;a.hp=170;Y.hero(18.4,6.0,-90);h.at={x:12,z:3};a.put(11.6,3.4,65,'float');a.watch=hero}],[43.4,()=>{a.hp=0;a.watch=null;a.s.hit(-1,-.4,1);a.play('die_water',{side:1})}]])},
  scene(t){this.h.tick();this.go(t)},
  shots(){const a=SET.A[0],c=(...q)=>()=>C(X(q[0]),Z(q[1]),...q.slice(2));return shots([[0,()=>V(X(-1.2),Z(.2),0)],[7.2,c(-1.4,.1,-32,9,7.4,32,1.0)],[12.2,()=>V(X(-1.8),Z(.4),0)],[16.4,t=>C(X(-3.2+1.9*ss((t-1.2)/.8)),Z(0),-24,9,7.8,33,.8)],[20.2,()=>V(X(-1),Z(.2),0)],[23.9,c(-1.6,-.1,22,11,7.6,32,.9)],[27,()=>V(X(-1.8),Z(0),0)],[30.9,()=>C(a.x*.7+X(-1)*.3,a.z*.7+Z(-.6)*.3,18,14,9.8,33,.8)],[34.9,()=>V(X(-1.8),Z(0),0)],[39.2,c(-1.7,.1,-28,11,7.4,32,.7)],[42.6,()=>V(13.4,4.2,52)],[45,t=>C(11.9,3.6,20+t*2,17,7.8,33,.1)]])}},
 // what they cost: so many of them, each at something else
 many:{n:8,len:60,async make(Y,n=8){Y.hero(X(0),Z(0),180);Y.A.forEach((a,i)=>{const w=i*2.4,R=4.2+Math.sqrt(i)*1.5;a.put(X(Math.sin(w)*R),Z(Math.cos(w)*R),i*50,'stand');a.watch=hero;a.go(function*(){for(let k=i;;k++){const b=w+(k%2?.6:0);yield*this.way(X(Math.sin(b)*R),Z(Math.cos(b)*R),k%3?2.2:3.4);const m=k%4;if(m===0){this.harmless=true;yield*this.blow('snap',H())}else if(m===1)yield*this.say('hiss');else if(m===2)yield*this.say('bask',2);else yield*this.say('notice')}})})},scene(){},cam(){return null}}
};
for(const k in SCENES){const S=SCENES[k];if(S.shots){let f=null;S.cam=t=>(f??=S.shots())(t)}}
})();
