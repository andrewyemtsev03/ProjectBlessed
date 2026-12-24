import * as T from 'three';

// Cherry Pop. Coordinates follow the approved side drawing, with depth toward the viewer.
// Each part has its own finish, origin and displacement in the exploded view.
export const finishes = {
  lacquer:[0xeb124f,.16,.23], wine:[0x670d2a,.08,.30], dark:[0x280f25,.53,.33],
  silver:[0xd2ddea,.95,.18], steel:[0x8695ad,.90,.26], gold:[0xffb63e,.91,.22],
  champagne:[0xffdaae,.71,.24], glass:[0xff50ae,.06,.10], fruit:[0xd70a35,.13,.15]
};

const pi=Math.PI;
const point=([x,y,z=0])=>new T.Vector3(x,-y,z);
function path(commands){
  const s=new T.Shape();
  s.moveTo(commands[0][0],-commands[0][1]);
  for(const [x,y,a,b,c,d] of commands.slice(1)){
    if(c!==undefined) s.bezierCurveTo(x,-y,a,-b,c,-d);
    else if(a!==undefined) s.quadraticCurveTo(x,-y,a,-b);
    else s.lineTo(x,-y);
  }
  s.closePath();
  return s;
}

// Weld matching bevel vertices for continuous highlights across the profile.
function mould(shape,depth,bevel){
  const raw=new T.ExtrudeGeometry(shape,{depth,curveSegments:20,bevelThickness:bevel,
    bevelSize:bevel,bevelSegments:6}).translate(0,0,-depth/2);
  const points=[], indices=[], seen=new Map(), p=new T.Vector3();
  const a=raw.attributes.position;
  for(let k=0;k<a.count;k++){
    p.fromBufferAttribute(a,k);
    const key=p.toArray().map(x=>Math.round(x*1000)).join('/');
    if(!seen.has(key)){seen.set(key,points.length/3);points.push(p.x,p.y,p.z);}
    indices.push(seen.get(key));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function cherryParts(){
  const parts=[];
  let shift=[0,0,0];
  function add(name,finish,g){
    parts.push({name,finish,g,shift:point(shift)});
  }
  function plate(name,finish,coords,depth,bevel,z=0){
    add(name,finish,mould(path(coords),depth,bevel).translate(0,0,z));
  }
  function jewel(name,finish,x,y,z,w,h,d){
    add(name,finish,new T.SphereGeometry(1,40,24).scale(w,h,d).translate(x,-y,z));
  }
  function wire(name,finish,points,r){
    const line=new T.CatmullRomCurve3(points.map(point));
    add(name,finish,new T.TubeGeometry(line,40,r,12,false));
  }
  function turned(name,finish,profile,flute=0){
    const g=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),120);
    const p=g.attributes.position;
    if(flute){
      for(let i=0;i<p.count;i++){
        const x=p.getX(i), z=p.getZ(i), a=Math.atan2(x,z);
        const groove=Math.max(0,(Math.cos(6*a)+.45)/1.45);
        const scale=1-flute*groove*groove;
        p.setXYZ(i,x*scale,p.getY(i),z*scale);
      }
      g.computeVertexNormals();
      const n=g.attributes.normal;
      for(let j=0;j<profile.length;j++){
        const end=p.count-profile.length+j;
        const avg=new T.Vector3().fromBufferAttribute(n,j).add(new T.Vector3().fromBufferAttribute(n,end)).normalize();
        for(const k of [j,end]) n.setXYZ(k,avg.x,avg.y,avg.z);
      }
    }
    add(name,finish,g.rotateZ(-pi/2).translate(0,-283,0));
  }
  function collar(name,finish,x,width,inner,outer,b){
    const l=x-width/2,r=x+width/2;
    turned(name,finish,[[l,inner],[l,outer-b],[l+.3*b,outer-.3*b],[l+b,outer],
      [r-b,outer],[r-.3*b,outer-.3*b],[r,outer-b],[r,inner],[l,inner]]);
  }

  // The shell is open from side to side. A dark liner sits behind the drum.
  const body=path([[247,315],[238,242,354,138,489,78],[645,10,825,22,927,102],
    [1012,169,1010,183,1106,183],[1106,377],[1000,377,957,495,859,495],
    [636,495],[508,479,544,314,404,317],[330,316,303,426,247,315]]);
  body.holes.push(path([[521,187],[521,91,562,76,650,76],[810,76],[932,76,960,135,960,194],
    [960,369],[960,451,920,465,850,465],[632,465],[558,465,521,432,521,372]]));
  add('Candy shell','lacquer',mould(body,158,13));
  for(const sign of [-1,1]){
    const rim=body.holes[0].getPoints(20).map(q=>new T.Vector3(q.x,q.y,sign*91));
    rim.pop();
    const spline=new T.CatmullRomCurve3(rim,true);
    add('Window piping '+sign,'champagne',new T.TubeGeometry(spline,160,4.5,8,true));
  }
  shift=[-130,-45,0];
  plate('Swept fin','silver',[[108,187],[173,128,260,134,349,174],[271,290],[212,218,170,193,108,187]],62,9);
  shift=[0,0,310];
  turned('Inner spindle','dark',[[485,0],[485,72],[1000,72],[1000,0]]);
  collar('Rear socket','steel',520,32,56,137,6);
  collar('Front socket','steel',952,42,56,137,6);
  turned('Drum shadow','dark',[[531,0],[531,138],[537,146],[938,146],[944,138],[944,0]]);
  turned('Scalloped drum','silver',[[547,151],[547,159],[550,167],[558,171],[568,172],
    [817,172],[824,170],[830,164],[830,151],[547,151]],.088);
  turned('Drum rim','steel',[[840,148],[840,163],[845,169],[851,171],[901,171],
    [910,167],[915,159],[915,148],[840,148]],.088);
  collar('Drum rear reveal','steel',542,13,132,160,4);
  collar('Drum front reveal','silver',922,14,132,159,4);

  shift=[134,0,0];
  turned('Lens housing','lacquer',[[1036,0],[1036,105],[1078,121],[1124,124],[1368,124],[1375,115],[1375,0]]);
  for(const [j,x,w,r] of [[1,1123,48,161],[2,1236,69,194],[3,1354,49,149]]){
    shift=[145*j,0,0];
    collar('Gasket '+j,'wine',x,w+18,117,131,6);
    collar('Chrome halo '+j,'silver',x,w,120,r,9);
    for(const side of [-1,1]){
      jewel('Stud seat '+j+' '+side,'steel',x,283,side*(r-2),20,20,6);
      jewel('Stud '+j+' '+side,'silver',x,283,side*(r+1),16,16,10);
    }
  }
  shift=[550,0,0];
  collar('Lens bezel','dark',1380,23,99,128,6);
  collar('Inner silver lip','silver',1392,12,99,117,4);
  shift=[684,0,0];
  jewel('Bubble lens','glass',1377,283,0,105,108,108);

  shift=[-85,208,0];
  const handle=[[335,345],[401,284,510,345,579,461],[441,483,412,631,439,722],
    [386,777,237,801,176,745],[128,613,319,496,335,345]];
  plate('Grip frame','champagne',handle,117,16);
  const insert=[[354,367],[405,323,487,360,538,449],[431,485,387,624,413,711],
    [367,750,252,772,194,734],[164,612,337,500,354,367]];
  const heart=[[326,571],[297,519,236,553,274,604],[328,660],
    [379,603],[422,547,352,524,326,571]];
  const sparkle=[[475,116],[422,177,401,189,336,226],[409,206,425,213,459,258],
    [448,199,460,183,509,169],[458,174,459,158,475,116]];
  for(const side of [-1,1]){
    shift=[-85,208,side*123];
    plate('Burgundy scale '+side,'wine',insert,14,12,side*78);
    jewel('Grip screw rim '+side,'steel',444,419,side*98,42,42,13);
    jewel('Grip screw '+side,'silver',444,419,side*106,31,31,16);
    shift=[-85,208,side*216];
    plate('Heart setting '+side,'champagne',heart,6,8,side*101);
    plate('Heart cabochon '+side,'glass',heart,9,5,side*111);
    shift=[0,0,side*95];
    plate('Star '+side,'champagne',sparkle,7,3,side*94);
    for(const [x,y,r] of [[366,276,14],[498,119,10]])
      jewel('Shell pin '+side+' '+x,'silver',x,y,side*93,r,r,r*.7);
  }
  shift=[-85,265,0];
  plate('Heel cap','silver',[[166,733],[250,787,373,754,448,716],[448,741],
    [367,795,233,814,172,756]],132,6);
  shift=[90,146,0];
  wire('Guard','silver',[[410,542,0],[498,640,0],[619,679,0],[753,625,0],[782,525,0],[767,481,0]],20);
  plate('Crescent','lacquer',[[533,480],[624,478],[576,562,653,609],[586,618,563,528,530,515]],43,7);

  shift=[-85,332,0];
  add('Eyelet','gold',new T.TorusGeometry(26,7,12,48).translate(222,-783,78));
  shift=[-85,389,0];
  add('Connecting link','gold',new T.TorusGeometry(18,6,12,40).rotateY(pi/2).translate(222,-813,78));
  wire('Left stem','gold',[[222,827,78],[192,846,62],[178,901,61]],6);
  wire('Right stem','gold',[[222,827,78],[249,841,58],[277,895,58]],6);
  plate('Leaf','gold',[[227,823],[273,801,319,827,345,873],[290,864,249,869,227,823]],9,4,68);
  wire('Leaf vein','champagne',[[234,815,77],[277,834,77],[329,865,77]],2);
  jewel('Cherry left','fruit',170,933,61,57,59,56);
  jewel('Cherry right','fruit',281,924,58,56,58,56);
  // Give the large polished faces a shallow crown while keeping their mounting edges flush.
  for(const {name,g} of parts){
    const radius=name==='Candy shell'?850:name.startsWith('Burgundy')?540:
      name.startsWith('Heart')?133:name.startsWith('Star')?170:0;
    if(!radius) continue;
    g.computeBoundingBox();
    const center=g.boundingBox.getCenter(new T.Vector3());
    const {position:p,normal:n}=g.attributes;
    for(let i=0;i<p.count;i++){
      const v=new T.Vector3().fromBufferAttribute(n,i);
      const k=Math.abs(v.z)/radius;
      v.x+=(p.getX(i)-center.x)*k*(radius===850?.3:1);
      v.y+=(p.getY(i)-center.y)*k;
      n.setXYZ(i,...v.normalize().toArray());
    }
  }
  return parts;
}
