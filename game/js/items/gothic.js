// The drowned parish. Gallery patterns only, in the same units as the playable gear.
import { forge } from './forge.js';

export const gothic = [
  ['pyre','Pyre Tongue','Flamberge','#ff8354','At each execution the blade took a little of the fire. The scaffold has stood cold for a hundred years.'],
  ['abbot','The Hollow Abbot','Horned greathelm','#f79474','Lift the visor and you can hear a congregation rise to its feet.'],
  ['belfry','Belfry Breaker','Warhammer','#ffce75','The bell cracked on the seventh blow. Its keeper kept swinging until the tower came down.'],
  ['witness','Last Witness','Kite shield','#ec727d','The eyelid was sewn shut for the trial. Every stitch broke when the judge spoke.'],
  ['thorn','Briar Vow','Hunting crossbow','#d9cd92','The bow was carved from the ribs of a white stag. The antlers grow back every spring.'],
  ['vestry','Book of Ash','Sealed grimoire','#ff9472','Beneath the wax lies a map of the parish. Each morning another house has been crossed out.'],
  ['mire','Mire Saint','Crozier','#7ffee0','Marsh lights gather in the crook. Follow one home and it will remember the way.'],
  ['tithe','Iron Tithe','Chain flail','#ff9955','The tax collector had his weights recast after the first uprising.'],
  ['widow','Mourning Veil','Thorn diadem','#c5adff','Once worn by twelve sisters in turn. The silver thorns have grown through all twelve veils.'],
  ['leech','Leechknife','Bone dagger','#ff695a','The surgeon kept a ledger of the lives she saved. The knife kept the other ledger.'],
  ['wake','Wake Light','Processional lantern','#8adcff','A ferryman hung it on the last boat out. It drifted back alone, still burning under the water.'],
  ['gallows','Gallows Fork','Barbed polearm','#e8bb84','The grave wardens carried these in pairs. One held the coffin down while the other drove the nails.']
].map(([id,name,kind,color,lore])=>({id,name,kind,color,lore,world:'Dark Fantasy'}));

