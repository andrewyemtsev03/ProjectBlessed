/* THE JOINTS OF THE HANGED (js/place-ringers.js, gpu/ringers-ropes.js). Their models are still figures, built straight (tools/vista/ringers/props/ringers.py, Man: where the bones are). Here they get what makes a dead man of a doll: a neck that has given way, a back that sags, arms and legs that are loose in their joints.
   join(m)      every corner of a mesh learns what it hangs on: aLimb = (arm, which side: 0 or 1, leg, head), each 0..1 and soft over a joint. Its normals are turned into the pose, and pose(m) does the same to a shape that has no joints later (the one that throws his shadow)
   POSES        how each of the ten hangs, set by hand
   Limbs        what moves about that pose: 24 numbers a body, six vec4 (limbShape below reads them): head forward, head aside, twist of the hips against the chest, tone | back forward, aside, 0, 0 | left arm forward, out, elbow, 0 | right arm | left leg forward, out, knee, 0 | right leg. Radians; "out" is toward +X, forward +Z
   Nothing here knows a rule: who hangs where is the business of the ropes. */
import * as THREE from 'three';
import {attribute,varyingProperty,uniform,vec3,float,mix,smoothstep,sin,cos,min} from 'three/tsl';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const SH=[.160,-.205,-.010],EL=[.198,-.487,-.022],HIP=[.080,-.800,0],KNEE=[.086,-1.195,.026],NAPE=[0,-.115,.005],BACK=[0,-.360,-.02];
// head [forward, aside], back [forward, aside], arms: left and right [forward, out (positive: away from him), elbow], legs: left and right [forward, out, knee], tone: how dark his clothes have become
export const POSES={
 habit_bare:{head:[.34,-.52],back:[-.10,.05],arms:[[-.02,-.05,.16],[.06,-.07,.34]],legs:[[.16,-.03,.34],[.05,-.02,.16]],tone:.78},
 work_a:{head:[.26,.58],back:[-.14,-.05],arms:[[.08,-.04,.38],[-.04,-.06,.14]],legs:[[.04,0,.12],[.16,-.04,.34]],tone:.62},
 habit_hood:{head:[.52,.30],back:[-.12,-.04],arms:[[0,-.06,.22],[-.03,-.05,.28]],legs:[[.06,-.02,.18],[.18,-.05,.36]],tone:.80},
 habit_old:{head:[.60,.18],back:[-.18,.03],arms:[[.07,-.07,.42],[.02,-.05,.22]],legs:[[.10,-.02,.22],[.03,-.04,.14]],tone:.92},
 work_b:{head:[.30,-.46],back:[-.10,.06],arms:[[-.05,-.05,.12],[.08,-.04,.36]],legs:[[.18,-.04,.38],[.04,-.01,.12]],tone:.80},
 work_e:{head:[.44,.44],back:[-.15,-.06],arms:[[.04,-.07,.20],[-.04,-.05,.14]],legs:[[.08,-.03,.22],[.20,-.03,.44]],tone:.60},
 habit_dark:{head:[.46,-.38],back:[-.12,.04],arms:[[-.02,-.05,.18],[.05,-.07,.30]],legs:[[.14,-.04,.30],[.04,-.01,.14]],tone:1},
 work_c:{head:[.24,-.60],back:[-.16,.07],arms:[[.06,-.06,.32],[-.03,-.04,.16]],legs:[[.05,-.01,.16],[.24,-.05,.50]],tone:.64},
 habit_torn:{head:[.36,.56],back:[-.13,-.06],arms:[[-.04,-.04,.14],[.09,-.07,.36]],legs:[[.24,-.05,.46],[.10,-.02,.24]],tone:.72},
 work_d:{head:[.54,-.28],back:[-.11,.04],arms:[[.04,-.06,.28],[0,-.05,.20]],legs:[[.05,-.02,.14],[.17,-.05,.36]],tone:.78}};
