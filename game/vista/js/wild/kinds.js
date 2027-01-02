/* WHAT KIND OF GROUND LIES WHERE, in numbers. One list for the card (gpu/wild/ground.js paints with it), for the worker that colours the light copy (worker.js) and for the page (what lies under his boots). No three in here.
   The six grounds are the squares of assets/world/grounds.avif (tools/vista/world/grounds.mjs). A land of the plan (design/world/world.json: lands, covers) is a mixture of them: how much of each, how dry its grass is, how much snow lies on it. Ways, river beds, beaches and steep sides are not painted here: they follow from the ground itself */
export const GROUNDS=['turf','earth','sand','rock','floor','shingle'];
/* metres one square covers */export const SIZE=[2.4,2.6,2.6,4,4,2.2];
/* how the pictures are toned for the sun here (ground.js) */export const TONE=[[.60,.74,.50],[.62,.60,.54],[.90,.88,.84],[.72,.72,.72],[.95,.95,.95],[.74,.75,.76]];
/* the mean colour of each, as light (grounds.mjs says it), toned */export const MEAN=[[.072,.092,.027],[.208,.148,.095],[.446,.320,.216],[.270,.231,.181],[.082,.059,.026],[.219,.184,.141]].map((c,i)=>c.map((v,k)=>v*TONE[i][k]));
export const STRAW=[.170,.128,.056],SNOW=[.66,.70,.75];
/* turf, earth, sand, rock, floor of a wood, dry, snow */
export const LANDS={heath:[.62,.18,0,.20,0,.50,0],steppe:[.80,.20,0,0,0,.90,0],plain:[.85,.15,0,0,0,1,0],larch:[.50,.05,0,.15,.30,.55,0],rock:[.12,.10,0,.78,0,.50,0],snow:[0,0,0,.30,0,0,1],wheat:[.85,.15,0,0,0,1,0],canyon:[0,.35,.30,.35,0,.9,0],desert:[0,.05,.95,0,0,1,0],farm:[.90,.10,0,0,0,.16,0],marsh:[.62,.10,0,0,.28,.20,0],kettle:[.72,.05,0,.08,.15,.05,0],jungle:[.30,.04,0,0,.66,0,0],rain:[.35,.15,0,.50,0,.30,0]};
export const COVERS={dune:[.54,.16,.14,0,.16,.34,0],sand:[0,0,1,0,0,0,0],wood:[.16,.04,0,0,.80,.05,0],orchard:[.85,.15,0,0,0,.15,0],city:[.10,.40,0,.50,0,.5,0],clearing:[.92,.08,0,0,0,.05,0],/* trodden and swept */swept:[.06,.80,.06,0,.08,.6,0],moss:[.70,.03,0,0,.30,0,0],/* under trees so old that no grass grows: what they let fall, and wet bare earth between it */shade:[.05,.13,0,0,.82,0,0],/* the same with moss over it, where a little sun comes in */mossy:[.42,.05,0,0,.53,0,0],mangrove:[0,.20,.35,0,.45,0,0],/* bare rock down into the sea, no sand on it */reef:[0,0,0,1,0,0,0],/* a floor of pale stone chips */chips:[.03,.07,.34,.56,0,.7,0],reeds:[.60,.40,0,0,0,.6,0],sunflowers:[.5,.5,0,0,0,.4,0],burnt:[.15,.60,0,0,.25,.9,0],poppies:[.8,.2,0,0,0,.45,0],snowwood:[0,0,0,0,.45,0,.75],palms:[.35,0,.65,0,0,.35,0],ice:[0,0,0,.15,0,0,1],chalk:[.15,0,.35,.50,0,.7,0]};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// the two pictures the lands are painted into (worker.js), read at one spot
export class Kinds{
 constructor(n,half,A,B){Object.assign(this,{n,half,A,B});this.w=new Float32Array(7)}
 // turf, earth, sand, rock, floor, dry, snow
 at(x,z){const n=this.n,i=cl(Math.floor((x+this.half)/this.half/2*n),0,n-1),j=cl(Math.floor((z+this.half)/this.half/2*n),0,n-1),o=(j*n+i)*4,w=this.w,A=this.A,B=this.B;for(let k=0;k<4;k++)w[k]=A[o+k]/255;w[4]=B[o]/255;w[5]=B[o+1]/255;w[6]=B[o+2]/255;return w}
 // the mean colour the ground has there, by the same rules as on the card. h: how high, up: how level (1), way: metres to the edge of a way, below nought on it
 mean(x,z,h,up,way,to=[0,0,0]){const w=this.at(x,z),s=Math.max(1e-3,w[0]+w[1]+w[2]+w[3]+w[4]),rock=1-ss(.72,.86,up),beach=(1-ss(1.2,2.6,h))*(1-rock),on=way===undefined?0:1-ss(-.6,.6,way);for(let e=0;e<3;e++){const turf=MEAN[0][e]*(1-w[5])+STRAW[e]*w[5];let c=(turf*w[0]+MEAN[1][e]*w[1]+MEAN[2][e]*w[2]+MEAN[3][e]*w[3]+MEAN[4][e]*w[4])/s;c=c*(1-rock)+MEAN[3][e]*rock;c=c*(1-beach)+MEAN[2][e]*beach;c=c*(1-on)+MEAN[1][e]*on;to[e]=c*(1-w[6]*up)+SNOW[e]*w[6]*up}return to}
}
