// The two-headed serpent has weight: one body from skull to skull, 83 pieces half a metre long. Plain numbers, no three.js, no rules.
/* Whoever moves her only says what she WANTS: where every piece would like to be (q) and how hard her muscles pull it there (w, 0: limp). What becomes of it is decided here, for all moves alike:
   a piece has weight and can only be set going so fast (cap) and only driven so fast (top), so nothing ever jumps, however suddenly the wish changes; it hangs on its neighbours (they are always LINK apart, and bend no sharper than her hide allows),
   it falls (g), it lies on the ground and holds on to it sideways much better than lengthwise, as a belly with broad scales does; and where she comes upon herself she climbs over herself.
   Pieces run from the ice skull (0) to the fire skull (82); 41 is her middle. The two halves are the two Rods (serpent-neck.js), node j of the ice one is piece 40 - j, of the fire one 42 + j. */
import {LINK,HEAD,SEAT,girth,cl,ss,mix} from './serpent-spine.js';import {KS,KI} from './serpent-neck.js';
export const PIECES=83,MIDDLE=41,MID=(SEAT[0]+SEAT[1])/2,piece=(e,j)=>e?42+j:40-j;
const G=10,L=LINK,n=PIECES,FAT=new Float64Array(n),FL=new Float64Array(n);for(let k=0;k<n;k++){FAT[k]=girth(SEAT[0]+k*L);const j=k<41?40-k:k>41?k-42:0;FL[k]=L*Math.sin(KI[j]/2)}
/* the same said over longer stretches: with her hide no two pieces s apart can come nearer than this. It opens a fold at once, which piece by piece would take for ever */
const SPAN=[3,6],WIDE=SPAN.map(s=>{const A=new Float64Array(n);for(let k=0;k+s<n;k++){let a=0;for(let i=k;i<k+s;i++)a+=(FL[i]+FL[i+1])/L;/* the turn over these pieces, half of it */A[k]=s*L*Math.sin(a/2)/(a/2)}return A});
/* the skull as three round things in front of its seat: how far, how thick */
const BONE=[[.95,.80],[1.9,.66],[2.7,.45]];
// A pinned neck can slide past the end of the other jaw while it lies
// dead on the ground. Include the nose beyond the last skull contact.
const JAW=HEAD.map(length=>[...BONE,[length,.58]]);
const rot=(D,x,y,z,a)=>{const l=Math.hypot(x,y,z);if(l<1e-9||!a)return;x/=l;y/=l;z/=l;const c=Math.cos(a),s=Math.sin(a),d=(x*D.x+y*D.y+z*D.z)*(1-c),X=D.x*c+(y*D.z-z*D.y)*s+x*d,Y=D.y*c+(z*D.x-x*D.z)*s+y*d,Z=D.z*c+(x*D.y-y*D.x)*s+z*d,m=Math.hypot(X,Y,Z)||1;D.x=X/m;D.y=Y/m;D.z=Z/m};
export class Mass{
 constructor(){const F=(m=1,v=0)=>new Float64Array(n*m).fill(v);this.x=F(3);this.v=F(3);this.p=F(3);this.u=F(3);this.q=F(3);this.o=F(3);this.r=F(3);this.w=F(1,8);this.g=F();this.F=F(1,-9);this.cap=F(1,60);this.top=F(1,6);this.ff=F(1,1);this.im=F(1,1);this.rise=F(1,99);/* 1: it lies, nothing but her weight and what is under it says how high */this.lies=F();this.on=new Int8Array(n*n);this.vote=new Float32Array(n*n);/* the same for a skull and every piece of her: 1 the skull is above */this.sk=new Int8Array(2*n);this.sv=new Float32Array(2*n);this.near=[];this.touch=F();this.up=F();this.aside=F();/* 1: it has come to rest and stays where it is, on the ground or on herself */this.stays=F();this.fallen=[false,false];/* 1: nothing holds this piece up, it climbs on nothing */this.limp=F();this.fresh=true;
  this.D=[{x:0,y:0,z:1},{x:0,y:0,z:1}];this.Q=[{x:0,y:0,z:1},{x:0,y:0,z:1}];this.W=[[0,0,0],[0,0,0]];/* a skull: how quick it turns to where it wants to look, how fast at most, and how far out of the line of its neck */this.turn=[{w:8,most:3,look:.3},{w:8,most:3,look:.3}]}
 // she is there at once
 set(){this.x.set(this.q);this.o.set(this.q);this.v.fill(0);this.on.fill(0);for(const e of[0,1]){Object.assign(this.D[e],this.Q[e]);this.W[e].fill(0)}this.fresh=false}
 /* one moment. ground(x, z): how high it is there */
 step(dt,ground){const {x,v,p,u,q,o,r,w,g,F,cap,top,ff,im,rise,touch,lies}=this;if(this.fresh){this.set();return}if(!(dt>0))return;/* the blink the game holds its breath for on a blow: so short a moment is not reckoned by itself (a hair's breadth in it would be a mighty speed, and she would jump when time goes on), it is added to the next */this.late=(this.late||0)+dt;if(this.late<.004)return;dt=this.late;this.late=0;let quick=0;for(let k=0;k<n;k++)quick=Math.max(quick,cap[k]);const sub=Math.max(4,Math.ceil(dt*(quick>900?720:250))),h=dt/sub;
  /* how fast the wish itself goes: she goes along with that; but not when it has jumped */for(let k=0;k<n;k++){const i=k*3;let a=(q[i]-o[i])/dt,b=(q[i+1]-o[i+1])/dt,c=(q[i+2]-o[i+2])/dt;const l=Math.hypot(a,b,c),m=top[k]*1.6+3,f=ff[k]*(l>m?m/l*Math.max(0,1-(l-m)/(m*1.5)):1);r[i]=a*f;r[i+1]=b*f;r[i+2]=c*f}
  this.pairs(dt);
  for(let s=1;s<=sub;s++){const t=s/sub;
   for(let k=0;k<n;k++){const i=k*3,W=w[k],j=l=>o[l]+(q[l]-o[l])*t;u[i]=v[i];u[i+1]=v[i+1];u[i+2]=v[i+2];p[i]=x[i];p[i+1]=x[i+1];p[i+2]=x[i+2];
    if(W>0){const up=1-lies[k];let a=j(i)-x[i],b=(j(i+1)-x[i+1])*up,c=j(i+2)-x[i+2];const l=Math.hypot(a,b,c),E=2*top[k]/W,f=l>E?E/l:1,A=W*W*h*f,B=1/(1+2*W*h+W*W*h*h);let X=(v[i]+A*a+2*W*h*r[i])*B-v[i],Y=((v[i+1]+A*b+2*W*h*r[i+1])*B-v[i+1])*up,Z=(v[i+2]+A*c+2*W*h*r[i+2])*B-v[i+2];const m=Math.hypot(X,Y,Z),C=cap[k]*h;if(m>C){const f=C/m;X*=f;Y*=f;Z*=f}v[i]+=X;v[i+1]+=Y;v[i+2]+=Z}
    if(g[k])v[i+1]-=G*g[k]*h;if(W<1.5&&g[k]){/* limp flesh swallows every swing */const f=Math.exp(-h*(2.2+9*this.stays[k]*(x[i+1]-F[k]<.5?1:0)));v[i]*=f;v[i+2]*=f}
    /* on the ground: broad scales hold sideways, and let her slide lengthwise. What her muscles move on purpose they move */if(touch[k]){const a=Math.max(0,k-1)*3,b=Math.min(n-1,k+1)*3,X=x[b]-x[a],Z=x[b+2]-x[a+2],l=Math.hypot(X,Z)||1,tx=X/l,tz=Z/l,al=v[i]*tx+v[i+2]*tz,ac=v[i]*tz-v[i+2]*tx,f=touch[k]*(W>0?1-ss(2,8,W):1);if(f>0){const da=cl(al,-3.2*h*f,3.2*h*f),dc=cl(ac,-13*h*f,13*h*f);v[i]-=da*tx+dc*tz;v[i+2]-=da*tz-dc*tx}}
    x[i]+=v[i]*h;x[i+1]+=v[i+1]*h;x[i+2]+=v[i+2]*h}
   this.look(h);if(!this.gripped)this.meet(h);
   for(let it=0;it<(this.gripped?.stomp?15:this.relax?12:7);it++){for(let m=0;m<SPAN.length;m++)this.wide(m);if(it&1)for(let k=0;k<n-1;k++)this.link(k);else for(let k=n-2;k>=0;k--)this.link(k);
    /* no bend sharper than her hide bears */for(let m=0;m<n;m++)this.bend(it&1?m:n-1-m);
    if(this.gripped&&(it===2||it===5))this.part(h);
    for(let k=0;k<n;k++){const i=k*3+1;if(x[i]<F[k])x[i]=F[k]}}
   for(let k=0;k<n;k++){const i=k*3,down=x[i+1]<=F[k]+1e-6;touch[k]=down?1:Math.max(0,touch[k]-h*8);let X=(x[i]-p[i])/h,Y=(x[i+1]-p[i+1])/h,Z=(x[i+2]-p[i+2])/h;if(Y>rise[k])Y=rise[k];
    /* and whatever pulls at it: more than so much no piece of her is jerked. The ground alone stops it at once */const a=X-u[i],b=Y-u[i+1],c=Z-u[i+2],b1=down&&b>0?0:b,m=Math.hypot(a,b1,c),C=(cap[k]*9+3000)*h;if(m>C){const f=C/m;X=u[i]+a*f;Z=u[i+2]+c*f;if(b1)Y=u[i+1]+b*f}
    /* and faster than so she does not go at all */{const l=Math.hypot(X,Y,Z),m=top[k]*1.25+2;if(l>m){const f=(m+(l-m)*Math.exp(-h*(quick>900?60:250)))/l;X*=f;Y*=f;Z*=f}}
    v[i]=X;v[i+1]=Y;v[i+2]=Z;x[i]=p[i]+X*h;x[i+1]=p[i+1]+Y*h;x[i+2]=p[i+2]+Z*h;if(x[i+1]<F[k])x[i+1]=F[k]}
   if(this.calm){const f=Math.exp(-h*22*this.calm);for(let i=0;i<n*3;i++)v[i]*=f;for(const W of this.W)for(let c=0;c<3;c++)W[c]*=f}
   /* flesh between the bones: what one piece does its neighbours feel */for(let k=1;k<n-1;k++)for(let i=k*3,c=0;c<3;c++,i++)v[i]+=((v[i-3]+v[i+3])/2-v[i])*.10;
   this.chin(ground)}
  o.set(q)}
 wide(m){const {x,im}=this,s=SPAN[m],A=WIDE[m];for(let k=0;k+s<n;k++){const a=k*3,b=(k+s)*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d=dx*dx+dy*dy+dz*dz,A0=A[k];if(d>=A0*A0)continue;const l=Math.sqrt(d)||1e-6,f=(A0-l)/l*.8/(im[k]+im[k+s]),fa=f*im[k],fb=f*im[k+s];x[a]-=dx*fa;x[a+1]-=dy*fa;x[a+2]-=dz*fa;x[b]+=dx*fb;x[b+1]+=dy*fb;x[b+2]+=dz*fb}}
 link(k){const {x,im}=this,a=k*3,b=a+3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.hypot(dx,dy,dz)||1e-6,f=(l-L)/l/(im[k]+im[k+1]),fa=f*im[k],fb=f*im[k+1];x[a]+=dx*fa;x[a+1]+=dy*fa;x[a+2]+=dz*fa;x[b]-=dx*fb;x[b+1]-=dy*fb;x[b+2]-=dz*fb}
 bend(k){const {x,im,D}=this,b=k*3,ea=k===0,eb=k===n-1,a=ea?0:b-3,c=eb?0:b+3,s=ea?D[0]:eb?D[1]:null,ax=ea?x[b]+s.x*L:x[a],ay=ea?x[b+1]+s.y*L:x[a+1],az=ea?x[b+2]+s.z*L:x[a+2],cx=eb?x[b]+s.x*L:x[c],cy=eb?x[b+1]+s.y*L:x[c+1],cz=eb?x[b+2]+s.z*L:x[c+2],hang=s&&this.limp[k]?0:1,/* a limp skull hangs on its neck and does not steer it: where it looks would push the neck along the ground for ever */X=((ax+cx)/2-x[b])*hang,Y=(ay+cy)/2-x[b+1],Z=((az+cz)/2-x[b+2])*hang,l=Math.hypot(X,Y,Z);if(l<1e-7)return;const lim=(s?FL[k]*.5:FL[k])*(this.gripped?.stomp?.bend[k]??1)*(1-.09*(this.relax||0)),W=l>lim?(l-lim)/l*.8+.012:.012,ia=ea?0:im[k-1],ib=im[k],ic=eb?0:im[k+1],f=W/(ib+.25*(ia+ic));x[b]+=X*f*ib;x[b+1]+=Y*f*ib;x[b+2]+=Z*f*ib;if(!ea){x[a]-=X*f*.5*ia;x[a+1]-=Y*f*.5*ia;x[a+2]-=Z*f*.5*ia}if(!eb){x[c]-=X*f*.5*ic;x[c+1]-=Y*f*.5*ic;x[c+2]-=Z*f*.5*ic}}
 /* ---- she lies on herself, never in herself ---- */
 // which pieces are or will soon be near each other, and which of the two is on top: that is settled when they meet, and stays so until they have parted
 pairs(dt){const {x,v,q,on,vote}=this,P=this.near;P.length=0;for(let i=0;i<n-8;i++)for(let j=i+8;j<n;j++){const a=i*3,b=j*3,dx=x[b]-x[a],dz=x[b+2]-x[a+2],r=(FAT[i]+FAT[j])*.86,k=i*n+j;let d=dx*dx+dz*dz;const d0=d;if(d>40){on[k]=0;continue}/* a tenth of a second on */const T=.10,ex=dx+(v[b]-v[a])*T,ez=dz+(v[b+2]-v[a+2])*T;d=Math.min(d,ex*ex+ez*ez);const R=r*1.25;if(d>R*R*1.2){on[k]=0;continue}const dy=x[b+1]-x[a+1];const far=d0>r*r*.75,qx=q[b]-q[a],qz=q[b+2]-q[a+2],dq=q[b+1]-q[a+1],says=qx*qx+qz*qz<r*r*2.6&&Math.abs(dq)>.4;/* as long as they do not touch she still chooses, and whoever moves her knows how they are to lie; once they do, it is as it is */let s=cl(dy/r*2,-1,1)*(far?.8:2)+on[k]*(far?.5:1)+(says&&far?2.2*Math.sign(dq):0);if(!on[k]&&!says&&Math.abs(dy)<.3){s+=/* the one that comes climbs over the one that lies */Math.hypot(v[b],v[b+2])>Math.hypot(v[a],v[a+2])?.6:-.6}vote[k]=s;P.push(i,j)}
  /* two stretches of her that lie at each other are one over the other all along there: pieces next to each other agree, or each half would climb over the other half for ever */const W=3;for(let m=0;m<P.length;m+=2){const i=P[m],j=P[m+1];let s=0;for(let a=Math.max(0,i-W);a<=Math.min(n-1,i+W);a++)for(let b=Math.max(a+8,j-W);b<=Math.min(n-1,j+W);b++)s+=vote[a*n+b];on[i*n+j]=s>=0?1:-1}for(let m=0;m<P.length;m+=2)vote[P[m]*n+P[m+1]]=0;
  const {sk,sv}=this;for(const e of[0,1]){const D=this.D[e],Q=this.Q[e],s0=e?n-1:0,a=s0*3,T=.10,lo=e?0:9,hi=e?n-9:n;for(let k=lo;k<hi;k++){const i=k*3,c=e*n+k,r=(FAT[k]+.70)*.86;let d=99,m=0,now=99;for(const [f] of BONE){const dx=x[a]+D.x*f-x[i],dz=x[a+2]+D.z*f-x[i+2],q0=dx*dx+dz*dz,ex=dx+(v[a]-v[i])*T,ez=dz+(v[a+2]-v[i+2])*T,q=Math.min(q0,ex*ex+ez*ez);now=Math.min(now,q0);if(q<d){d=q;m=f}}if(d>r*r*1.9){sk[c]=0;sv[c]=0;continue}const dy=x[a+1]+D.y*m-x[i+1],far=now>r*r*.75,qx=q[a]+Q.x*m-q[i],qz=q[a+2]+Q.z*m-q[i+2],dq=q[a+1]+Q.y*m-q[i+1],says=qx*qx+qz*qz<r*r*2.6&&Math.abs(dq)>.4,o=s0<k?-on[s0*n+k]:on[k*n+s0];sv[c]=cl(dy/r*2,-1,1)*(far?.8:2)+sk[c]*(far?.5:1)+(says&&far?2.2*Math.sign(dq):0)+o*.8+.05}
   for(let k=lo;k<hi;k++){const c=e*n+k;if(!sv[c]){sk[c]=0;continue}let s=0;for(let b=Math.max(lo,k-3);b<=Math.min(hi-1,k+3);b++)s+=sv[e*n+b];sk[c]=s>=0?1:-1}}}
 // Two necks pulled in different directions can meet side-on.
 // Separate along the contact normal before solving link lengths. Move
 // the previous position too, so separation cannot become a launch.
 part(h){
  const {near,x,p,D}=this;
  const at=this.gripped,pad=at.stomp,clear=(i,X,Y,Z,r)=>{
   if(pad)r+=.24;
   const dx=X-at.x,dz=Z-at.z,d=dx*dx+dz*dz;
   if(d>=r*r||d<1e-8||Y>at.y+3.3)return;
   const l=Math.sqrt(d),f=Math.min(h*(pad?14:4),.28*(r-l))*ss(3.3,2.6,Y-at.y)/l;
   x[i]+=dx*f;p[i]+=dx*f;x[i+2]+=dz*f;p[i+2]+=dz*f
  };
  for(let k=0;k<n;k++)clear(k*3,x[k*3],x[k*3+1],x[k*3+2],FAT[k]+(pad?.78:.6));
  const separate=(a,b,dx,dy,dz,r)=>{
   const d=dx*dx+dy*dy+dz*dz;
   if(d>=r*r||d<1e-9)return;
   const l=Math.sqrt(d),f=Math.min(5*h,.20*(r-l))/l;
   // Let a passing coil give way to a planted jaw for the whole opening.
   const A=pad?.rest[a/3],B=pad?.rest[b/3];
   const t=A===B?cl(this.im[a/3]/(this.im[a/3]+this.im[b/3]),.23,.77):A?0:1;
   for(let c=0;c<3;c++){
    const delta=(c===0?dx:c===1?dy:dz)*f;
    x[a+c]+=delta*2*t;p[a+c]+=delta*2*t;x[b+c]-=delta*2*(1-t);p[b+c]-=delta*2*(1-t);
    // A flank draped across a jaw bears the load on several links.
    if(pad&&(a===0||a===(n-1)*3)&&b>=9&&b<(n-3)*3){
     for(let j=-3;j<=3;j++)if(j){
      const i=b+3*j+c,d=delta*2*(1-t)*(1-j*j/14);
      x[i]-=d;p[i]-=d
     }
    }
   }
  };
  for(let m=0;m<near.length;m+=2){
   const i=near[m],j=near[m+1],a=i*3,b=j*3;
   separate(a,b,x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2],(FAT[i]+FAT[j])*(pad?1.12:.83))
  }
  for(const e of [0,1]){
   const a=e?(n-1)*3:0,u=D[e],v=D[1-e];
   for(const [m,r] of JAW[e]){
    const X=x[a]+u.x*m,Y=x[a+1]+u.y*m,Z=x[a+2]+u.z*m;
    clear(a,X,Y,Z,r+.68);
    for(let i=e?0:9;i<(e?n-9:n);i++){
     const b=i*3;
     separate(a,b,X-x[b],Y-x[b+1],Z-x[b+2],pad?FAT[i]+1.10:(r+FAT[i])*.9)
    }
    if(!e)for(const [t,g] of JAW[1]){
     const b=(n-1)*3;
     separate(a,b,X-x[b]-v.x*t,Y-x[b+1]-v.y*t,Z-x[b+2]-v.z*t,pad?2:r+g)
    }
   }
  }
 }
 meet(h){const {x,v,p,F,on,near:P}=this;/* what is pushed out of the way is not thrown: it is put there and gains no speed by it, it only stops coming nearer. And however many pieces of her lie under one, together they lift it no faster than one would */const up_=this.up.fill(0),as=this.aside.fill(0);for(let m=0;m<P.length;m+=2){const i=P[m],j=P[m+1],s=on[i*n+j],t=(s>0?j:i)*3,b=(s>0?i:j)*3,r=(FAT[i]+FAT[j])*.86;let dx=x[t]-x[b],dz=x[t+2]-x[b+2];const vx=v[t]-v[b],vz=v[t+2]-v[b+2],fx=dx+vx*.10,fz=dz+vz*.10,d0=dx*dx+dz*dz,d=Math.min(d0,fx*fx+fz*fz),R2=r*r*1.5625;if(d>=R2)continue;/* so much higher it has to lie: a dome, not a wall, so that it begins to climb before they touch */const need=r*(1-d/R2)-(x[t+1]-x[b+1]);if(need<=-.08)continue;/* nothing holds it up there: it slides off to the side it hangs over */if(this.w[t/3]<1.5&&d0<r*r){const l=Math.sqrt(d0)||1,y=this.stays[t/3],a=5*h/l*(1-y),k=1-Math.exp(-h*(7+20*y));/* and hide rubs on hide */v[t]+=dx*a-vx*k;v[t+2]+=dz*a-vz*k}if(need<=0)continue;/* two of her lie on the third at the most */const T=t/3,over=x[t+1]-F[T];if(over>(this.limp[T]?1.9/* nothing limp climbs */:this.lies[T]>.5?3.9:7))continue;const B=b/3,go=(3.2+.9*Math.min(14,Math.hypot(vx,vz))+2.5*need)*h*(1-.9*this.stays[T])-up_[T],up=Math.max(0,Math.min(need,go)),low=x[b+1]-F[B],dn=low>.02?Math.min(up*.4,low):0;x[t+1]+=up-dn;x[b+1]-=dn;up_[T]+=up-dn;const stop=Math.min(up-dn,Math.max(0,v[b+1]-v[t+1])*h);p[t+1]+=up-dn-stop;p[b+1]-=dn;/* and what is not high enough yet is held back */if(d0<r*r&&need>.3*r){const l=Math.sqrt(d0)||1,f=Math.max(0,Math.min((need-.3*r)*.25,(1.5+.5*Math.min(14,Math.hypot(vx,vz)))*h-Math.max(as[T],as[B])))/l,X=dx*f,Z=dz*f;as[T]+=f*l;as[B]+=f*l;x[t]+=X*.6;x[t+2]+=Z*.6;x[b]-=X*.4;x[b+2]-=Z*.4;/* what still comes nearer is stopped */const n=(vx*dx+vz*dz)/l,c=n<0?Math.min(f*l,-n*h)/l:0;p[t]+=(X-dx*c)*.6;p[t+2]+=(Z-dz*c)*.6;p[b]-=(X-dx*c)*.4;p[b+2]-=(Z-dz*c)*.4}}
  /* the skulls: over what lies there, or off it to the side */for(const e of[0,1]){const D=this.D[e],k0=e?n-1:0,a=k0*3,most=(4+.8*Math.min(14,Math.hypot(v[a],v[a+2])))*h;let UP=0,AS=0;for(const [m,fat] of BONE){const X=x[a]+D.x*m,Y=x[a+1]+D.y*m,Z=x[a+2]+D.z*m;let up=0,sx=0,sz=0;for(let k=e?0:9;k<(e?n-9:n);k++){const i=k*3,dx=X-x[i],dz=Z-x[i+2],r=(FAT[k]+fat)*.86,d=dx*dx+dz*dz,R2=r*r*1.4;if(d>=R2)continue;if(this.sk[e*n+k]<0){/* it lies over the skull: that piece goes up, and the skull is pressed down */const need=r*(1-d/R2)-(x[i+1]-Y);if(need<=0||x[i+1]-F[k]>3.9)continue;const go=Math.max(0,Math.min(need*.6,(4+2.5*need)*h-up_[k]));up_[k]+=go;x[i+1]+=go;p[i+1]+=go-Math.min(go,Math.max(0,v[a+1]-v[i+1])*h);if(d<r*r&&need>.4*r){const l=Math.sqrt(d)||1,f=Math.min((need-.4*r)*.2,3*h)/l;sx+=dx*f;sz+=dz*f}continue}const need=r*(1-d/R2)-(Y-x[i+1]);if(need<=-.08)continue;if(this.w[k0]<1.5&&d<r*r){const l=Math.sqrt(d)||1,y=this.stays[k0],q=5*h/l*(1-y),f=1-Math.exp(-h*(7+20*y));v[a]+=dx*q-(v[a]-v[i])*f;v[a+2]+=dz*q-(v[a+2]-v[i+2])*f}if(need<=0||this.limp[k0]&&Y-F[k0]>1.9)continue;up=Math.max(up,need);if(this.fallen[e]&&d<r*r){
       /* The skull bears down on the coil. Let the coil roll aside under it, sharing the correction across contacts. */
       const l=Math.sqrt(d)||1,f=Math.min(Math.max(0,4*h-as[k]),need*.15)/l;
       as[k]+=f*l;x[i]-=dx*f;x[i+2]-=dz*f;p[i]-=dx*f;p[i+2]-=dz*f
      }
      if(need>.7*r){/* too deep: aside as well */const l=Math.sqrt(d)||1,f=(Math.sqrt(R2)-l)/l*.15;sx+=dx*f;sz+=dz*f}}
     /* against the other skull: they glance off each other */{const O=this.D[1-e],b=(e?0:n-1)*3;for(const [c,g] of[[0,.85],...BONE]){const dx=X-x[b]-O.x*c,dy=Y-x[b+1]-O.y*c,dz=Z-x[b+2]-O.z*c,r=(fat+g)*.92,l=Math.hypot(dx,dy,dz)||1;if(l<r){const f=(r-l)/l*.25;sx+=dx*f;sz+=dz*f;if(dy>0)up=Math.max(up,(r-l)*.5)}}}
     if(!up&&!sx&&!sz)continue;up=Math.min(up,Math.max(0,most*(1-.9*this.stays[k0])-UP));UP+=up;const l=Math.hypot(sx,sz),lim=Math.max(0,(this.fallen[e]?h*1.5:most)-AS);if(l>lim){sx*=lim/l;sz*=lim/l}AS+=Math.min(l,lim);x[a]+=sx*.6;x[a+1]+=up*.7;x[a+2]+=sz*.6;p[a]+=sx*.6;p[a+1]+=up*.7-Math.min(up*.7,Math.max(0,-v[a+1])*h);p[a+2]+=sz*.6;D.x+=sx*.3/m;D.y+=up*.35/m;D.z+=sz*.3/m;const q=Math.hypot(D.x,D.y,D.z)||1;D.x/=q;D.y/=q;D.z/=q}}}
 /* ---- where a skull looks: it turns like the heavy thing it is, and never breaks away from the neck that carries it ---- */
 look(h){const {x}=this;for(const e of[0,1]){const D=this.D[e],Q=this.Q[e],W=this.W[e],T=this.turn[e],a=(e?n-1:0)*3,b=(this.limp[a/3]?e?n-2:1:e?n-3:2)*3;let cx=x[a]-x[b],cy=x[a+1]-x[b+1],cz=x[a+2]-x[b+2];const l=Math.hypot(cx,cy,cz)||1;cx/=l;cy/=l;cz/=l;const t={x:Q.x,y:Q.y,z:Q.z},c=cl(t.x*cx+t.y*cy+t.z*cz,-1,1),w=Math.acos(c);if(w>T.look){const ax=t.y*cz-t.z*cy,ay=t.z*cx-t.x*cz,az=t.x*cy-t.y*cx;if(Math.hypot(ax,ay,az)>1e-6)rot(t,ax,ay,az,w-T.look)}
   let ex=D.y*t.z-D.z*t.y,ey=D.z*t.x-D.x*t.z,ez=D.x*t.y-D.y*t.x;const s=Math.hypot(ex,ey,ez),an=Math.atan2(s,D.x*t.x+D.y*t.y+D.z*t.z),f=s>1e-6?an/s:0,E=2*T.most/T.w,lim=an>E?E/an:1,B=1/(1+2*T.w*h+T.w*T.w*h*h);ex*=f*lim;ey*=f*lim;ez*=f*lim;W[0]=(W[0]+T.w*T.w*h*ex)*B;W[1]=(W[1]+T.w*T.w*h*ey)*B;W[2]=(W[2]+T.w*T.w*h*ez)*B;rot(D,W[0],W[1],W[2],Math.hypot(...W)*h);
   const d=cl(D.x*cx+D.y*cy+D.z*cz,-1,1),y=Math.acos(d),m=T.look*1.35;if(y>m){const ax=D.y*cz-D.z*cy,ay=D.z*cx-D.x*cz,az=D.x*cy-D.y*cx;if(Math.hypot(ax,ay,az)>1e-6)rot(D,ax,ay,az,Math.min(y-m,14*h))}}}
 // it lies on its chin
 chin(ground){const {x,v}=this;for(const e of[0,1]){const D=this.D[e],a=(e?n-1:0)*3,H=HEAD[e]*(.72+.23*(this.relax||0)),X=x[a]+D.x*H,Z=x[a+2]+D.z*H,low=ground(X,Z)+.60-(x[a+1]+D.y*H);if(low>0){const y=Math.min(D.y+low/H,.7),c=Math.hypot(D.x,D.z)||1,s=Math.sqrt(1-y*y)/c;D.x*=s;D.z*=s;D.y=y;const W=this.W[e];W[0]*=.6;W[1]*=.9;W[2]*=.6;if(v[a+1]<0)v[a+1]*=.8}}}
 /* how high the skull has to go to be over what lies at x, z: every piece of her but the last `skip` before that skull, where it will be in a moment */
 crown(x,z,e,skip=10,ahead=.1){const X=this.x,V=this.v;let y=-99;for(let k=e?0:skip;k<(e?n-skip:n);k++){const i=k*3,dx=X[i]+V[i]*ahead-x,dz=X[i+2]+V[i+2]*ahead-z,r=FAT[k]*1.9,d=dx*dx+dz*dz;if(d<r*r)y=Math.max(y,X[i+1]+FAT[k]*.9*(1-d/(r*r)))}return y}
}
