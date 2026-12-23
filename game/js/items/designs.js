// Design studies. Keep these out of the equip list until the attack and grip are ready.
import { forge } from './forge.js';

export const studies = [
  ['rites','Last Rites','Dark Fantasy','Greatsword','#ff7354','The west window of a drowned cathedral, reforged around a single pane of red glass.'],
  ['toll','Gravetoll','Dark Fantasy','Executioner’s axe','#ffbc69','The bell beneath the blade still carries the names of the condemned.'],
  ['tide','White Current','Japanese','Naginata','#85d9fd','A crest of white foam breaks along the steel. A boatman’s red sash marks the last safe crossing.'],
  ['fox','Nine Tails','Japanese','War fan','#ff8a54','Nine lacquered ribs open over a winter sun. A fox sleeps behind the hinge.'],
  ['surf','Slipstream','Retro','Disc launcher','#62ffe4','A racing turbine in sea-glass enamel, with a lime pressure dial and a split chrome prow.'],
  ['cherry','Cherry Bomb','Retro','Revolver','#ff79ab','Six polished chambers in a cherry-red shell. The little heart on the grip is hand painted.'],
  ['wing','Glasswing','Art Nouveau','Recurve bow','#7ae6d1','A jeweller laid four dragonfly wings in gold, down to the veins in the glass.'],
  ['iris','Black Iris','Art Nouveau','Rapier','#d5a1ff','The petals close around the hand. A thread of violet runs from the flower to the point.'],
  ['dusk','Eventide','Cosmic','Scythe','#ff91c7','The last six minutes of a sunset, stretched along the edge of a crescent.'],
  ['axis','Far Meridian','Cosmic','Astral sceptre','#9cbaff','The model of a vanished sea planet. Its smallest moon still keeps the tides.']
].map(([id,name,world,kind,color,lore])=>({id,name,world,kind,color,lore}));

const gold=0xd58c35, pale=0xffdf89, brass=0x88502c, steel=0xb4c8d6, white=0xfff6d8, iron=0x404052, black=0x191421;
const red=0xe32922, ruby=0x8c1325, blue=0x173569, sky=0x53c9f9, mint=0x44edc7, teal=0x08777c, plum=0x421b69, violet=0x9753e0;
const sides=[-1,1], tau=Math.PI*2, {sin,cos}=Math;

