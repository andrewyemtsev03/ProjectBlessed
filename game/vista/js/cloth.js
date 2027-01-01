// Real cloth for the hero, simulated in the scene's wind: his cape and his tabard. Sheets of points held together by threads, pushed by the air that streams past them (the wind less their own speed),
// slowed in the shelter of his body, kept out of his trunk, arms and legs. Small steps of 1/240 s whatever the frame rate, so it neither blows up nor goes soft when frames are slow. No drawing in here.
// Cape (cape.js) stays as it is: it recorded the capes inside the clips of hero.glb.
import * as THREE from 'three';
import {Cape} from './cape.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),G=9.8,MAX=20;
export class Cloth extends Cape{
 // C columns, R rows from the top, rest: bind pose, metres. pin: how many rows hang fast. weight: how little the air can do. soft: how far down the cloth still keeps the sculpted shape
 constructor(o){super(o);const {C,R,rest}=this,n=C*R;this.n=n;this.pin=o.pin??1;this.weight=o.weight??1;this.soft=o.soft??3;this.its=o.its??2;this.thick=o.thick??.014;this.v3=new Float32Array(n*3);this.g0=new Float32Array(n*3);this.air=0;this.off_=0;this.wait=0;
  const L=[],d=(a,b)=>Math.hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1],rest[a*3+2]-rest[b*3+2]),add=(a,b,k)=>L.push([a,b,d(a,b),k]),at=(r,c)=>r*C+c;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(r)add(at(r-1,c),at(r,c),1);if(c&&r>=this.pin)add(at(r,c-1),at(r,c),.9);if(r&&c){add(at(r-1,c-1),at(r,c),.25);add(at(r-1,c),at(r,c-1),.25);}if(r>1)add(at(r-2,c),at(r,c),o.bend??.05);if(c>1&&r>=this.pin)add(at(r,c-2),at(r,c),(o.bend??.05)*1.4);}
  this.L=L.length;this.ia=Uint16Array.from(L,l=>l[0]);this.ib=Uint16Array.from(L,l=>l[1]);this.ll=Float32Array.from(L,l=>l[2]);this.lk=Float32Array.from(L,l=>l[3]);
  // no thread stretches further from the shoulder than it is long
  this.tie=new Float32Array(n);for(let c=0;c<C;c++)for(let r=1;r<R;r++)this.tie[at(r,c)]=this.tie[at(r-1,c)]+d(at(r-1,c),at(r,c));}
 // goal: where every point would hang if the cloth were stiff. caps: [x,y,z,r, x,y,z,r] per limb, in the world. wind: {x,z} m/s, gust 0..1, body: middle of his back
 step(dt,{goal,caps,wx=0,wz=0,gust=0,ground=null,body,water=null}){/* water: {y: how high it stands, wet: 0..1 for every point}, or nothing */this.water=water;/* time that nearly stands still is saved up */dt=Math.min(this.wait+Math.max(0,dt||0),.1);if(dt<1/400){this.wait=dt;return;}this.wait=0;const n=Math.max(1,Math.ceil(dt*240-1e-3)),h=dt/n,{g,g0,p,v3}=this,m=this.n*3;
  if(!this.on||Math.hypot(goal[0]-g[0],goal[1]-g[1],goal[2]-g[2])>1.2+dt*8){p.set(goal);v3.fill(0);g.set(goal);this.c0=null;this.on=true;}g0.set(g);g.set(goal);if(!this.c0||this.c0.length!==caps.length)this.c0=Float32Array.from(caps);
  const cap=this.cap_&&this.cap_.length===caps.length?this.cap_:this.cap_=new Float32Array(caps.length),U=Math.hypot(wx,wz);for(let i=1;i<=n;i++){const u=i/n;for(let k=0;k<caps.length;k++)cap[k]=this.c0[k]+(caps[k]-this.c0[k])*u;this.air+=U*h;this.one(h,u,cap,wx,wz,U,gust,ground,body);}this.c0.set(caps);this.frames();}
 one(h,u,cap,wx,wz,U,gust,ground,body){const {C,R,p,q,g,g0,v3,N,pin,ia,ib,ll,lk,tie,thick}=this,n=this.n*3,dx=U>.01?wx/U:1,dz=U>.01?wz/U:0,A=this.air,F0=1.28/this.weight,T0=.55/this.weight,wet=this.water?.wet,sea=this.water?this.water.y:-1e3,cut=1-Math.exp(-h*.55),nc=cap.length/8;
  q.set(p);for(let r=pin;r<R;r++)for(let c=0;c<C;c++){const o=(r*C+c)*3,/* soaked it is heavy: the air can do little with it */F=wet?F0/(1+2.8*wet[r*C+c]):F0,x=p[o],y=p[o+1],z=p[o+2],s=x*dx+z*dz,l=z*dx-x*dz;
   // whirls that travel with the wind, a big slow one and a small quick one: the cloth snaps when they run down it
   const a=s*4.6-A*2.9,b=s*9.5-A*6.6,e=Math.sin(a+y*2.3+l*1.7)+.55*Math.sin(b+y*5.1-l*3.9),f=Math.sin(a*1.27+y*3.1+2)+.6*Math.sin(b*.83-y*3.7+l*5+4),w=Math.sin(a*.81-y*1.9+l*2.8+1)+.5*Math.sin(b*1.13+y*4.3);
   // behind his back the air is slower and rougher
   let k=1,rough=.30+.16*gust;if(body){const bs=(x-body.x)*dx+(z-body.z)*dz,bl=Math.abs((z-body.z)*dx-(x-body.x)*dz);if(bs>0){const sh=cl(1.15-bl/.30)*cl(1.4-bs*.9);k-=.42*sh;rough*=1+.5*sh;}}
   const sp=U*k*(1+rough*.75*e),si=U*rough*1.15*f,ux=dx*sp-dz*si-v3[o],uy=U*rough*.95*w-v3[o+1],uz=dz*sp+dx*si-v3[o+2],nx=N[o],ny=N[o+1],nz=N[o+2],un=ux*nx+uy*ny+uz*nz,D=F*Math.min(26,Math.abs(un))*un,t=F===F0?T0:T0*F/F0;
   let ax=nx*D+ux*t,ay=ny*D+uy*t-G,az=nz*D+uz*t;/* in the water: it is held there, and weighs next to nothing */if(y<sea){const k=Math.min(1,(sea-y)*14);ax+=(-v3[o]*7.5-ax)*k;ay+=(-v3[o+1]*7.5-G*(.10+.16*wet[r*C+c])-ay)*k;az+=(-v3[o+2]*7.5-az)*k;}const al=Math.hypot(ax,ay,az);if(al>260){const j=260/al;ax*=j;ay*=j;az*=j;}
   v3[o]+=ax*h-v3[o]*cut;v3[o+1]+=ay*h-v3[o+1]*cut;v3[o+2]+=az*h-v3[o+2]*cut;p[o]+=v3[o]*h;p[o+1]+=v3[o+1]*h;p[o+2]+=v3[o+2]*h;
   if(r<pin+this.soft){const j=1-Math.exp(-h*70*(1-(r-pin+.4)/(this.soft+.4))**2);for(let i=0;i<3;i++)p[o+i]+=(g0[o+i]+(g[o+i]-g0[o+i])*u-p[o+i])*j;}}
  for(let i=0;i<pin*C*3;i++)p[i]=g0[i]+(g[i]-g0[i])*u;const P=pin*C;
  for(let it=0;it<this.its;it++){for(let i=0;i<this.L;i++){const A=ia[i],B=ib[i];if(B<P)continue;const a=A*3,b=B*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-5,k=(d-ll[i])/d*lk[i],wa=A<P?0:.5,wb=1-wa;p[a]+=x*k*wa;p[a+1]+=y*k*wa;p[a+2]+=z*k*wa;p[b]-=x*k*wb;p[b+1]-=y*k*wb;p[b+2]-=z*k*wb;}
   for(let i=P;i<this.n;i++){const o=i*3,c=((i%C)+(pin-1)*C)*3,x=p[o]-p[c],y=p[o+1]-p[c+1],z=p[o+2]-p[c+2],d=Math.sqrt(x*x+y*y+z*z),m=(tie[i]-tie[c/3])*1.015;if(d>m){const k=m/d;p[o]=p[c]+x*k;p[o+1]=p[c+1]+y*k;p[o+2]=p[c+2]+z*k;}}
   for(let i=P;i<this.n;i++){const o=i*3;for(let c=0;c<nc;c++){const j=c*8,ax=cap[j],ay=cap[j+1],az=cap[j+2],bx=cap[j+4]-ax,by=cap[j+5]-ay,bz=cap[j+6]-az;let x=p[o]-ax,y=p[o+1]-ay,z=p[o+2]-az;const t=cl((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz||1)),r=cap[j+3]+(cap[j+7]-cap[j+3])*t+thick;x-=bx*t;y-=by*t;z-=bz*t;const d2=x*x+y*y+z*z;if(d2<r*r){const d=Math.sqrt(d2)||1e-4,k=(r-d)/d;p[o]+=x*k;p[o+1]+=y*k;p[o+2]+=z*k;/* cloth on cloth hardly slides */q[o]+=(p[o]-q[o])*.10;q[o+1]+=(p[o+1]-q[o+1])*.10;q[o+2]+=(p[o+2]-q[o+2])*.10;}}
    if(ground&&it===this.its-1){const y=ground(p[o],p[o+2]);if(y!==null&&p[o+1]<y+.03){p[o+1]=y+.03;q[o]+=(p[o]-q[o])*.3;q[o+2]+=(p[o+2]-q[o+2])*.3;}}}}
  const ih=1/h;for(let o=P*3;o<n;o+=3){let x=(p[o]-q[o])*ih,y=(p[o+1]-q[o+1])*ih,z=(p[o+2]-q[o+2])*ih;const s=x*x+y*y+z*z;if(s>MAX*MAX){const k=MAX/Math.sqrt(s);x*=k;y*=k;z*=k;}v3[o]=x;v3[o+1]=y;v3[o+2]=z;}
  if((this.off_^=1)===0)this.frames();}
 // how deep the worst point lies inside him, metres
 inside(caps){let w=0;const {p,C,pin}=this;for(let i=pin*C;i<this.n;i++)for(let j=0;j<caps.length;j+=8){const bx=caps[j+4]-caps[j],by=caps[j+5]-caps[j+1],bz=caps[j+6]-caps[j+2],x=p[i*3]-caps[j],y=p[i*3+1]-caps[j+1],z=p[i*3+2]-caps[j+2],t=cl((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz||1));w=Math.max(w,caps[j+3]+(caps[j+7]-caps[j+3])*t-Math.hypot(x-bx*t,y-by*t,z-bz*t));}return w}
}
// a loose edge that is no sheet of its own: hood, mantle, the hem of the coat. It hangs on a spring and the air takes it along; the graphics card runs waves down it
export class Edge{constructor(stiff,damp,give,most){Object.assign(this,{stiff,damp,give,most});this.p=new THREE.Vector3();this.v=new THREE.Vector3();this.l=new THREE.Vector3();this.lv=new THREE.Vector3();this.on=false;}
 step(dt,at,wx,wz,gust,air){if(!(dt>1e-5))return;const v=this.at_||=new THREE.Vector3();if(!this.on||this.l.distanceTo(at)>1.2){this.l.copy(at);this.lv.set(0,0,0);this.p.set(0,0,0);this.v.set(0,0,0);this.on=true;}v.copy(at).sub(this.l).multiplyScalar(1/dt).clampLength(0,9);this.l.copy(at);const jx=(v.x-this.lv.x),jy=(v.y-this.lv.y),jz=(v.z-this.lv.z);this.lv.copy(v);/* what he does suddenly the cloth does later */this.v.x-=jx*.10;this.v.y-=jy*.10;this.v.z-=jz*.10;
  const t=1+(.22+.30*gust)*(Math.sin(air*2.6+this.stiff)+.6*Math.sin(air*5.9)),s=(.2+.3*gust)*Math.sin(air*3.4+this.stiff*2),x=(wx*t-wz*s-v.x)*this.give,z=(wz*t+wx*s-v.z)*this.give,y=-v.y*this.give+Math.hypot(wx,wz)*this.give*.22*Math.sin(air*4.3+1);const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let i=0;i<n;i++){this.v.x+=((x-this.p.x)*this.stiff-this.v.x*this.damp)*h;this.v.y+=((y-this.p.y)*this.stiff-this.v.y*this.damp)*h;this.v.z+=((z-this.p.z)*this.stiff-this.v.z*this.damp)*h;this.p.addScaledVector(this.v,h);}this.p.clampLength(0,this.most);}}
