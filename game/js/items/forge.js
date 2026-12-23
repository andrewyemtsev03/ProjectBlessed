// Hand-set sections, in millimetres from the palm. Bake the metal, bevels and inlays
// into a single mesh per item. The same faces go into the cabinet and the hero's hand.
import * as THREE from 'three';

const gold = 0xd59745, brass = 0x81502c, pale = 0xffdc89, steel = 0xb9ccd6, iron = 0x454254, black = 0x221921;
const sun = 0xffac2c, blood = 0xff2532, moon = 0x9ebeff, bone = 0xe1c195;
const meshes = new Map();
export function forge(id, pattern) {
  if (meshes.has(id)) return meshes.get(id);
  const pos = [], alloy = [], tau = Math.PI * 2;
  function face(a, b, c, color, light = 0) {
    for (const [x,y,z] of [a,b,c]) {
      // Hero's vertex and depth shaders unpack positions by 2.2.
      pos.push(-x / 2200, -y / 2200, z / 2200);
      alloy.push((color >> 16) / 255, (color >> 8 & 255) / 255, (color & 255) / 255, light);
    }
  }
  function join(a, b, colors, glow) {
    for (let i = 0; i < a.length; i++) {
      const j = (i+1) % a.length, c = colors[i % colors.length];
      face(a[i], b[i], b[j], c, glow); face(a[i], b[j], a[j], c, glow);
    }
  }
  // A diamond section with two bevels. Each station gives centre, half width and half thickness.
  function edge(path, metal, rim, z = 0, glow = 0) {
    let last;
    path.forEach(([x,y,w,d = w*.55], i) => {
      const a = path[i-1] || path[i], b = path[i+1] || path[i];
      const t = Math.atan2(b[1]-a[1], b[0]-a[0]), u = Math.sin(t)*w, v = -Math.cos(t)*w;
      const ring = [[-1,0],[-.67,.68],[0,1],[.67,.68],[1,0],[.67,-.68],[0,-1],[-.67,-.68]].map(([r,h]) => [x+r*u,y+r*v,z+h*d]);
      if (last) join(last,ring,[rim,metal,metal,rim],glow);
      last = ring;
    });
  }
  function turn(path, metal, x = 0, z = 0, n = 12, glow = 0) {
    let last;
    for (const [y,r,d = r] of path) {
      const ring = Array.from({length:n}, (_,i) => [x+r*Math.cos(i*tau/n),y,z+d*Math.sin(i*tau/n)]);
      if (last) join(last,ring,[metal],glow);
      last = ring;
    }
  }
  function arc(x,y,r,w,c,z = 0,start = 0,end = tau,ratio = 1) {
    const n = Math.max(12, Math.ceil((end-start)*r / Math.max(w*2, r/9)));
    edge(Array.from({length:n+1}, (_,i) => {
      const t = start+(end-start)*i/n;
      return [x+r*Math.cos(t),y+ratio*r*Math.sin(t),(end-start < tau && (!i || i===n)) ? 0 : w,w*.78];
    }),c,c,z);
  }
  function stone(x,y,w,h,z,c) {
    for (const s of [-1,1]) {
      const q = s*z;
      turn([[y-h*1.24,0],[y-h*.36,w*1.16],[y+h*.36,w*1.16],[y+h*1.24,0]], gold,x,q,8);
      turn([[y-h,0],[y-h*.29,w],[y+h*.29,w],[y+h,0]],c,x,q+s*w*.47,8,.42);
      edge([[x,y-h*.64,0],[x-w*.14,y+h*.19,w*.28],[x,y+h*.67,0]],0xfff2cb,c,q+s*w*1.43,.8);
    }
  }
  function star(x,y,r,z,c) {
    edge([[x,y-r*2,0],[x,y,r*.48],[x,y+r*2,0]],c,c,z,.6);
    edge([[x-r,y,0],[x,y,r*.42],[x+r,y,0]],c,c,z,.6);
  }
  function grip(c,trim,leather) {
    turn([[-160,0],[-140,31],[-95,26],[35,23],[113,32],[148,0]],leather);
    for (let i=-126;i<105;i+=18) {
      const r = 24 + Math.abs(i)*.052;
      turn([[i-5,r-2],[i,r+1],[i+4,r]],i%36 ? leather : trim);
    }
    for (const y of [-147,-135,103,117,131]) turn([[y-8,26],[y-3,35],[y+3,35],[y+8,26]],trim);
    turn([[-250,0],[-203,40],[-178,41],[-156,28],[-138,25]],trim,0,0,8);
    stone(0,-193,21,35,29,c);
  }
  // A length of wire may run in any plane. Change the local frame for near-vertical lines.
  function wire(path,w,c,light=0) {
    const {sin,cos}=Math;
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
  const sides = [-1,1];
  // One cached mesh per item. Equipping it never takes a destination world.
  if (['camellia','heron','sunrise'].includes(id)) {
    const red = id === 'camellia', twin = id === 'heron';
    const c = red ? blood : twin ? moon : sun, trim = red ? brass : twin ? steel : gold;
    turn([[-359,0],[-352,30],[95,30],[121,0]],red ? 0x800d24 : twin ? 0x34395c : 0x92562d);
    for (const s of sides) {
      for (let i=-332;i<44;i+=42) for (const j of sides)
        edge([[-27*j,i,7],[0,i+21,12],[27*j,i+42,7]],black,iron,s*27);
      arc(0,109,red ? 85 : 109,13,trim,s*6,0,tau,.42);
      if (!red && !twin) for (let i=0;i<5;i++) edge([[s*36,107,6],[s*(72+i*12),132-i*6,12],[s*(114+i*14),218-i*16,0]],gold,pale);
    }
    for (const y of [-354,-336,93,114]) turn([[y-9,27],[y,37],[y+8,28]],trim);
    turn([[95,41],[114,115],[127,112],[138,43],[190,41]],trim,0,0,16);
    const curve = (y,w,x=0) => [x+180*((y-170)/1510)**2,y,w,w*.4];
    for (const s of twin ? sides : [0]) {
      const w = twin ? 22 : red ? 54 : 43, gap = s*38;
      edge([curve(154,w,gap),curve(460,w,gap),curve(930,w*.9,gap),curve(1310,w*.82,gap),curve(1550,w*.77,gap),curve(1680,0,gap+25)],red ? 0x692034 : iron,0xfff4dd);
      for (const f of sides) {
        edge([curve(185,0,gap),curve(300,9,gap),curve(900,7,gap),curve(1290,6,gap),curve(1590,0,gap)],c,c,f*w*.4,.8);
        if (red) for (let i=0;i<5;i++) {
          const y = 330+i*132;
          edge([curve(y-60,0,23),curve(y,18,48),curve(y+77,0,82)],black,brass);
        }
      }
    }
    stone(0,110,25,49,44,c);
    if (twin) for (let i=0;i<6;i++) star(...curve(290+i*189,13),0,moon);
    // Braided cords at the pommel and a chased collar at the foot of the blade.
    for (const s of sides) {
      edge([[0,-322,7],[s*44,-363,9],[s*90,-371,7],[s*114,-457,0]],trim,c);
      for (let i=0;i<3;i++) edge([[s*90,-371,4],[s*(101+i*13),-404,6],[s*(94+i*22),-482+i*17,0]],c,trim);
      if (!red && !twin) arc(0,166,86,7,gold,s*30,-.2,3.34);
    }
  } else if (['railgun','shotgun','carbine'].includes(id)) {
    const red = id === 'shotgun', twin = id === 'railgun';
    const c = red ? blood : twin ? 0x42e2ff : sun, shell = red ? 0xb9253a : twin ? 0x3476cc : 0xf4be56;
    const enamel = 0xe6f2ff, chrome = 0x92afbe, grip = 0x263041;
    // The stock drops toward the trigger. The bright pressure line runs all the way to the muzzle.
    edge([[-188,-412,0],[-166,-383,161,61],[-94,-240,132,61],[-74,-45,87,44],[0,164,99,69]],enamel,chrome);
    edge([[-191,-431,0],[-172,-412,169,63],[-149,-363,154,66]],grip,iron);
    edge([[-286,38,0],[-245,74,79,49],[-122,184,62,48],[-54,274,55,40]],grip,chrome);
    arc(-94,265,104,13,chrome,0,0,tau,1.13);
    edge([[-71,235,19],[-126,258,11],[-144,312,0]],shell,c);
    for (const s of sides) {
      const x = s*(twin ? 96 : 57), w = twin ? 32 : 54, end = twin ? 1570 : red ? 1210 : 1340;
      turn([[493,w],[end-72,w],[end-53,w+12],[end,w+12],[end+1,0]],chrome,x);
      turn([[end,0],[end+2,w-6],[end+4,w-6]],black,x);
      for (let y=end-125;y<end-34;y+=26) turn([[y,w],[y+4,w+6],[y+13,w+6],[y+16,w]],grip,x);
      for (const f of sides) edge([[x,574,0],[x,685,16],[x,end-116,11],[x,end-71,0]],c,c,f*w,.68);
    }
    edge([[0,-78,0],[0,5,102,69],[0,160,134,83],[0,501,126,80],[0,618,100,74],[0,755,0]],enamel,chrome);
    edge([[24,400,0],[19,620,108,69],[17,910,99,64],[20,994,0]],grip,chrome);
    for (const s of sides) {
      edge([[-214,-373,0],[-65,-188,49],[35,89,68],[47,368,82],[74,600,48],[82,859,0]],shell,enamel,s*69);
      edge([[-214,-370,0],[-59,-185,15],[45,86,18],[57,358,16],[84,661,0]],c,c,s*103,.7);
      for (let i=0;i<6;i++) {
        const y = 613+i*53;
        edge([[-94,y-25,2],[-47,y,21],[43,y+19,18],[98,y+14,0]],red ? shell : enamel,chrome,s*74);
      }
      if (red) for (let i=0;i<5;i++) edge([[86,i*103+109,16],[130,i*103+123,33],[171,i*103+194,0]],grip,chrome,s*41);
      if (twin) for (let i=0;i<4;i++) star(0,1000+i*104,24,s*12,c);
      if (!red && !twin) {
        arc(165,349,148,23,chrome,s*15,-1.78,1.84);
        arc(165,349,119,9,gold,s*15,-1.78,1.84);
        for (let i=0;i<4;i++) edge([[82,360,8],[165,446+i*34,27],[212,548+i*49,0]],enamel,gold,s*54);
      }
      arc(0,278,91,20,chrome,s*101);
    }
    stone(0,278,54,84,109,c);
    if (twin) {
      // Raised optic and cheek rest on the long-range railgun.
      edge([[88,95,24],[186,237,32],[188,414,27],[78,547,20]],enamel,chrome);
      turn([[86,0],[88,64],[159,64],[211,37],[422,37],[512,68],[581,68],[582,0]],grip,218);
      for (const y of [112,146,480,523,562]) turn([[y-8,60],[y,69],[y+8,60]],chrome,218);
      turn([[576,0],[584,51],[598,0]],c,218,0,12,.6);
    }
    if (red) {
      // Ribbed pump and a magazine below the chamber.
      edge([[-74,384,63],[-200,360,82],[-287,318,82],[-308,312,0]],grip,chrome);
      for (let i=0;i<3;i++) edge([[-120-i*48,268,0],[-140-i*48,356,9],[-160-i*48,438,0]],shell,c,-54);
      for (let i=0;i<6;i++) turn([[640+i*49,46],[647+i*49,64],[678+i*49,66],[686+i*49,47]],grip,-85);
    }
  } else if (id === 'vesper') {
    grip(sun,gold,0x462728);
    edge([[0,115,22],[0,285,84,27],[0,408,66,24],[0,460,78,24],[0,525,65,22],[0,1390,45,18],[0,1740,0]],steel,0xffefd0);
    // A cathedral window down the fuller, with a broken solar disc at the crossing.
    for (const s of sides) {
      edge([[0,220,35],[0,395,38],[0,542,24],[0,1330,13],[0,1590,0]],brass,gold,s*18);
      edge([[0,266,0],[0,438,17],[0,580,9],[0,1440,0]],pale,sun,s*28,.65);
      for (let i=0;i<4;i++) star(0,580+i*108,23-i*3,s*31,pale);
      arc(0,208,119,11,gold,s*30,-.36,3.5);
      for (let j=0;j<9;j++) {
        const t = .18+j*.348, p = (r,w) => [r*Math.cos(t),208+r*Math.sin(t),w];
        edge([p(103,0),p(128,11),p(j%2 ? 165 : 195,0)],gold,pale,s*31);
      }
      for (let i=0;i<5;i++) {
        const x = 338-i*43, y = 362-i*57;
        edge([[s*25,162,9],[s*104,162-i*10,29],[s*(x-55),y-75,22],[s*x,y,0]],i%2 ? brass : gold,pale);
      }
      edge([[0,100,8],[s*82,150,32],[s*224,198,17],[s*358,298,0]],brass,gold);
      arc(0,187,72,14,pale,s*47);
    }
    stone(0,187,46,74,53,sun);
  } else if (id === 'bloodletter') {
    // A long oxblood grip. Two talons cradle a garnet below the sharpened ricasso.
    grip(blood,brass,0x501124);
    turn([[-351,0],[-302,42],[-257,29],[-135,28],[-111,0]],0x451021);
    for(let y=-271;y<100;y+=25)turn([[y-11,26],[y,31],[y+6,28]],y%100===-71?gold:black);
    stone(0,-302,21,42,32,blood);
    const bevel=0xeac6ae, wine=0x79132c;
    const body=[[0,115,43,21],[0,259,91,42],[-6,396,126,44],[-16,616,98,35],[-8,1029,93,32],
      [15,1302,122,41],[36,1434,143,45],[21,1515,116,33],[-89,1715,0,0]];
    edge(body,0x362434,bevel);
    // Leave the cutting edge clean. Three broken hooks interrupt the back of the blade.
    for(const [x,y,r] of [[91,349,89],[73,498,57],[104,1184,95]]){
      edge([[x-48,y-83,0],[x,y,37],[x+r*.68,y+57,21],[x+r,y+147,0]],iron,0xc58b76);
    }
    for(const s of sides){
      edge([[s*9,130,36],[s*111,158,46],[s*192,233,31],[s*216,341,18],[s*196,418,0]],black,gold);
      edge([[s*52,130,0],[s*130,125,29],[s*206,51,0]],wine,bevel);
      edge([[s*9,190,18],[s*101,248,24],[s*148,351,0]],brass,gold,s*38);
      arc(0,202,65,10,gold,s*51,0,tau,1.46);
      for(const f of sides){
        const route=[[0,238,0],[-5,365,41],[-20,611,24],[4,829,17],[-19,1020,21],[27,1308,31],[42,1416,34],[-49,1630,0]];
        if(s===1){
          edge(route,black,0xa6573f,f*31);
          edge(route.map(([x,y,w])=>[x,y,w*.46]),blood,wine,f*48,.69);
          wire(route.slice(1,-1).map(([x,y,w])=>[x,y,f*(48+w*.23)]),3,0xffb18c,.86);
        }
        for(let j=0;j<3;j++){
          const y=300+j*54;
          edge([[s*15,y,0],[s*(74-j*8),y+45,13],[s*(104-j*7),y+117,0]],brass,bevel,f*42);
        }
        edge([[s*24+22,1291,0],[s*76+23,1404,12],[s*37+10,1513,7],[-65,1654,0]],wine,bevel,f*34);
        for(let j=0;j<5;j++)star(s*52-10,675+74*j,j===2?13:7,f*35,gold);
      }
    }
    stone(0,202,46,82,62,blood);
    stone(39,1414,22,60,47,blood);
    for(const f of sides)edge([[0,151,0],[0,204,10],[0,252,0]],black,black,f*131);
  } else if (id === 'thread') {
    grip(moon,steel,0x232340);
    // Two needles bow around a suspended sequence of stars.
    for (const s of sides) {
      edge([[0,137,27],[s*73,333,43],[s*50,571,30],[s*32,1110,25],[s*49,1365,31],[s*15,1660,12],[s*6,1740,0]],0x7276a5,0xe0faff);
      for (const f of sides) {
        edge([[0,220,0],[s*66,349,13],[s*48,588,8],[s*30,1100,6],[s*46,1372,10],[s*11,1680,0]],moon,0xe2fcff,f*18,.7);
        arc(0,149,101,9,steel,f*30);
      }
      edge([[s*8,124,12],[s*104,141,33],[s*219,255,25],[s*246,379,12],[s*211,461,0]],iron,steel);
      edge([[s*49,152,14],[s*136,114,24],[s*191,35,13],[s*166,-31,0]],steel,moon);
      stone(s*211,258,17,31,18,moon);
    }
    for (let i=0;i<8;i++) star(0,349+i*148,i%2 ? 12 : 23,0,moon);
    stone(0,159,36,88,36,moon);
  } else if (id === 'iris') {
    const {sin,cos}=Math, violet=0x9753e0, plum=0x421b69, teal=0x08777c, white=0xfff6d8;
    const gold=0xd58c35, pale=0xffdf89, iron=0x404052;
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
  } else if (id === 'heart') {
    arc(0,217,49,12,gold);
    for (const s of sides) {
      arc(s*84,56,95,17,gold,0,-.34,3.49);
      edge([[s*179,59,12],[s*154,-34,19],[s*82,-115,11],[0,-218,0]],brass,pale);
      for (let i=0;i<4;i++) {
        const x = s*(30+i*32);
        edge([[x,92,9],[x,152-i*6,15],[x+s*36,237-i*18,0]],brass,gold);
      }
      for (let i=0;i<3;i++) arc(0,-23,59+i*27,6,gold,s*52,0,tau,1.24);
    }
    stone(0,-19,54,106,36,sun);
  } else if (id === 'fang') {
    arc(0,190,50,13,brass);
    for (const s of sides) {
      edge([[s*90,112,21],[s*114,46,51],[s*135,-50,38],[s*99,-162,23],[s*20,-251,0]],bone,0xffe3af);
      turn([[35,43],[49,62],[91,64],[110,50],[122,0]],brass,s*109);
      stone(s*108,76,22,32,50,blood);
      arc(0,110,103,16,gold,s*23,0,tau,.52);
    }
    stone(0,56,41,86,35,blood);
  } else if (id === 'hour') {
    for (const s of sides) {
      for (const j of sides) edge([[j*125,182*s,9],[j*139,105*s,14],[j*107,0,12],[j*139,-105*s,14],[j*125,-182*s,9]],iron,steel,s*35);
      turn([[0,9],[s*69,75],[s*120,93],[s*169,68]],0x596495);
      turn([[s*149,0],[s*164,137],[s*177,142],[s*186,121],[s*195,128],[s*203,0]],gold);
      for (let i=0;i<5;i++) star((i-2)*33,112*s+(i%2)*22,9,92*s,moon);
      arc(0,0,67,9,gold,s*50);
    }
    stone(0,0,27,52,58,moon);
  } else if (pattern) pattern({ face, join, edge, turn, stone, arc, star, grip, wire });
  else throw new Error('Unknown item form '+id);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('alloy',new THREE.Float32BufferAttribute(alloy,4));
  g.computeVertexNormals(); g.computeBoundingBox(); meshes.set(id,g);
  return g;
}
