/* GREEN STEPS CUT INTO A HILL (the Sun Terraces; js/wild/dress/sun-terraces.js, terraces). No three in here: the workers and the page ask the same one (soil.js), so what is seen and what he stands on are one.
   The land's own net is 2.5 m; an edge of turf cannot be drawn on that. So where there are terraces the squares go four times finer, down to 16 cm (FINE; squares.js, worker.js, soil.js: near_), and every corner there carries a paint of its own (attribute `sod`, gpu/wild/ground.js): what is turf though it is steep, what is cut and still raw, and where a step has its edge.
   A terrace:
     ring [[x,z],...]       where the hill is stepped; soft: metres over which the steps rise out of it at the ring
     step, from             how high one is, and the height over the sea at which one begins
     side                   how many metres wide (seen from above) the side of a step is
     way: [a, b]            from a to b metres beside the edge of a way the steps begin: on the way itself the ground is what the plan says, so a track goes up through them as a ramp, and every step is open to it
     calm: [[x,z,r,soft]]   round places where nothing is stepped
     raw: [{y, ring}]       inside that ring the side of the step whose edge lies nearest to the height y is cut and not yet grown over
     dust: [{ring, soft, swept}]  a floor of pale stone dust; swept, 0 to 1: how far it is only earth swept clean
     mounds: [{at, steps:[[r,y,s],...], ring: how far from round}]  a hill of steps heaped up by hand: each step's edge at r metres from the middle, its top at y over the sea, its side s metres down for every metre out
   The lines follow the hill itself, but a smoothed one (B-spline over a net of NET metres), or they would shiver */