/* the pose as the 24 numbers */
export const still=who=>{const p=POSES[who]||POSES.work_b,f=new Float32Array(24);f.set([...p.head,0,p.tone,...p.back,0,0]);for(let i=0;i<2;i++){const k=i?1:-1,a=p.arms[i],l=p.legs[i];f.set([a[0],k*a[1],a[2],0],8+i*4);f.set([l[0],k*l[1],l[2],0],16+i*4)}return f};

/* ---- what a corner hangs on. c: the mesh is cloth ('cloth'), flesh ('skin') or rope ('rope') ---- */
const seg=(x,y,z,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)},WR=[.203,-.742,.018],FI=[.200,-.90,.045];
const weigh=(G,c)=>{const P=G.attributes.position,N=G.attributes.normal,n=P.count,I=G.index?.array,to=new Int32Array(n),by=new Map();let m=0;/* the seams of the paint are no seams of the cloth */for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2e3)+4096*(Math.round(P.getY(i)*2e3)+4096*Math.round(P.getZ(i)*2e3));let j=by.get(k);if(j===undefined)by.set(k,j=m++);to[i]=j}
 const W=[0,1,2,3].map(()=>new Float32Array(m)),seen=new Uint8Array(m);for(let i=0;i<n;i++){const j=to[i];if(seen[j])continue;seen[j]=1;const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=x<0?-1:1,X=x*k,nx=N.getX(i)*k;
  /* an arm: nearer to its bones than to his side; where sleeve and gown touch, the sleeve is the one that looks inward */const arm=Math.min(seg(X,y,z,SH,EL),seg(X,y,z,EL,WR),seg(X,y,z,WR,FI))-.052,side=(Math.hypot(X,z*1.35)-(c==='skin'?.118:.132));W[0][j]=c!=='rope'&&y<-.215&&X>.115&&arm<side+(Math.abs(nx)>.35&&X<.20?(nx<0?.05:-.04):0)?1:0;
  W[1][j]=x<0?0:1;W[2][j]=ss(-.74,-.92,y)*(W[0][j]?0:1);W[3][j]=c==='rope'?0:ss(-.175,-.105,y)*ss(.185,.11,X)}
 /* and soft along the cloth, over a hand's breadth */if(I){const E=new Int32Array(I.length*2);for(let i=0;i<I.length;i+=3)for(let q=0;q<3;q++){E[(i+q)*2]=to[I[i+q]];E[(i+q)*2+1]=to[I[i+(q+1)%3]]}
  /* his hand lies against the skirt or the breeches: what is no arm up to the shoulder is none */{const Y=new Float32Array(m).fill(-9),on=W[0];for(let i=0;i<n;i++)Y[to[i]]=Math.max(Y[to[i]],P.getY(i));const ok=new Uint8Array(m);for(let i=0;i<m;i++)if(on[i]&&Y[i]>-.42)ok[i]=1;for(let go=true;go;){go=false;for(let e=0;e<E.length;e+=2){const a=E[e],b=E[e+1];if(on[a]&&on[b]&&ok[a]!==ok[b]){ok[a]=ok[b]=1;go=true}}}for(let i=0;i<m;i++)if(on[i]&&!ok[i]){on[i]=0;W[2][i]=ss(-.74,-.92,Y[i])}}const S=new Float32Array(m),C=new Uint16Array(m),even=(w,times)=>{for(let t=0;t<times;t++){S.fill(0);C.fill(0);for(let e=0;e<E.length;e+=2){const a=E[e],b=E[e+1];S[a]+=w[b];C[a]++;S[b]+=w[a];C[b]++}for(let i=0;i<m;i++)if(C[i])w[i]=w[i]*.4+.6*S[i]/C[i]}};even(W[0],c==='skin'?4:9);even(W[1],c==='skin'?2:26);even(W[2],6);even(W[3],5)}
 const A=new Float32Array(n*4);for(let i=0;i<n;i++)for(let q=0;q<4;q++)A[i*4+q]=W[q][to[i]];return A};