export function study(id) {
  return forge(id,({face,join,edge,turn,stone,arc,star,grip})=>{
    // Enamel plates with a bevel on both faces. The centre must see every perimeter point.
    function plate(points,z,d,c,rim,shine=0,bevel=.86) {
      const x=points.reduce((s,v)=>s+v[0],0)/points.length;
      const y=points.reduce((s,v)=>s+v[1],0)/points.length;
      const ring=(t,h)=>points.map(([a,b])=>[x+(a-x)*t,y+(b-y)*t,z+h]);
      const lo=ring(1,-d*.62), hi=ring(1,d*.62);
      join(lo,hi,[rim]);
      for(const s of sides) {
        const inside=ring(bevel,s*d);
        join(s>0?hi:lo,inside,[rim]);
        for(let i=0;i<inside.length;i++) face(inside[i],inside[(i+1)%inside.length],[x,y,z+s*d*1.06],c,shine);
      }
    }
    function oval(x,y,w,h,z,d,c,trim,light=0,n=32) {
      plate(Array.from({length:n},(_,i)=>[x+w*cos(i*tau/n),y+h*sin(i*tau/n)]),z,d,c,trim,light);
    }
    // A length of wire may run in any plane. Change the local frame for near-vertical lines.
    function wire(path,w,c,light=0) {
      let prev;
      path.forEach(([x,y,z=0],i)=>{
        const [a,b,f=0]=path[i-1]||path[i], [u,v,k=0]=path[i+1]||path[i];
        const t=Math.atan2(v-b,u-a), pitch=Math.atan2(k-f,Math.hypot(v-b,u-a));
        const ring=Array.from({length:6},(_,j)=>{
          const r=w*cos(j*tau/6), h=w*sin(j*tau/6);
          return [x-r*sin(t)-h*cos(t)*sin(pitch),y+r*cos(t)-h*sin(t)*sin(pitch),z+h*cos(pitch)];
        });
        if(prev)join(prev,ring,[c],light);
        prev=ring;
      });
    }
    function hoop(x,y,r,tilt,roll,width,c,offset=0) {
      wire(Array.from({length:65},(_,i)=>{
        const u=cos(i*tau/64)*r, v=sin(i*tau/64)*r;
        return [x+u*cos(roll)-v*cos(tilt)*sin(roll),y+u*sin(roll)+v*cos(tilt)*cos(roll),offset+v*sin(tilt)];
      }),width,c,.12);
    }
    const collar=(y,r,c=gold)=>turn([[y-17,r*.76],[y-10,r],[y+8,r],[y+17,r*.76]],c);
    function shaft(from,to,r,c,trim) {
      turn([[from-68,0],[from,r*1.18],[from+80,r],[to-76,r],[to,r*1.26],[to+38,0]],c);
      for(const y of [from,from+34,-139,138,to-36,to]) collar(y,r*1.36,trim);
      for(let i=-113;i<=113;i+=25)turn([[i-12,r],[i,r+5],[i+10,r]],black);
    }
    if(id==='rites') {
      grip(red,brass,black);
      turn([[-470,0],[-410,39],[-354,30],[-124,32],[-102,0]],ruby);
      for(let i=-373;i<-135;i+=28) collar(i,34,iron);
      stone(0,-404,27,54,31,red);
      // A cathedral lancet with a real opening between the two forged edges.
      for(const s of sides){
        const path=[[32,167,68,41],[116,327,64,39],[123,483,55,36],[88,690,53,34],[82,1300,49,29],[73,1590,49,27],[40,1832,41,23],[0,2100,0]];
        const limb=(p,c,r,z=0,l=0)=>edge(p.map(([x,...q])=>[s*x,...q]),c,r,z,l);
        limb(path,iron,steel);
        for(const f of sides){
          wire(path.slice(0,-1).map(([x,y,w,d])=>[s*(x-15),y,f*(d-2)]),6,gold);
          limb([[12,425,3],[60,538,11],[60,579,14],[0,735,0]],brass,pale,f*17);
          limb([[0,1477,0],[49,1590,11],[23,1794,6],[0,1878,0]],gold,pale,f*20);
        }
        limb([[12,127,46],[155,154,52],[255,189,33],[346,283,29],[402,429,0]],brass,pale);
        limb([[114,165,14],[248,103,32],[328,57,0]],gold,pale);
        for(let i=0;i<3;i++){
          const x=122+59*i;
          limb([[x,146+i*15,19],[x+28,253+i*14,28],[x+39,448-i*53,0]],iron,steel);
        }
        stone(s*322,256,21,48,26,red);
        for(let i=0;i<4;i++)limb([[86,698+i*186,7],[102,761+i*186,15],[156,812+i*186,0]],iron,pale);
      }
      arc(0,355,98,17,gold);
      for(let i=0;i<8;i++)arc(53*cos(i*tau/8),355+53*sin(i*tau/8),34,6,pale);
      stone(0,355,27,39,14,red);
      stone(0,158,56,99,35,red);
      edge([[0,640,0],[0,758,28],[0,1365,21],[0,1600,0]],ruby,red,0,.46);
      for(const f of sides)for(let i=0;i<5;i++)star(0,776+i*149,i===2?23:12,17*f,0xffbd65);
    } else if(id==='toll') {
      shaft(-472,1340,37,0x462634,brass);
      turn([[718,36],[782,61],[1170,67],[1361,53],[1402,0]],iron);
      for(const y of [759,801,1154,1198,1334])collar(y,78);
      // Swept cutting edge, hooked heel and short armour pick.
      edge([[205,426,0],[407,592,69,39],[510,796,109,57],[543,1025,108,56],[510,1219,102,52],[417,1364,76,42],[259,1488,0]],iron,white);
      edge([[-452,968,0],[-285,1093,63,64],[-114,1078,110,79],[39,995,126,85],[321,1010,113,72],[486,1080,161,55]],iron,steel);
      for(const s of sides){
        edge([[-397,1007,0],[-262,1082,17],[7,978,39],[246,981,23],[510,1088,0]],brass,pale,s*70);
        for(let j=0;j<3;j++){
          const y=1194+39*j;
          edge([[40,1132,18],[213,y,24],[345,y+60,16],[435,y+48,0]],gold,pale,s*22);
        }
        edge([[9,872,25],[156,798,29],[288,787,21],[494,898,19]],brass,gold,34*s);
        arc(0,996,129,19,gold,90*s);
        for(let i=0;i<8;i++) star(99*cos(i*tau/8),996+99*sin(i*tau/8),14,s*95,pale);
      }
      stone(0,995,58,94,94,0xff741c);
      edge([[-281,1050,14],[-298,1155,38],[-264,1326,0]],iron,steel);
      for(let i=0;i<4;i++) arc(202,774-i*42,22,8,gold,0,0,tau,1.43);
      turn([[433,0],[437,89],[453,92],[477,67],[564,48],[596,20],[605,0]],gold,202);
      turn([[389,0],[405,25],[454,21]],brass,202);
      for(let i=0;i<4;i++)arc(0,-493-i*37,19,7,brass,0,0,tau,1.55);
      stone(0,-690,28,78,7,0xff7c13);
    } else if(id==='tide') {
      shaft(-827,1020,27,blue,gold);
      turn([[-1020,0],[-905,42],[-810,25]],steel);
      for(let j=-680;j<980;j+=178) collar(j,32,white);
      for(const s of sides){
        for(let i=0;i<7;i++) for(const j of sides) edge([[-24*j,580+i*51,6],[0,606+i*51,12],[24*j,631+i*51,6]],black,steel,s*25);
        edge([[0,872,15],[118,763,42],[144,612,46],[239,539,28],[282,439,0]],red,ruby,s*21);
        edge([[25,862,19],[164,831,38],[255,730,21],[378,727,0]],ruby,red,s*13);
      }
      turn([[940,33],[968,95],[985,96],[997,48],[1088,46],[1109,0]],gold);
      edge([[0,1023,46],[2,1190,61],[37,1433,94],[124,1648,115],[257,1823,97],[411,1944,53],[606,2021,0]],blue,white);
      for(const f of sides){
        edge([[-17,1080,0],[-6,1256,15],[42,1463,20],[131,1652,17],[254,1813,18],[452,1964,0]],teal,sky,49*f,.34);
        for(let i=0;i<4;i++){
          const x=5+i*i*15,y=1273+i*130;
          arc(x,y,32+i*6,10,white,55*f,-1.3,3.9);
          edge([[x-5,y-83,0],[x+41,y-20,17],[x+83,y+30,0]],sky,white,51*f);
        }
      }
      stone(0,903,31,51,35,red);
    } else if(id==='fox') {
      const tip=(i,r)=>[r*sin(i*.294),r*cos(i*.294)];
      grip(red,gold,black);
      // The folded leaves zigzag in depth between the nine metal ribs.
      for(let i=-4;i<4;i++){
        for(let j=0;j<2;j++){
          const a=i+j*.5, b=a+.5;
          const leaf=(k,r)=>[...tip(k,r),Number.isInteger(k)?0:59];
          for(const [lo,hi,c] of [[218,296,ruby],[296,580,red],[580,602,gold],[602,687,black],[687,712,gold]]){
            const p=leaf(a,lo),q=leaf(a,hi),u=leaf(b,hi),v=leaf(b,lo);
            face(p,q,u,c);face(p,u,v,c);
          }
        }
        const [x,y]=tip(i+.5,643);
        for(const s of sides) star(x,y,15,60*s,pale);
      }
      for(let i=-4;i<=4;i++){
        const rib=(r,w)=>[...tip(i,r),w];
        edge([rib(15,15),rib(266,20),rib(680,12),rib(708,28),rib(802,0)],black,pale);
        edge([rib(125,7),rib(623,5),rib(757,0)],gold,pale,11);
      }
      for(const s of sides){
        oval(0,434,119,119,s*69,9,white,gold);
        for(let i=0;i<3;i++) edge([[-340+45*i,421-24*i,0],[-135,439-i*26,11],[97,412-i*23,14],[347-50*i,446-i*21,0]],ruby,black,s*84);
        for(const j of sides) {
          plate([[0,17],[96*j,73],[115*j,235],[41*j,171],[0,158]],s*55,22,white,gold);
          edge([[26*j,83,0],[59*j,97,13],[85*j,127,0]],red,ruby,s*83);
          edge([[66*j,154,0],[88*j,173,13],[104*j,213,0]],red,ruby,s*83);
        }
        oval(0,42,17,12,81*s,8,black,black);
      }
      edge([[0,-169,9],[94,-209,12],[146,-289,8],[183,-304,0]],red,gold);
      for(let i=0;i<6;i++)edge([[142,-278,7],[165+i*12,-348,10],[128+i*14,-471+i*9,0]],red,ruby);
    } else if(id==='surf') {
      const lime=0xbfff29, navy=0x073264, shell=0x009bc8;
      // Swept shoulder stock and short underslung pistol grip.
      edge([[-186,-458,0],[-135,-417,144,74],[-79,-265,99,63],[-19,-36,116,79],[28,289,129,96]],white,steel);
      edge([[-162,-473,0],[-151,-458,149,86],[-130,-402,141,64]],navy,blue);
      edge([[-331,12,0],[-303,42,72,47],[-127,133,61,46],[-55,223,69,50]],navy,steel);
      arc(-179,222,101,18,steel);
      edge([[-150,211,13],[-212,190,14],[-247,239,0]],lime,teal);
      for(const s of sides){
        const rail=(path,c,r,z=0,l=0)=>edge(path.map(([x,...q])=>[s*x,...q]),c,r,z,l);
        rail([[80,396,50],[181,574,107,87],[204,792,92,80],[168,1113,81,76],[117,1261,64,62],[92,1339,0]],white,steel);
        rail([[69,634,22],[94,811,43],[61,1221,31],[74,1290,0]],teal,mint,0,.42);
        for(let i=0;i<5;i++)rail([[41,786+i*83,8],[72,821+i*83,17],[123,867+i*83,0]],navy,lime);
        edge([[-185,-418,0],[-81,-266,38],[27,-85,96],[103,66,76],[219,347,0]],shell,mint,s*76);
        edge([[-54,-222,0],[78,-16,12],[121,79,20],[159,311,0]],lime,white,s*112,.28);
        for(const j of sides) rail([[196,576,0],[237,745,45],[208,987,43],[121,1252,0]],shell,mint,68*j);
      }
      oval(0,406,288,299,0,122,navy,white);
      for(const s of sides){
        arc(0,406,245,29,steel,124*s);
        arc(0,406,216,13,mint,133*s);
        for(let i=0;i<12;i++){
          const polar=(t,r,w)=>[r*cos(i*tau/12+t),406+r*sin(i*tau/12+t),w];
          edge([polar(0,58,14),polar(.34,134,30),polar(.35,199,0)],shell,mint,122*s,.18);
        }
        oval(0,406,87,87,146*s,27,lime,white,.3);
        for(let i=0;i<3;i++) oval(210,747+i*61,15,19,s*106,8,lime,white,.6);
      }
    } else if(id==='cherry') {
      const candy=0xef1657, pink=0xff83ad, wine=0x650c33, ink=0x291533;
      // Six real chambers around the axle.
      edge([[-358,-176,0],[-323,-139,111,61],[-207,-127,94,66],[-51,-47,105,72],[6,76,94,69]],wine,white);
      edge([[-332,-248,0],[-327,-208,25,56],[-317,-69,25,54],[-305,-41,0]],steel,white);
      arc(-130,103,101,16,steel,0,0,tau,1.13);
      edge([[-69,66,22],[-166,73,13],[-188,143,0]],candy,pink);
      edge([[11,-173,0],[55,-116,114,102],[66,26,134,112],[57,68,90,86]],candy,pink);
      edge([[95,-84,38],[191,-170,37],[225,-231,0]],ink,steel);
      turn([[-1,0],[12,119],[27,119],[34,75],[282,75],[288,119],[298,119],[310,0]],ink,56);
      for(let i=0;i<6;i++){
        const x=56+84*cos(i*tau/6),z=84*sin(i*tau/6);
        turn([[24,0],[26,48],[56,48],[80,41],[245,41],[259,48],[289,48],[291,0]],steel,x,z);
        for(const y of [57,248])turn([[y-3,41],[y,48],[y+8,41]],candy,x,z);
      }
      edge([[181,-71,0],[207,-18,42,64],[203,467,41,68],[184,702,0]],candy,white);
      turn([[285,0],[302,122],[399,122],[437,95],[677,95],[695,115],[792,115],[794,0]],candy,116);
      turn([[760,107],[778,121],[807,121],[809,0]],steel,116);
      turn([[808,0],[810,73],[815,72],[816,0]],ink,116);
      turn([[813,63],[821,63],[823,52],[818,52]],pink,116,0,24,.5);
      edge([[225,640,24],[270,731,28],[219,763,19]],ink,pink);
      for(let i=0;i<4;i++) turn([[449+55*i,94],[463+55*i,107],[487+55*i,94]],wine,116);
      for(const f of sides){
        edge([[-316,-137,0],[-283,-140,66],[-159,-120,54],[-69,-49,0]],candy,pink,f*54);
        for(const j of sides) {
          oval(-221+j*22,-103,26,24,90*f,9,white,white,.3);
          edge([[-221+j*25,-100,23],[-221+j*17,-128,17],[-221,-161,0]],white,white,90*f,.3);
        }
        for(let i=0;i<3;i++)star(114,496+i*70,14,105*f,white);
        oval(-79,-53,30,30,108*f,8,wine,steel);
        oval(-79,-53,12,12,117*f,5,pink,white,.25);
      }
    } else if(id==='wing') {
      shaft(-231,231,28,teal,gold);
      // A taut string and paired cloisonné wings, with metal cames between panes.
      for(const s of sides){
        const curve=(points,c,r,z=0,l=0)=>edge(points.map(([x,y,...p])=>[x,s*y,...p]),c,r,z,l);
        curve([[0,106,28],[70,282,43],[123,468,37],[74,699,35],[-115,891,28],[-251,976,24],[-271,1129,0]],teal,pale);
        curve([[-219,913,0],[-231,994,22],[-199,1078,15],[-141,1115,0]],gold,pale);
        stone(-244,976*s,22,48,18,mint);
        for(let k=0;k<2;k++){
          const rim=k ? [[38,190],[24,456],[-83,685],[-163,741],[-193,656],[-125,388]] :
             [[44,221],[212,362],[326,559],[336,784],[274,749],[166,562]];
          const p=rim.map(([x,y])=>[x,s*y]);
          const hub=k?[-54,s*499]:[228,s*538];
          for(let i=0;i<6;i++){
            const a=p[i],b=p[(i+1)%6];
            plate([a,b,hub],0,12,[blue,teal,0x2cabc1,mint,0x179090,blue][(k+i)%6],gold,.28,.94);
            wire([a,b],12,gold);
            wire([a,hub],6,pale);
          }
          stone(...hub,19,40,13,0x0db6c6);
        }
        curve([[70,290,17],[119,521,21],[46,744,13],[-161,926,0]],brass,pale);
        for(const f of sides)arc(99,348*s,75,9,gold,30*f,0,tau,1.46);
        stone(76,276*s,40,86,29,sky);
      }
      wire([[-245,-978],[-245,978]],3,white,.32);
    } else if(id==='iris') {
      grip(violet,gold,0x361943);
      edge([[0,146,44,24],[0,417,40,25],[0,1340,28,16],[0,1780,17,12],[0,2060,0]],iron,white);
      for(const f of sides){
        edge([[0,361,0],[0,541,12],[0,1281,8],[0,1904,0]],violet,white,20*f,.44);
        for(let j=0;j<4;j++)star(0,565+j*116,13,30*f,pale);
      }
      // A basket of overlapping petals wraps around the grip in three dimensions.
      for(let i=0;i<7;i++){
        const a=i*tau/7, point=(r,y)=>[cos(a)*r,y,sin(a)*r];
        const path=[point(12,130),point(118,192),point(223,364),point(201,486),point(110,391),point(39,231)];
        const centre=point(146,307);
        for(let k=0;k<6;k++){
          const p=path[k],q=path[(k+1)%6];
          face(p,q,centre,[plum,0x57228d,violet,0xbb78fa,0x7434a6,plum][k],.19);
        }
        wire([...path,path[0]],9,gold);
        wire([path[0],centre,path[3]],6,pale);
      }
      wire([[0,-194,0],[104,-180,27],[201,-69,46],[218,45,41],[181,147,18],[78,236,10]],18,gold);
      for(const s of sides){
        edge([[0,117,21],[s*134,169,29],[s*279,137,23],[s*331,66,17],[s*282,12,0]],teal,pale);
        arc(s*268,83,52,9,gold);
        stone(268*s,84,21,33,14,violet);
      }
      stone(0,149,49,88,93,violet);
      stone(0,-195,36,66,29,violet);
    } else if(id==='dusk') {
      const peach=0xff9f55, hot=0xf9357c;
      shaft(-752,1312,32,0x291737,0xb583c4);
      for(let i=0;i<8;i++)collar(715+i*42,37,[blue,plum,violet,hot,peach,gold,pale,white][i]);
      edge([[0,-713,32],[-62,-835,43],[-179,-956,0]],plum,violet);
      edge([[0,-713,32],[39,-838,26],[-179,-956,0]],black,peach);
      edge([[-467,1060,0],[-211,1182,132],[-90,1153,75]],blue,violet);
      const crest=[[74,1222,104],[333,1325,142],[606,1329,148],[876,1234,117],[1104,1046,89],[1268,760,63],[1277,430,0]];
      // Sweep six bands around the bend and taper the inlays into the tip.
      const colours=[peach,hot,0xcd2886,0x8436c2,0x533ba8,blue];
      const profile=[[-1,0],[-.78,.39],[-.55,.65],[-.34,.82],[-.13,.94],[.08,1],[.29,.91],[.5,.78],[.78,.47],[1,0]];
      let previous;
      crest.forEach(([x,y,w],i)=>{
        const a=crest[i-1]||crest[i], b=crest[i+1]||crest[i];
        const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const section=([r,h])=>[x+r*w*sin(t),y-r*w*cos(t),w*.55*h];
        const ring=[...profile.map(section),...profile.slice(1,-1).reverse().map(([r,h])=>section([r,-h]))];
        const colors=[violet,plum,blue,...colours.slice().reverse()];
        if(previous)join(previous,ring,[...colors,...colors.slice().reverse()],.24);
        if(i>0 && w)for(const f of sides)star(x,y,Math.min(w*.25,24),f*w*.55,white);
        previous=ring;
      });
      oval(0,1175,186,186,0,96,black,hot);
      for(const f of sides){
        arc(0,1175,154,17,peach,103*f);
        arc(0,1175,172,10,hot,102*f);
      }
      hoop(0,1175,362,1.32,-.28,14,pale);
      hoop(0,1175,318,1.32,-.28,6,hot);
      for(let i=0;i<3;i++)stone(-177-i*72,1374+i*58,19-i*3,41-i*7,2,hot);
    } else if(id==='axis') {
      shaft(-474,706,35,blue,gold);
      for(const f of sides){
        edge([[0,369,11],[f*82,532,37],[f*342,750,29],[f*450,1005,22],[f*454,1284,0]],blue,pale);
        edge([[f*1,618,20],[f*145,763,34],[f*195,965,0]],plum,violet);
        stone(f*334,757,31,68,21,sky);
        for(let i=0;i<3;i++)star(0,329+i*88,17,44*f,white);
      }
      // A lathed gas giant with real inclined rings and a moon on the outer meridian.
      const bands=[blue,0x194993,0x3b83df,sky,steel,0x3778ca,0x35dacc,0x499de3,0x3963b9,0x23397e];
      for(let i=0;i<20;i++){
        const section=j=>[1098+253*sin((j-10)*Math.PI/20),253*cos((j-10)*Math.PI/20)];
        turn([section(i),section(i+1)],bands[Math.floor(i*.5)],0,0,40,.22);
      }
      for(const [r,t,a,w,c] of [[355,.38,.37,13,gold],[478,1.23,.39,19,pale],[515,1.23,.39,7,white],[414,1.11,2.1,11,0xd283ff],[371,.95,1.81,8,sky]])hoop(0,1098,r,t,a,w,c);
      turn([[1225,0],[1241,50],[1295,68],[1349,50],[1365,0]],white,466,0,20,.31);
      stone(0,1530,47,135,16,sky);
      for(const s of sides)star(0,1747,39,2*s,white);
      stone(0,-572,37,101,19,violet);
    } else throw new Error('Unknown weapon study '+id);
  });
}
