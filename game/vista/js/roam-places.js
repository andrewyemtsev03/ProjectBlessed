// WHO LIVES WHERE. One line for each place one can roam (?roam=<name>); the rules are roam.js, how a creature is described ROAM.md.
//   packs   which creatures fill its `pack` areas, in turn: names of KINDS      lone   who stands at its `lone` spots, in turn: names of ALONE
//   gold    what one of its chests holds, from, to     anchors   only where the place's own anchors.json has none
// ANCHORS a place gives (anchors.json, metres): start {position,rotationY}, pack [{id,position,radius,kind?,size?}], lone [{id,position,rotationY,kind?}], chest [{id,position,rotationY}]. position may be [x,z] or [x,y,z]
export const KINDS={runner:()=>import('./roam-runner.js'),runner_trial:()=>import('./roam-trial.js').then(m=>({default:m.runner})),flyer:()=>import('./roam-trial.js').then(m=>({default:m.flyer})),stalker:()=>import('./roam-trial.js').then(m=>({default:m.stalker})),dead:()=>import('./roam-dead.js'),plain:()=>import('./roam-dead.js').then(m=>({default:m.plain}))};
export const ALONE={tyrant:()=>import('./roam-tyrant.js'),clubtail:()=>import('./roam-clubtail.js'),wheel:()=>import('./roam-wheel.js'),warner:()=>import('./roam-wheel.js').then(m=>({default:m.warner}))/* he only warns until he is provoked, and asks for the farther view: a trial of both */};
export const PLACES={
 shore:{name:'The Lost Shore',gpu:'./place-shore.js',packs:['dead'],lone:['wheel'],gold:[18,45]},
 // the trial ground: the red court of the Broken Wheels with stand-ins and anchors of its own. Nobody is led here but by the address
 1:{name:'The Red Court',gpu:'./place-court.js',packs:['dead'],lone:['wheel'],gold:[18,45],anchors:{water:{line:[[-14,-3],[14,-3]],sea:[0,-20]}/* a make-believe waterline for the trial of the stalkers */,
  start:{position:[.4,11.2],rotationY:3.1416},
  pack:[{id:'west',position:[-9.2,3.4],radius:3.1,size:6},{id:'gate',position:[-7.2,-8.6],radius:3.2,size:7},{id:'east',position:[8.6,-8.4],radius:3.2,size:8}],
  lone:[{id:'wheel',position:[10.2,3.2],rotationY:-1.6}],
  chest:[{id:'stall',position:[-13.4,8.4],rotationY:1.57},{id:'gate',position:[-10.2,-13.2],rotationY:0},{id:'arcade',position:[4.3,-12.9],rotationY:0},{id:'corner',position:[13.0,-11.0],rotationY:-.8},{id:'wagon',position:[12.6,6.0],rotationY:-1.2},{id:'wall',position:[7.4,12.6],rotationY:3.1416}]}}};
const Q=typeof location==='undefined'?new URLSearchParams():new URLSearchParams(location.search);
export const roams=(k=>k&&Object.hasOwn(PLACES,k)?k:null)(Q.get('roam')),here=roams&&PLACES[roams];
// whatever way they are written down, the same shape comes out: {start,pack,lone,chest}, each {id,x,z,yaw,r,..}
export function anchorsOf(place,own=here){const A=own.anchors||place.anchors?.roam||place.anchors||{},list=v=>Array.isArray(v)&&v.length&&typeof v[0]==='object'?v:v&&typeof v==='object'&&!Array.isArray(v)?v.position||v.at?[v]:Object.entries(v).map(([id,q])=>({id,...q})):v?[v]:[],one=(q,i,n)=>{const p=Array.isArray(q)?q:q.position||q.at||q.centre||[q.x,q.z];return{...Array.isArray(q)?{}:q,id:q.id??n+(i+1),x:p[0],z:p.length>2?p[2]:p[1],yaw:q.rotationY??q.yaw??0,r:q.radius??q.r??4}},all=(...k)=>k.map(k=>A[k]).filter(Boolean).flatMap(v=>list(v)).map((q,i)=>one(q,i,k[0]));
 /* where the water ends: place.water(x,z), or a line along its edge and one point out in it: water:{line:[[x,z]..],sea:[x,z]} */const line=A.water?.line?.map(p=>p.length>2?[p[0],p[2]]:p),sea=A.water?.sea&&(A.water.sea.length>2?[A.water.sea[0],A.water.sea[2]]:A.water.sea),off=line&&((x,z)=>{let best=1e9,side=1;for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],l=(c-a)**2+(d-b)**2||1,k=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l)),e=Math.hypot(x-a-(c-a)*k,z-b-(d-b)*k);if(e<best-1e-6){best=e;side=Math.sign((x-a)*(d-b)-(z-b)*(c-a))||1}}return best*side}),wet=off&&Math.sign(off(...sea))||1,water=place.water?(x,z)=>place.water(x,z):off?(x,z)=>-wet*off(x,z):null;
 return{water,start:all('start')[0],pack:all('pack','packs'),lone:all('lone','lones'),chest:all('chest','chests')}}
