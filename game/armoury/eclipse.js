import * as T from 'three';

export const finishes={
  silk:[0xffffff,.01,.86], obsidian:[0x211d26,.28,.28], shadow:[0x0b0811,.18,.5],
  gold:[0xe5a552,.88,.24], light:[0xffdf94,.84,.22], bronze:[0x8e4924,.73,.34],
  cord:[0xac1022,.04,.6], thread:[0xf43131,.04,.47], garnet:[0xff431b,.2,.19]
};
const {sin,cos,PI,sqrt}=Math;
const vec=a=>new T.Vector3(...a);
const polar=(a,r,z,x=0)=>[r*sin(a)+x*cos(a),r*cos(a)-x*sin(a),z];

// Rows are cross-sections. Keep a shared edge within a surface, split at folds.
function surface(rows){
  const g=new T.BufferGeometry(),w=rows[0].length,indices=[];
  for(let j=1;j<rows.length;j++)for(let i=1;i<w;i++){
    const k=j*w+i;
    indices.push(k-w-1,k-w,k,k-w-1,k,k-1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

export function eclipseParts(){
  const parts=[];
  let shift;
  function add(name,finish,g){parts.push({name,finish,g,shift:vec(shift)});}
  function tube(name,finish,pts,r,steps=22){
    add(name,finish,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)),steps,r,8));
  }
  function oval(name,finish,center,scale){
    add(name,finish,new T.SphereGeometry(1,32,20).scale(...scale).translate(...center));
  }
  function band(name,finish,x,y,r,h){
    add(name,finish,new T.CylinderGeometry(r,r,h,36).translate(x,y,0));
  }

  // Eight leaves between nine ribs. Each half-pleat has a separate normal.
  const step=.327;
  for(let i=-4;i<4;i++){
    const a=(i+.5)*step;
    shift=polar(a,240,-220);
    for(let j=0;j<4;j++){
      const edge=(u,v)=>polar((i+(j+u)/4)*step,231+v*385,((j+u)%2)*(14+v*20)-25);
      const rows=[0,1].map(v=>[edge(0,v),edge(1,v)]);
      const g=surface(rows);
      g.setAttribute('uv',new T.Float32BufferAttribute(rows.flat().flatMap(([x,y])=>[.5+x/1220,(644-y)/562]),2));
      add('Pleat '+(4*(i+4)+j+1),'silk',g);
      for(const k of [0,1])tube('Gilt hem','bronze',rows[k],2,2);
    }
  }

  // Spine and gilded cutting edge share a curved centre line. Local sections
  // taper in width and thickness independently toward each flame tip.
  for(let i=-4;i<=4;i++){
    const a=i*step, s=i<0?-1:1;
    shift=polar(a,100,150);
    // The rear stay clamps the valley of each pleat against the rib.
    tube('Backing stay '+(i+5),'bronze',[polar(a,80,-29),polar(a,240,-28),polar(a,616,-28)],5);
    for(const r of [238,391]){
      const bridge=polar(a,r,0);
      oval('Clasp', 'gold',bridge,[6,6,34]);
    }
    const curve=new T.CatmullRomCurve3([[0,8,9],[0,210,10],[0,360,8],[-10,461,11],
      [-29,535,22],[-21,596,43],[17,650,41],[38,714,22],[29,761,10],[-4,802,.1]].map(vec));
    const section=t=>{
      const {x,y,z:w}=curve.getPoint(t);
      const axis=curve.getTangent(t);
      const d=Math.min(1,w/8);
      return (f,h)=>polar(a,y-axis.x*w*f,17+h*d,s*(x+axis.y*w*f));
    };
    const outline=[[-1,0],[-.74,7],[0,14],[.75,7],[1,0],[.75,-7],[0,-13],[-.74,-7],[-1,0]];
    const rib=surface(samples(80,t=>outline.map(([f,h])=>section(t)(f,h))));
    add('Tail '+(i+5),'obsidian',rib);
    for(const side of [-1,1]){
      add('Flame bevel','gold',surface(samples(58,u=>{
        const q=section(.12+.88*u);
        return [[-1.035,0],[-.79,7.7],[-.42,11.4]].map(([f,h])=>q(f,h*side));
      })));
      add('Polished edge','light',surface(samples(64,u=>{
        const q=section(.06+.94*u);
        return [q(.84,5.8*side),q(1.025,0)];
      })));
      add('Inlaid spine','gold',surface(samples(50,u=>{
        const q=section(.06+.83*u),width=.11*sin(PI*u);
        return [q(-width,14.4*side),q(width,14.4*side)];
      })));
    }
    const inlay=(r,x)=>polar(a,r,32,x*s);
    tube('Flame scroll','gold',[[524,-23],[583,-29],[632,21],[619,32],[593,18],[604,6]].map(([r,x])=>inlay(r,x)),2.5);
    tube('Inner curl','bronze',[[531,-23],[562,-8],[587,-8],[598,2],[605,17]].map(([r,x])=>inlay(r,x)),2);
    tube('Ferrule','gold',[[165,0],[201,-10],[235,0],[201,10],[165,0]].map(([r,x])=>inlay(r,x)),3);
    oval('Ferrule jewel','garnet',inlay(201,0),[4,5,3]);
  }

  shift=[0,-180,0];
  band('Lacquer handle','shadow',0,-172,31,346);
  for(const sign of [-1,1]){
    tube('Crisscross wrap','cord',samples(112,t=>[sign*32*cos(6*PI*t),-321+238*t,32*sin(6*PI*t)]),6,144);
  }
  for(const y of [-325,-84]){
    band('Grip mount','bronze',0,y,36,30);
    for(const d of [-13,12])band('Chased rim','gold',0,y+d,38,6);
  }
  shift=[0,0,-120];
  for(const [r,z,h,f] of [[81,0,64,'obsidian'],[75,-34,12,'gold'],[66,-42,11,'shadow'],[29,-50,16,'gold']]){
    add('Pivot '+r,f,new T.CylinderGeometry(r,r,h,48).rotateX(PI/2).translate(0,0,z));
  }
  for(let j=0;j<9;j++){
    const a=2*PI*j/9;
    tube('Seal ray','gold',[polar(a,30,-51),polar(a+.17,46,-51),polar(a,61,-51),polar(a-.06,46,-51),polar(a,30,-51)],2);
  }
  oval('Seal','garnet',[0,0,-60],[18,18,9]);

  for(const side of [-1,1]){
    const x=side*125;
    shift=[side*172,-80,0];
    const wing=pts=>pts.map(([u,v])=>[side*u,v,37]);
    tube('Temple curl','bronze',wing([[45,-8],[95,21],[119,5],[99,-11],[91,4],[132,24],[167,54]]),10);
    tube('Temple filigree','light',wing([[52,-16],[92,17],[118,4],[107,-17],[126,-6],[160,38]]).map(([u,v])=>[u,v,46]),3);
    tube('Suspension','gold',[[x,14,27],[x,-3,8],[x,-26,0]],6);
    add('Tassel ring','gold',new T.TorusGeometry(21,4,10,36).translate(x,-42,0));
    shift=[side*228,-182,0];
    oval('Knot','thread',[x,-73,0],[12,15,12]);
    band('Tassel cap','bronze',x,-100,19,35);
    for(const d of [-18,-10,12])band('Cap bead','gold',x,-100+d,23,5);
    for(let k=0;k<26;k++){
      const phi=2*PI*k/26,len=202+19*sin(13.8*k);
      const strand=samples(10,t=>[
        x+side*(59*t*t+9*sin(t*5))+(13+31*t*t)*cos(phi+.45*t),
        -119-len*t,(13+20*t)*sin(phi+.45*t)]);
      tube('Silk fringe '+k,k%4===0?'thread':'cord',strand,3.9,12);
    }
  }

  // Tapered muzzle, wide cheeks and narrow brow of the sleeping fox.
  shift=[0,-108,350];
  const maskStart=parts.length;
  const head=new T.CatmullRomCurve3([[-59,1,96],[-53,20,112],[-19,46,106],[11,74,91],
    [54,78,88],[86,62,79],[102,32,62],[106,.1,52]].map(vec));
  function face(t,f){
    const {x:y,y:w,z:h}=head.getPoint(t);
    return [w*f,y,41+(h-41)*sqrt(Math.max(0,1-f*f))];
  }
  add('Kitsune mask','obsidian',surface(samples(45,t=>samples(60,u=>{
    const p=face(t,sin(2*PI*u));
    if(cos(2*PI*u)<0)p[2]=41+(p[2]-41)*-.36;
    return p;
  }))));
  oval('Nose','shadow',[0,-42,116],[13,8,9]);
  for(const s of [-1,1]){
    const ear=(t,k)=>[s*(54+11*t+27*(1-t)*k),54+102*t,54+15*t+9*k*k];
    add('Fox ear','obsidian',surface(samples(14,t=>samples(12,u=>ear(t,2*u-1)))));
    tube('Ear gilding','gold',[ear(0,-1),ear(.6,-1),ear(1,0),ear(.6,1),ear(0,1)],4);
    tube('Ear lining','bronze',[ear(.22,-.68),ear(.73,-.45),ear(.86,0),ear(.35,.65)],3);
    const stroke=(name,coords,r,f)=>tube(name,f,coords.map(([t,k])=>{
      const p=face(t,s*k);p[2]+=2;return p;
    }),r);
    stroke('Sleeping eye',[[.37,.16],[.424,.31],[.45,.58],[.487,.74],[.55,.83]],5,'shadow');
    stroke('Eye gilding',[[.355,.17],[.405,.32],[.434,.58],[.472,.74],[.53,.83]],2.3,'light');
    stroke('Cheek marking',[[.185,.32],[.29,.48],[.34,.72],[.38,.84]],2.6,'gold');
    stroke('Brow',[[.51,.1],[.6,.28],[.69,.18],[.76,.14]],2.4,'gold');
  }
  tube('Forehead crest','light',[[.54,0],[.64,-.11],[.77,0],[.64,.11],[.54,0]].map(([t,k])=>face(t,k)),3,20);
  for(const {g} of parts.slice(maskStart))g.scale(1.1,1.12,1).translate(0,-13,6);
  return parts;
}