/* ---- the same turns twice: here for the processor, below for the card ---- */
const hinge=(v,o,f,s,n)=>{let c=Math.cos(f),q=Math.sin(f),x,y=v.y-(n?0:o[1]),z=v.z-(n?0:o[2]);v.y=y*c+z*q+(n?0:o[1]);v.z=z*c-y*q+(n?0:o[2]);c=Math.cos(s);q=Math.sin(s);x=v.x-(n?0:o[0]);y=v.y-(n?0:o[1]);v.x=x*c-y*q+(n?0:o[0]);v.y=y*c+x*q+(n?0:o[1])};
export const turn=(v,L,a,sd,l,h,y0,n=false)=>{const k=sd<.5?-1:1,A=8+(sd<.5?0:4),m=(i)=>L[16+i]+(L[20+i]-L[16+i])*sd,on=(p)=>[p[0]*k,p[1],p[2]];
 if(a>0){hinge(v,on(EL),L[A+2]*ss(-.43,-.55,y0)*a,0,n);hinge(v,on(SH),L[A]*a,L[A+1]*a,n)}
 if(l>0){const at=p=>[p[0]*(sd*2-1),p[1],p[2]];hinge(v,at(KNEE),-m(2)*ss(-1.10,-1.29,y0)*l,0,n);hinge(v,at(HIP),m(0)*l,m(1)*l,n)}
 const b=ss(-.28,-.66,y0)*(1-a);hinge(v,BACK,L[4]*b,L[5]*b,n);const w=L[2]*ss(-.30,-.95,y0)*(1-a),c=Math.cos(w),q=Math.sin(w),x=v.x,z=v.z;v.x=x*c+z*q;v.z=z*c-x*q;
 if(h>0)hinge(v,NAPE,-L[0]*h,-L[1]*h,n);return v};
export function join(m,who,c){const G=m.geometry,P=G.attributes.position,N=G.attributes.normal,n=P.count,A=weigh(G,c),L=still(who),v=new THREE.Vector3();G.setAttribute('aLimb',new THREE.BufferAttribute(A,4));for(let i=0;i<n;i++){v.fromBufferAttribute(N,i);turn(v,L,A[i*4],A[i*4+1],A[i*4+2],A[i*4+3],P.getY(i),true).normalize();N.setXYZ(i,v.x,v.y,v.z)}N.needsUpdate=true}
export function pose(G,who){const H=G.clone(),P=H.attributes.position,A=weigh(G,'cloth'),L=still(who),v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);turn(v,L,A[i*4],A[i*4+1],A[i*4+2],A[i*4+3],v.y);P.setXYZ(i,v.x,v.y,v.z)}H.computeBoundingSphere();H.computeBoundingBox();return H}
/* ---- and on the card ---- */
const NONE=new Float32Array(24),row=i=>{/* each row a vector of its own, or all six would be the last */const v=new THREE.Vector4();return uniform(new THREE.Vector4()).onObjectUpdate(({object})=>v.fromArray(object.userData.limbs||NONE,i*4))},U=[0,1,2,3,4,5].map(row);
export const vRest=varyingProperty('vec3','vRest'),vTone=varyingProperty('float','vTone');
const bends=(p,o,f,s)=>{const q=p.sub(o).toVar(),c=cos(f).toVar(),n=sin(f).toVar(),y=q.y.mul(c).add(q.z.mul(n)).toVar(),z=q.z.mul(c).sub(q.y.mul(n));const r=vec3(q.x,y,z).toVar();if(s){const d=cos(s).toVar(),e=sin(s).toVar();r.assign(vec3(r.x.mul(d).sub(r.y.mul(e)),r.y.mul(d).add(r.x.mul(e)),r.z))}p.assign(r.add(o))};
export const limbShape=P=>{const w=attribute('aLimb','vec4'),p=P.toVar(),y=P.y,a=w.x,sd=w.y,k=sd.mul(2).sub(1).toVar(),K=mix(float(-1),1,sd.step(.5).oneMinus()).toVar(),arm=mix(U[2],U[3],sd.step(.5).oneMinus()).toVar(),leg=mix(U[4],U[5],sd).toVar();vRest.assign(P);vTone.assign(U[0].w);
 bends(p,vec3(K.mul(EL[0]),EL[1],EL[2]),arm.z.mul(smoothstep(-.55,-.43,y).oneMinus()).mul(a));bends(p,vec3(K.mul(SH[0]),SH[1],SH[2]),arm.x.mul(a),arm.y.mul(a));
 bends(p,vec3(k.mul(KNEE[0]),KNEE[1],KNEE[2]),leg.z.mul(smoothstep(-1.29,-1.10,y).oneMinus()).mul(w.z).negate());bends(p,vec3(k.mul(HIP[0]),HIP[1],HIP[2]),leg.x.mul(w.z),leg.y.mul(w.z));
 const b=smoothstep(-.66,-.28,y).oneMinus().mul(a.oneMinus()).toVar();bends(p,vec3(...BACK),U[1].x.mul(b),U[1].y.mul(b));
 const t=U[0].z.mul(smoothstep(-.95,-.30,y).oneMinus()).mul(a.oneMinus()).toVar(),c=cos(t).toVar(),n=sin(t).toVar();p.assign(vec3(p.x.mul(c).add(p.z.mul(n)),p.y,p.z.mul(c).sub(p.x.mul(n))));
 bends(p,vec3(...NAPE),U[0].x.mul(w.w).negate(),U[0].y.mul(w.w).negate());return p};