const gold=0xd89a48, sun=0xffde86, iron=0x35303b, black=0x130f1a, silver=0xb7c7d5;
const rust=0x784126, bone=0xefd7aa, wine=0x791628, red=0xff3625, fire=0xff891c;
const mint=0x46ffd0, ice=0x77ddff, violet=0xb486ff, sides=[-1,1], tau=2*Math.PI;
const {sin,cos}=Math;
export function gothicModel(id){
  return forge(id,({face,join,turn,edge,stone,star,wire,arc,grip})=>{
    // Hammered faces with a raised border and a shallow central ridge.
    function panel(points,z,d,c,trim){
      const center=[0,1].map(i=>points.reduce((a,p)=>a+p[i],0)/points.length);
      const ring=(k,h)=>points.map(([x,y])=>[center[0]*(1-k)+k*x,center[1]*(1-k)+k*y,z+h]);
      join(ring(1,-d*.7),ring(1,d*.7),[trim]);
      for(const f of sides){
        const inner=ring(.9,f*d);
        join(ring(1,f*d*.7),inner,[trim]);
        inner.forEach((p,i)=>face(p,inner[(i+1)%inner.length],[...center,z+f*d*1.09],c));
      }
    }
    const mirror=(s,path,...args)=>edge(path.map(([x,...rest])=>[s*x,...rest]),...args);
    const band=(y,r,c=gold)=>turn([[y-12,r*.72],[y-7,r],[y+7,r],[y+12,r*.72]],c);
    function haft(a,b,r){
      turn([[a-86,0],[a,r*1.35],[a+55,r],[b,r],[b+35,0]],rust);
      for(let i=-120;i<=120;i+=20) turn([[i-11,r],[i,r+6],[i+11,r]],iron);
      for(const y of [a,a+25,-138,138,b-35,b]) band(y,r*1.42);
    }
    function rays(x,y,r,length,n,z,c){
      for(let i=0;i<n;i++){
        const t=tau*i/n;
        edge([[r*.86,0],[r,length*.14],[r+length*(i%2?.6:1),0]].map(([u,w])=>[x+u*cos(t),y+u*sin(t),w]),c,sun,z);
      }
    }
    if(id==='pyre'){
      grip(fire,gold,wine);
      const blade=Array.from({length:81},(_,i)=>{
        const t=i/80;
        return [sin(t*tau*4)*42*(1-t*.65),125+1370*t,(96-48*t)*Math.min(1,(1-t)*10),27-19*t];
      });
      edge(blade,iron,silver);
      for(const f of sides){
        wire(blade.slice(3,-4).map(([x,y,,d])=>[x,y,f*d]),9,red,.7);
        wire(blade.slice(6,-6).map(([x,y,,d])=>[x,y,f*(d+8)]),3,sun,.8);
      }
      for(const s of sides){
        mirror(s,[[0,145,40],[130,163,32],[234,121,22],[269,159,14],[245,212,0]],rust,gold);
        mirror(s,[[0,125,48],[112,217,30],[149,295,17],[135,377,0]],gold,sun);
        mirror(s,[[62,414,30],[108,458,20],[140,536,0]],iron,silver);
        arc(0,155,79,9,gold,s*47);
      }
      stone(0,162,43,105,52,fire);
    }else if(id==='abbot'){
      turn([[-174,0],[-145,128,134],[-72,135,157],[48,145,163],[119,124,136],[158,84,94],[181,0]],iron,0,0,20);
      for(const s of sides){
        mirror(s,[[104,72,54],[173,93,53],[218,144,39],[226,203,26],[207,265,14],[168,305,0]],bone,rust);
        for(let i=0;i<4;i++) mirror(s,[[141+i*13,41+i*9,3],[126+i*13,132+i*8,5]],gold,sun,45-i*3);
        panel([[0,-190],[111*s,-135],[139*s,3],[0,-28]],140,23,iron,gold);
        panel([[0,16],[144*s,42],[103*s,102],[0,142]],135,25,iron,rust);
        mirror(s,[[0,-13,3],[71,3,8],[130,21,0]],red,fire,166,.7);
        for(let j=1;j<5;j++)mirror(s,[[24*j,-142+7*j,0],[24*j,-94+6*j,6],[24*j,-44+4*j,0]],black,rust,166);
        mirror(s,[[10,43,15],[71,123,19],[93,229,0]],gold,sun,152);
      }
      edge([[0,-193,0],[0,5,20],[0,94,28],[0,231,0]],rust,gold,171);
      stone(0,87,16,36,192,red);
    }else if(id==='belfry'){
      haft(-365,842,32);
      for(const s of sides){
        panel([[0,566],[s*276,525],[s*276,848],[0,782]],0,98,iron,gold);
        for(const x of [193,248,294])turn([[502,0],[518,31,140],[560,38,123],[804,38,123],[846,31,140],[860,0]],x===248?rust:gold,s*x);
        for(const f of sides){
          for(let i=0;i<3;i++) mirror(s,[[99,601+i*56,0],[159,636+i*56,21],[181,672+i*56,0]],gold,sun,112*f);
          mirror(s,[[0,338,0],[55,498,32],[168,556,12],[236,548,0]],rust,gold,29*f);
        }
        rays(0,680,109,96,16,s*114,gold);
        arc(0,680,96,16,sun,s*126);
      }
      stone(0,679,69,103,124,fire);
      turn([[792,0],[830,61],[876,39],[987,0]],gold);
    }else if(id==='witness'){
      const shape=[[0,-538],[-256,-134],[-339,305],[-152,269],[0,419],[152,269],[339,305],[256,-134]];
      panel(shape,0,47,iron,gold);
      panel(shape.map(([x,y])=>[x*.83,y*.84]),48,12,wine,rust);
      for(const s of sides){
        mirror(s,[[0,-481,0],[92,-142,15],[80,22,24],[166,175,17],[278,257,0]],iron,gold,72);
        mirror(s,[[0,44,7],[110,90,24],[222,65,13],[272,142,0]],gold,sun,95);
        mirror(s,[[0,43,7],[116,-14,22],[221,65,11],[275,39,0]],gold,sun,95);
        for(let i=0;i<4;i++)star(s*(230+9*i),-107+i*83,11,60,sun);
        wire([[s*94,-138,-42],[s*94,-110,-125],[s*94,122,-125],[s*94,145,-42]],18,rust);
      }
      edge([[0,-505,0],[0,-82,43],[0,154,28],[0,379,0]],rust,gold,82);
      arc(0,48,146,10,gold,94);
      rays(0,48,145,89,20,86,rust);
      panel([[-178,44],[-60,109],[60,109],[178,44],[60,-24],[-60,-24]],110,18,black,gold);
      stone(0,44,45,78,126,red);
      edge([[0,-2,0],[0,47,10],[0,96,0]],black,black,195);
    }else if(id==='thorn'){
      panel([[-66,-351],[-80,-255],[-37,50],[-56,550],[56,550],[37,50],[80,-255],[66,-351]],0,46,rust,gold);
      for(const s of sides){
        mirror(s,[[0,437,58],[152,513,43],[296,499,36],[438,387,22],[485,276,6]],bone,rust);
        mirror(s,[[0,390,30],[181,450,29],[312,450,15],[457,356,0]],iron,gold,25);
        for(let i=0;i<3;i++)mirror(s,[[154+i*79,498-i*14,20],[215+i*74,575-i*18,14],[219+i*88,680-i*34,0]],bone,rust);
        wire([[s*485,276,60],[0,-111,60]],6,bone);
        wire([[s*485,276,0],[s*485,276,60]],9,gold);
        mirror(s,[[0,-124,0],[41,-32,14],[15,41,3]],wine,gold,76);
        for(const y of [-312,-281,106,330,382])mirror(s,[[0,y,9],[60,y,8]],gold,sun,49);
      }
      wire([[0,-118,69],[0,627,69]],10,silver);
      edge([[0,543,0],[0,590,45],[0,722,0]],iron,silver,69);
      stone(0,445,29,67,74,red);
    }else if(id==='vestry'){
      const cover=[[-184,-245],[184,-245],[184,245],[-184,245]];
      panel(cover.map(([x,y])=>[x*.96,y*.96]),0,48,bone,rust);
      for(const f of sides){
        panel(cover,f*54,12,wine,gold);
        for(const s of sides){
          panel([[s*176,232],[s*75,232],[s*176,136]],f*69,6,rust,gold);
          panel([[s*176,-232],[s*75,-232],[s*176,-136]],f*69,6,rust,gold);
          for(const y of [-186,186])star(s*146,y,13,f*78,sun);
        }
        arc(0,0,131,4,gold,f*72,0,tau,1.38);
        rays(0,0,71,63,24,f*74,gold);
        edge([[0,-239,23],[0,239,23]],iron,gold,f*78);
        edge([[-184,0,23],[184,0,23]],iron,gold,f*79);
        for(let i=0;i<3;i++)arc(0,0,59-i*11,8,i===1?wine:red,f*96);
      }
      turn([[-246,0],[-237,33,70],[237,33,70],[246,0]],rust,-167);
      for(const y of [-196,-142,142,196])turn([[y-9,34,70],[y,39,76],[y+9,34,70]],gold,-167);
      stone(0,0,28,39,98,red);
      edge([[76,-180,24],[76,-283,21],[45,-338,0]],wine,red);
    }else if(id==='mire'){
      haft(-580,846,27);
      edge([[0,730,35],[-149,907,47],[-219,1112,43],[-174,1296,39],[-36,1403,35],[121,1368,27],[218,1228,19],[180,1108,0]],rust,gold);
      arc(0,1110,171,13,gold);
      for(const s of sides){
        mirror(s,[[0,547,0],[49,782,29],[163,885,23],[254,1077,0]],gold,sun);
        mirror(s,[[0,790,33],[116,1004,24],[104,1147,17],[47,1233,0]],0x185847,mint);
        for(let j=0;j<3;j++){
          const x=s*(143+38*j),y=708+63*j;
          wire([[x,y+218,0],[x,y,0]],4,gold);
          stone(x,y,14,38,4,mint);
        }
        star(0,1374,56,s*38,sun);
      }
      stone(0,1102,63,151,12,mint);
      stone(0,-614,26,74,13,mint);
    }else if(id==='tithe'){
      haft(-254,676,31);
      arc(0,732,52,14,gold);
      for(let i=0;i<10;i++){
        const t=i*.19;
        wire(Array.from({length:29},(_,j)=>{
          const a=j*tau/28,u=58*cos(a),v=33*sin(a);
          return [335*(1-cos(t))+u*sin(t)+v*cos(t)*(i%2?.34:1),780+335*sin(t)+u*cos(t)-v*sin(t)*(i%2?.34:1),i%2?v:0];
        }),10,i%2?silver:gold);
      }
      const x=594,y=1012;
      turn([[-167,0],[-128,108],[-64,150],[0,168],[64,150],[128,108],[167,0]].map(([h,r])=>[h+y,r]),iron,x);
      for(let j=0;j<10;j++){
        const t=j*tau/10;
        edge([[118,33],[166,41],[258,0]].map(([r,w])=>[x+r*cos(t),y+r*sin(t),w,w]),iron,silver);
      }
      for(const s of sides){
        arc(x,y,121,13,rust,s*111);
        rays(x,y,74,59,12,s*141,gold);
        arc(x,y,86,9,gold,s*147);
      }
      stone(x,y,58,95,157,fire);
    }else if(id==='widow'){
      for(let j=0;j<16;j++){
        const t=j*tau/16,h=j%2?65:121+84*Math.pow(cos(t/2),12);
        const at=(a,y,r)=>[r*sin(a),y,r*cos(a)];
        for(const f of sides){
          const pts=[at(t-.2*f,0,192),at(t,40,207),at(t+.09*f,h*.68,213),at(t,h,226)];
          face(...pts.slice(0,3),iron); face(...pts.slice(1),gold);
          wire(pts,4,silver);
          wire([at(t,2,202),at(t+.2*f,46,216),at(t+.31*f,84,228)],4,rust);
        }
        if(j%2===0)turn([[6,0],[39,16],[h*.54,11],[h*.79,0]],violet,210*sin(t),210*cos(t),8,.48);
      }
      for(const y of [0,13,32])turn([[y-7,186],[y-3,203],[y+4,203],[y+7,186],[y-7,186]],y===13?iron:gold,0,0,48);
      stone(0,47,21,64,219,violet);
    }else if(id==='leech'){
      grip(red,rust,bone);
      edge([[0,124,59],[32,229,83],[92,340,67],[118,472,52],[86,597,31],[-27,712,0]],bone,silver);
      for(const f of sides){
        edge([[0,115,27],[32,229,34],[92,340,22],[118,472,13],[86,597,0]],wine,red,29*f);
        for(let i=0;i<4;i++)edge([[8+i*19,239+i*46,0],[88+i*14,288+i*46,11],[130+i*11,272+i*46,0]],iron,rust,f*36);
        mirror(f,[[0,131,36],[111,111,22],[166,164,14],[152,224,0]],iron,gold);
      }
      stone(0,142,39,69,49,red);
    }else if(id==='wake'){
      arc(0,302,85,13,gold);
      turn([[-203,0],[-166,164],[-126,149],[-119,0],[122,0],[132,164],[164,164],[223,67],[264,37],[277,0]],iron,0,0,8);
      for(const y of [-167,-125,136,161]) band(y,172);
      for(let i=0;i<8;i++){
        const t=i*tau/8;
        for(const s of sides)wire([[147*sin(t),-145,147*cos(t)],[147*sin(t),39,147*cos(t)],[144*sin(t+.39*s),128,144*cos(t+.39*s)]],8,gold);
        turn([[-222,0],[-154,23],[-142,0]],gold,132*sin(t),132*cos(t));
      }
      turn([[-128,0],[-80,63],[-24,79],[52,34],[137,0]],ice,0,0,9,.68);
      stone(0,-218,27,67,11,ice);
    }else if(id==='gallows'){
      haft(-548,920,33);
      edge([[0,867,51],[0,1220,33],[0,1430,78],[0,1758,0]],iron,silver);
      for(const s of sides){
        mirror(s,[[0,779,33],[179,974,53],[212,1127,37],[205,1408,24],[148,1543,0]],iron,silver);
        mirror(s,[[193,1360,32],[138,1320,19],[88,1186,0]],rust,gold);
        mirror(s,[[0,946,0],[113,1005,17],[196,1123,0]],gold,sun);
        for(let j=0;j<4;j++)mirror(s,[[0,962+j*55,11],[53,1006+j*55,10],[75,1072+j*55,0]],rust,gold,18);
        arc(0,926,103,13,gold,s*38);
      }
      stone(0,928,49,112,55,red);
    }else throw new Error('Unknown parish design '+id);
  });
}
