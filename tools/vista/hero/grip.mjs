// The sculpt has two flat open hands, palms forward, and the painted game simply lets the sword float in one of them; from its height nobody sees it. Here the hands are closed.
// In the bind pose: the forearm is turned until the thumb points where the held shaft points (+Y of the hand socket), the turn spread between elbow and wrist,
// then the fingers are wound round the shaft and the thumb laid over them. x: along the fingers, y: along the shaft towards the thumb, z = x cross y.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export class Grip{
 // P: points of the body (metres), hold(i): how much of point i belongs to the hand; elbow, wrist, tip: joints; thumb: +1 when the thumb lies at +z before the turn (right hand), -1 left
 constructor(P,n,hold,elbow,wrist,tip,thumb){this.w=wrist;this.e=elbow;this.th=thumb;const f=tip.clone().sub(wrist).normalize(),y=V(0,.1,1).addScaledVector(f,.35).normalize(),z=f.clone().cross(y).normalize(),x=y.clone().cross(z).normalize();this.X=x;this.Y=y;this.Z=z;this.L=wrist.distanceTo(elbow);this.D=wrist.clone().sub(elbow).normalize();
  const fing=[];const q=V();for(let i=0;i<n;i++)if(hold(i)>.4){q.fromArray(P,i*3).sub(wrist);const l=[q.dot(x),q.dot(y),q.dot(z)];if(l[0]>.105)fing.push(l);}
  // the line of the knuckles across the hand, as an angle in y,z
  const my=fing.reduce((s,l)=>s+l[1],0)/fing.length,mz=fing.reduce((s,l)=>s+l[2],0)/fing.length;let a=0,b=0,c=0;for(const l of fing){a+=(l[1]-my)**2;b+=(l[1]-my)*(l[2]-mz);c+=(l[2]-mz)**2;}let k=.5*Math.atan2(2*b,a-c);if(Math.sin(k)*thumb<0)k+=Math.PI;this.turn=-Math.atan2(Math.sin(k),Math.cos(k));
  // after the turn: palm side is -z on the right, +z on the left
  this.side=-thumb;const t=fing.map(l=>{const [Y,Z]=this.spin(l[1],l[2],1);return[l[0],Y,Z*this.side]});this.k=t.reduce((s,l)=>s+l[1],0)/t.length;let sx=0,sp=0,xx=0,xp=0;for(const l of t){sx+=l[0];sp+=l[2];xx+=l[0]*l[0];xp+=l[0]*l[2];}const N=t.length,m=this.m=(N*xp-sx*sp)/(N*xx-sx*sx);this.b=(sp-m*sx)/N;
  {const l=[];for(let i=0;i<n;i++)if(hold(i)>.4){q.fromArray(P,i*3).sub(wrist);const X=q.dot(x),[Y,Z]=this.spin(q.dot(y),q.dot(z),1);if(X<.1&&Y-this.k>.045)l.push(V(X,Y,Z*this.side));}l.sort((a,b)=>b.length()-a.length());const tip=l.slice(0,14).reduce((s,v)=>s.add(v),V()).multiplyScalar(1/14),b=V(.028,this.k+.028,.012);this.thumb={b,l:tip.distanceTo(b)+.008,u:tip.sub(b).normalize(),d1:V(.30,.15,.94).normalize(),d2:V(.42,.70,.58).normalize()};}
  this.x0=.080;this.R=.0315;this.p0=this.m*this.x0+this.b;this.local=V(this.x0-.004,this.k,(this.p0+this.R)*this.side);this.at=wrist.clone().addScaledVector(x,this.local.x).addScaledVector(y,this.local.y).addScaledVector(z,this.local.z);}
 spin(y,z,k){const a=this.turn*k,c=Math.cos(a),s=Math.sin(a);return[y*c-z*s,y*s+z*c]}
 // moves one point; arm: how much it belongs to the forearm or hand, hand: to the hand
 move(v,arm,hand){const q=v.clone().sub(this.w),along=v.clone().sub(this.e).dot(this.D),k=ss(.06,1,along/this.L);if(arm<.5||k<=0)return false;
  let x=q.dot(this.X),y=q.dot(this.Y),z=q.dot(this.Z);
  // the turn goes round the arm above the wrist and round the hand's own axis below it
  if(hand<.5||x<0){const c=this.e.clone().addScaledVector(this.D,along),r=v.clone().sub(c).applyAxisAngle(this.D,this.turn*k);v.copy(c).add(r);return true;}
  [y,z]=this.spin(y,z,1);let p=z*this.side;
  const T=this.thumb,o=V(x,y,p).sub(T.b),s0=o.dot(T.u),th=ss(.018,.036,y-this.k)*ss(.008,.024,x)*(s0>-.02?1:0)*ss(.027,.017,Math.sqrt(Math.max(0,o.lengthSq()-s0*s0)));// the thumb stands out from the hand
  if(th>0){// bent along its length: first towards the palm, then up beside the shaft
   const s=cl(s0,0,T.l),c=T.b.clone(),n=8,d=V(),at=q=>d.copy(T.d1).lerp(T.d2,ss(.2,.75,q/T.l)).normalize();for(let i=0;i<n;i++)c.addScaledVector(at((i+.5)/n*s),s/n);const r=o.addScaledVector(T.u,-s),w=th*ss(-.004,.016,s0);r.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T.u,at(s)));c.add(r);x+=(c.x-x)*w;y+=(c.y-y)*w;p+=(c.z-p)*w;}
  else if(x>this.x0){const s=x-this.x0,h=(p-(this.m*x+this.b))*.92,a=Math.min(s/this.R,3.0),r=this.R-h;y=this.k+(y-this.k)*(1-.22*ss(0,.07,s));x=this.x0+Math.sin(a)*r;p=this.p0+this.R-Math.cos(a)*r;}
  v.copy(this.w).addScaledVector(this.X,x).addScaledVector(this.Y,y).addScaledVector(this.Z,p*this.side);return true;}
}
// smooth normals for the points that moved, joined across texture seams
export function renormal(m,moved){const id=new Map(),w=new Int32Array(m.n);for(let i=0;i<m.n;i++){const k=[0,1,2].map(a=>Math.round(m.P[i*3+a]*20000)).join();if(!id.has(k))id.set(k,id.size);w[i]=id.get(k);}const S=Array.from({length:id.size},()=>V()),a=V(),b=V(),c=V();for(let t=0;t<m.I.length;t+=3){const [i,j,k]=[m.I[t],m.I[t+1],m.I[t+2]];a.fromArray(m.P,i*3);b.fromArray(m.P,j*3).sub(a);c.fromArray(m.P,k*3).sub(a);b.cross(c);for(const q of [i,j,k])S[w[q]].add(b);}for(let i=0;i<m.n;i++)if(moved[i]&&S[w[i]].lengthSq()>0)S[w[i]].clone().normalize().toArray(m.N,i*3);}