/* ---- HOW IT SWINGS. Every limb is a weight on a thread that hangs from a body which is itself being thrown about: it feels the pull of the earth less what its joint does, and nothing else. So nothing moves by a curve: who is shoved leaves his arms and legs behind for a moment, and they go on dangling long after he hangs still */
const ARM=.30,FORE=.24,THIGH=.42,SHIN=.36,dice=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export class Limbs{
 constructor(who,i){this.p=still(who);this.out=this.p.slice();this.x=new Float32Array(24);this.v=new Float32Array(24);this.a=new Float32Array(3);this.pv=null;this.wt=0;/* no two are equally stiff */this.c=[0,1,2,3].map(k=>.75+.5*dice(i+1,k+3));this.l=[0,1,2,3].map(k=>.88+.24*dice(i+5,k))}
 // v: how fast his middle goes; u: from his middle up to the knot (long 1); yaw: which way he looks; wt: how fast he turns; h: seconds
 step(v,u,yaw,wt,h){const p=this.pv??=v.clone(),A=this.a,X=this.x,V=this.v,S=this.p,lim=(d,m)=>Math.max(-m,Math.min(m,d)),f=.35;/* what the solver of the threads shakes by itself is not felt */A[0]+=(lim(v.x-p.x,2)/h-A[0])*f;A[1]+=(lim(v.y-p.y,2)/h-A[1])*f;A[2]+=(lim(v.z-p.z,2)/h-A[2])*f;p.copy(v);
  const c=Math.cos(yaw),s=Math.sin(yaw),gx=-A[0],gy=-9.81-A[1],gz=-A[2],up=cl(-(gx*u.x+gy*u.y+gz*u.z),2.5,22);/* his own axes, leaning as he leans */let ax=c,ay=0,az=-s,d=ax*u.x+az*u.z;ax-=u.x*d;ay-=u.y*d;az-=u.z*d;const side=gx*ax+gy*ay+gz*az;ax=s;ay=0;az=c;d=ax*u.x+az*u.z;ax-=u.x*d;ay-=u.y*d;az-=u.z*d;const ahead=gx*ax+gy*ay+gz*az;
  const go=(i,g,l,damp,stiff,lo,hi)=>{V[i]+=((g-up*X[i])/l-V[i]*damp-X[i]*stiff)*h;X[i]+=V[i]*h;const t=S[i]+X[i];if(t<lo){X[i]=lo-S[i];if(V[i]<0)V[i]*=-.22}else if(t>hi){X[i]=hi-S[i];if(V[i]>0)V[i]*=-.22}};
  /* the neck is out of its joint, but sinews still hold it */go(0,ahead*-.8,.42,3.4,26,S[0]-.22,S[0]+.30);go(1,side*-.8,.42,3.4,26,S[1]-.30,S[1]+.30);
  /* the back */go(4,ahead*.5,.60,3.0,26,S[4]-.16,S[4]+.24);go(5,side*.5,.60,3.0,26,S[5]-.18,S[5]+.18);
  /* and the hips come round after the chest */V[2]-=lim((wt-this.wt)*.75,1);this.wt=wt;V[2]+=(-X[2]*17-V[2]*1.5)*h;X[2]=lim(X[2]+V[2]*h,.50);
  for(let k=0;k<2;k++){const o=k?1:-1,i=8+k*4,j=16+k*4,l=this.l[k],L=this.l[k+2];
   /* an arm: it swings in the shoulder, and falls against his side */go(i,ahead,ARM*l,this.c[k],0,-.75,1.35);{const q=S[i+1]*o;go(i+1,side,ARM*l,this.c[k]*1.2,1,o>0?q-.03:-1.1,o>0?1.1:.03-q);}
   /* the elbow folds one way only. What hangs on it wants to hang straight down, so it lags behind the upper arm */V[i+2]+=(ahead/(FORE*l)-up*(X[i]+X[i+2])/(FORE*l)-(ahead-up*X[i])/(ARM*l)*.9-V[i+2]*2.2-X[i+2]*5)*h;X[i+2]+=V[i+2]*h;if(S[i+2]+X[i+2]<.04){X[i+2]=.04-S[i+2];if(V[i+2]<0)V[i+2]*=-.2}if(S[i+2]+X[i+2]>1.5){X[i+2]=1.5-S[i+2];if(V[i+2]>0)V[i+2]*=-.2}
   go(j,ahead,THIGH*L,this.c[k+2],1.5,-.42,.80);go(j+1,side,THIGH*L,this.c[k+2]*1.3,1.5,o>0?-.06:-.55,o>0?.55:.06);
   /* the knee folds the other way */V[j+2]+=(-ahead/(SHIN*L)-up*(X[j+2]-X[j])/(SHIN*L)+(ahead-up*X[j])/(THIGH*L)*.9-V[j+2]*2.0-X[j+2]*4)*h;X[j+2]+=V[j+2]*h;if(S[j+2]+X[j+2]<.03){X[j+2]=.03-S[j+2];if(V[j+2]<0)V[j+2]*=-.2}if(S[j+2]+X[j+2]>1.3){X[j+2]=1.3-S[j+2];if(V[j+2]>0)V[j+2]*=-.2}}
  /* his legs knock together */const q=S[21]+X[21]-S[17]-X[17];if(q<-.10){const e=(-.10-q)*.5;X[21]+=e;X[17]-=e;const m=(V[21]+V[17])*.5;V[21]=m+.1*Math.abs(V[21]-m);V[17]=m-.1*Math.abs(V[17]-m)}}
 // somebody runs into his legs: x z, the way he pushes in the world, metres a second. They hang where the hero's chest is
 kick(x,z,yaw,k=1){const c=Math.cos(yaw),s=Math.sin(yaw),a=x*c-z*s,b=x*s+z*c;for(const j of [16,20]){const t=b*k,w=a*k;if(Math.sign(t)*(t-this.v[j])>0)this.v[j]+=(t-this.v[j])*.5;if(Math.sign(w)*(w-this.v[j+1])>0)this.v[j+1]+=(w-this.v[j+1])*.5}}
 show(){const o=this.out;for(let i=0;i<24;i++)o[i]=this.p[i]+this.x[i];return o}
}