const NET=6,KNOT=1.25,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
export const FINE=.15625,EIGHTY=80;
const into=(R,x,z)=>{let o=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
const rim=(R,x,z)=>{let d=1e9;for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[j],b=R[i],X=b[0]-a[0],Z=b[1]-a[1],t=cl(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z),0,1);d=Math.min(d,Math.hypot(x-a[0]-X*t,z-a[1]-Z*t))}return into(R,x,z)?d:-d};
export class Terrace{
 // high(x,z): the country there without the steps; way(x,z): metres beyond the edge of the next way
 constructor(w,high,way){Object.assign(this,w);this.cuts=w.raw;this.high=high;this.beside=way;this.kept=new Map();const M=(w.mounds||[]).flatMap(m=>[[m.at[0]-60,m.at[1]-60],[m.at[0]+60,m.at[1]+60]]),X=[...w.ring,...M].map(p=>p[0]),Z=[...w.ring,...M].map(p=>p[1]);this.box=[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]}
 // the squares of 80 m that have to be fine for it
 squares(){const o=[],b=this.box;for(let i=Math.floor(b[0]/EIGHTY);i*EIGHTY<b[2];i++)for(let j=Math.floor(b[1]/EIGHTY);j*EIGHTY<b[3];j++){let yes=false;for(let u=0;u<=8&&!yes;u++)for(let v=0;v<=8&&!yes;v++)yes=this.much((i+u/8)*EIGHTY,(j+v/8)*EIGHTY)>0||this.heap((i+u/8)*EIGHTY,(j+v/8)*EIGHTY)>-1e8;if(yes)o.push([i,j])}return o}
 knot(i,j){const k=i*65536+j;let h=this.kept.get(k);if(h===undefined)this.kept.set(k,h=this.high(i*NET,j*NET));return h}
 smooth(x,z){const u=x/NET,v=z/NET,X=Math.floor(u),Z=Math.floor(v),w=t=>{const a=t*t,b=a*t;return[(1-3*t+3*a-b)/6,(4-6*a+3*b)/6,(1+3*t+3*a-3*b)/6,b/6]},A=w(u-X),B=w(v-Z);let s=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)s+=A[i]*B[j]*this.knot(X+i-1,Z+j-1);return s}
 much(x,z){const d=rim(this.ring,x,z);return d<=0?0:ease(d/this.soft)}
 // the heaped hills: how high they stand there, or nothing at all
 heap(x,z){let y=-1e9;for(const m of this.mounds||[]){const X=x-m.at[0],Z=z-m.at[1],l=Math.hypot(X,Z);if(l>95)continue;const a=Math.atan2(Z,X),q=l/(1+(m.ring||0)*(.6*Math.sin(a*2+1.1)+.4*Math.sin(a*3+.4)+.25*Math.sin(a*5+2)));for(const [r,top,s] of m.steps){const d=q-r;if(d<45)y=Math.max(y,top-Math.max(0,d)*s)}}return y}
 /* what goes evenly from spot to spot is worked out once every KNOT metres, when it is first asked for, and read between: how much of a step there is, the hill, how steep it is, metres to the way, to the rims of what is raw and of the dust. Asked anew for every corner, a square came seconds after he did */
 between(x,z){const b=this.box,m=this.wide??=6+(this.cuts?.length||0)+(this.dust?.length||0),w=this.nw??=Math.ceil((b[2]-b[0])/KNOT)+2,N=this.nodes??=new Float32Array(w*(Math.ceil((b[3]-b[1])/KNOT)+2)*m),o=this.o??=new Float32Array(m),u=(x-b[0])/KNOT,v=(z-b[1])/KNOT,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;let q=(j*w+i)*m;const A=q,B=q+m,C=q+w*m,D=C+m;if(!N[A])this.node(i,j,A);if(!N[B])this.node(i+1,j,B);if(!N[C])this.node(i,j+1,C);if(!N[D])this.node(i+1,j+1,D);const a=(1-f)*(1-g),p=f*(1-g),c=(1-f)*g,d=f*g;for(let k=1;k<m;k++)o[k]=N[A+k]*a+N[B+k]*p+N[C+k]*c+N[D+k]*d;return o}
 node(i,j,q){const N=this.nodes,x=this.box[0]+i*KNOT,z=this.box[1]+j*KNOT;N[q]=1;const k=N[q+1]=this.much(x,z);let e=q+6;for(const r of this.cuts||[])N[e++]=rim(r.ring,x,z);for(const r of this.dust||[])N[e++]=rim(r.ring,x,z);N[q+2]=this.smooth(x,z);N[q+3]=Math.hypot(this.smooth(x+.5,z)-this.smooth(x-.5,z),this.smooth(x,z+.5)-this.smooth(x,z-.5));N[q+4]=this.beside(x,z);let c=1;for(const [X,Z,r,s] of this.calm||[])c=Math.min(c,ease((Math.hypot(x-X,z-Z)-r)/s));N[q+5]=c}
 /* gives the height; and in this.sod, this.raw, this.edge, this.dust_, 0 to 1, what the paint wants to know */
 at(x,z,h){this.sod=this.raw=this.edge=this.dust_=0;const b=this.box;if(x<b[0]||z<b[1]||x>b[2]||z>b[3])return h;const O=this.between(x,z);let k=O[1];if(k>0){this.sod=Math.min(1,k*3);const c=O[5],w=O[4],[a,e]=this.way,y=O[2];/* the smoothed hill itself, and a track on it */h+=(y-h)*k*c;k*=c*ease((w-a)/(e-a));
   if(k>0){const S=this.step,g=O[3],u=(y-this.from)/S+.5,n=Math.floor(u),f=u-n,p=cl(this.side*g/S,.04,.6),/* the tread leans a little the way the hill does, so that rain runs off */lean=.10;const up=f-(1-p),t=up<0?f/(1-p)*lean:lean+(1-lean)*ease(.06+.9*(up/p)),Y=(n+t)*S+this.from;h+=(Y-h)*k;
    if(up>0){const q=up/p;this.edge=k*Math.exp(-(((q-.92)/.22)**2));let e=6;for(const r of this.cuts||[]){const d=O[e++];if(Math.abs((n+1)*S+this.from-r.y)>=S*.5)continue;if(d>0){/* a hand of turf hangs over it, here more and there less */const hang=.30+.10*Math.sin(x*2.1+z*1.3)+.08*Math.sin(x*4.7-z*3.9);this.raw=Math.max(this.raw,k*ease(d/1.2)*ease(q/.12)*ease((1-q)/hang))}}}}}
  let e=6+(this.cuts?.length||0);for(const q of this.dust||[]){const d=O[e++];if(d>-1)this.dust_=Math.max(this.dust_,ease(.5+d/q.soft/2)*(1-(q.swept||0)))}
  const y=this.heap(x,z);if(y>=h-.01){this.sod=1;h=Math.max(h,y)}return h}
}
