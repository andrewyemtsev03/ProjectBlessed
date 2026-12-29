// What the breath of the two-headed serpent does to the field, as plain numbers: where freezing fog lies, where it burns, where steam hides things. No renderer in here and no rules: the fight asks, and gpu/foes/serpent-fx.js draws from the very same numbers, so what hurts is what one sees.
//   const air = airOf(serpent, {fuel, wind})   the one air of this serpent, whoever asks first makes it (js/serpent.js: createSerpent). It stays in serpent.air
//   air.step()                                 once in every frame after serpent.update, or as often as one likes: it goes by her own clock (serpent.t) and never counts a moment twice
/* WHAT A FIGHT ASKS, everything 0..1, x and z in metres, cheap enough for every step and every foot
   air.cold(x,z)      freezing fog lying there now. .15 a wisp round the ankles, 1 a river up to the hip. It rolls on for some metres, pools, and is gone about nine seconds after the breath
   air.burning(x,z)   how hard the ground burns there now: wheat some five seconds, bare earth inside the ring hardly two. Her own burning flank sets wheat alight as well, that never gets over .6
   air.steam(x,z)     how thick the steam stands there. Where fog and fire meet it bursts out, some metres wide and higher than he is, and is gone after some four seconds
   air.veil(ax,az, bx,bz)  how much of b is hidden from somebody at a behind steam (and a little behind fog): over .6 she cannot see him
   air.white(x,z)     ground and wheat white with frost: stays about a minute, until fire comes over it
   air.black(x,z)     burnt: what has burnt does not burn again
   air.blast(x,z)     {ice, fire}: how hard a breath blows through a standing man there in this very moment. It leaves her mouth above his head and strikes the ground some four metres on: within half a metre of her chin he is safe
   air.jet.ice, .fire {on, from, to: the stretch of the cone in metres from her mouth that is full just now, x,y,z, dx,dy,dz, half}: a breath does not stand there at once, fog rolls out at 9 metres a second, fire at 24
   air.onEvent(e=>)   {name:'steam_bursts', x,z, r, strength 0..1}   {name:'wheat_catches', x,z}   {name:'fog_reaches', x,z}: it has come to where the hero stands
   air.clear()        everything gone. After serpent.reset() it does that by itself */
export const CELL=.5,N=256,SIZE=N*CELL;
const H=1/30,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},F=()=>new Float32Array(N*N);
export const LAST={cold:6.2,steam:2.3,white:48},RUN={ice:9,fire:24};
// wheat stands outside the trodden circle, in it there is only stubble. A place that knows better says so: fuel(x,z) 0 nothing .. 1 standing wheat
const FIELD=(x,z)=>{const r=Math.hypot(x,z);return .26+.74*ss(11.6,13.6,r)};
export const airOf=(s,o)=>s.air??=new Air(s,o);
export class Air{
 constructor(s,o={}){this.s=s;this.fuel=o.fuel||FIELD;this.wind=o.wind||(()=>null);this.t=s.t;this.rest=0;this.L=[];Object.assign(this,{C:F(),U:F(),V:F(),S:F(),B:F(),K:F(),W:F(),a:F(),b:F(),c:F(),d:F(),e:F()});/* fog; the way it goes; steam; how hard it burns; what is burnt; white */
  const jet=()=>({on:false,k:0,from:0,to:0,x:0,y:0,z:0,g:0,dx:0,dy:0,dz:1,half:.24,reach:11});this.jet={ice:jet(),fire:jet()};this.box=null;this.stamp=0;this.wait={steam:0,wheat:0,fog:0}}
 onEvent(f){this.L.push(f);return()=>{this.L=this.L.filter(q=>q!==f)}}
 tell(name,o){for(const f of this.L)f({name,t:this.t,...o})}
 clear(){for(const k of ['C','U','V','S','B','K','W'])this[k].fill(0);this.box=null;this.stopJets();this.stamp++}
 stopJets(){for(const j of [this.jet.ice,this.jet.fire])j.from=j.to=j.k=0,j.on=false}
 // ---- asking
 look(A,x,z){const u=x/CELL+N/2-.5,v=z/CELL+N/2-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=N-1||j>=N-1)return 0;const f=u-i,g=v-j,o=j*N+i;return(A[o]*(1-f)+A[o+1]*f)*(1-g)+(A[o+N]*(1-f)+A[o+N+1]*f)*g}
 cold(x,z){return 1-Math.exp(-1.5*this.look(this.C,x,z))}
 steam(x,z){return 1-Math.exp(-1.2*this.look(this.S,x,z))}
 burning(x,z){return cl(this.look(this.B,x,z))}
 white(x,z){return cl(this.look(this.W,x,z))}
 black(x,z){return cl(this.look(this.K,x,z))}
 veil(ax,az,bx,bz){const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/.5));let q=0;for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;q+=this.look(this.S,x,z)*1.1+this.look(this.C,x,z)*.10}return 1-Math.exp(-q*l/(n+1)*.75)}
 // height of the middle of a jet over the ground, l metres on: down to where it strikes, and then along the ground, wider
 lies(j,l){const f=Math.hypot(j.dx,j.dz)||1;return Math.max(.35,j.y+j.dy/f*l-j.g)}
 wide(j,l){const f=Math.hypot(j.dx,j.dz)||1,s=j.dy<0?(j.y-j.g-.35)/-j.dy*f:99;return .32+l*Math.tan(j.half)+Math.max(0,l-s)*.16}
 through(n,x,z){const j=this.jet[n];if(j.to<=j.from)return 0;const f=Math.hypot(j.dx,j.dz)||1,X=x-j.x,Z=z-j.z,l=(X*j.dx+Z*j.dz)/f;if(l<j.from*f||l>j.to*f)return 0;const w=this.wide(j,l),q=Math.abs(Z*j.dx-X*j.dz)/f/w;return q>1?0:(1-q*q*q)*ss(1.95,1.35,this.lies(j,l)-w*.75)*(j.on?j.k:.8)}
 blast(x,z){return{ice:this.through('ice',x,z),fire:this.through('fire',x,z)}}
 // ---- time
 step(){const s=this.s,d=s.t-this.t;this.t=s.t;/* put back to sleep from the middle of a fight: a new beginning, without the old frost and embers (whoever goes home by herself lets them die away) */if(s.state==='sleep'&&this.was&&this.was!=='sleep'&&this.was!=='home')this.clear();this.was=s.state;if(!(d>0)||d>2){if(d<0||d>2)this.rest=0;return}this.rest+=d;let n=0;while(this.rest>=H&&n++<4){this.rest-=H;this.once(H)}if(n>4)this.rest=0}
 reach(x,z,r){const i0=Math.floor((x-r)/CELL+N/2),i1=Math.ceil((x+r)/CELL+N/2),j0=Math.floor((z-r)/CELL+N/2),j1=Math.ceil((z+r)/CELL+N/2),b=this.box;this.box=b?[Math.min(b[0],i0),Math.min(b[1],j0),Math.max(b[2],i1),Math.max(b[3],j1)]:[i0,j0,i1,j1];return[Math.max(2,i0),Math.max(2,j0),Math.min(N-3,i1),Math.min(N-3,j1)]}
 // f(cell, x, z, how far into it 0..1) for every cell of a disc
 disc(x,z,r,f){const [i0,j0,i1,j1]=this.reach(x,z,r);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=(i+.5-N/2)*CELL,Z=(j+.5-N/2)*CELL,q=1-Math.hypot(X-x,Z-z)/r;if(q>0)f(j*N+i,X,Z,q)}}
 once(dt){const s=this.s,{C,U,V,S,B,K,W}=this;if(s.state==='die'||s.state==='dead'){this.stopJets();this.flow(dt,true);this.stamp++;return}let hx=0,hz=0,hk=0,fx=0,fz=0,fk=0;/* where it bursts into steam, where wheat catches */for(const k in this.wait)this.wait[k]-=dt;const burst=(x,z,q)=>{hx+=x*q;hz+=z*q;hk+=q};
  for(const n of ['ice','fire']){const h=s.heads[n],b=h.breath,j=this.jet[n],v=RUN[n];
   if(b.on&&!j.on&&j.to<=j.from)j.from=j.to=0;j.on=!!b.on;j.k=b.k;if(b.on||j.to>j.from){/* the last of it still flies the way it was sent */if(b.on){j.x=b.origin.x;j.y=b.origin.y;j.z=b.origin.z;j.dx=b.dir.x;j.dy=b.dir.y;j.dz=b.dir.z;j.reach=b.reach;j.half=b.half}j.to=Math.min(j.reach,j.to+v*dt);if(!b.on)j.from+=v*dt;if(j.from>=j.to){j.from=j.to=0;continue}}else continue;
   const l0=Math.hypot(j.dx,j.dz)||1,dx=j.dx/l0,dz=j.dz/l0,a=Math.max(j.from,.6)*l0,e=j.to*l0,mid=(a+e)/2,wide=this.wide(j,e)+.3;j.g=s.ground?.(j.x,j.z)??0;if(e<=a)continue;const ice=n==='ice',str=b.on?.35+.65*b.k:.7;
   this.disc(j.x+dx*mid,j.z+dz*mid,Math.hypot((e-a)/2,wide)+.5,(o,X,Z)=>{const x=X-j.x,z=Z-j.z,l=x*dx+z*dz;if(l<a||l>e)return;const w=this.wide(j,l),q=Math.abs(z*dx-x*dz)/w;if(q>1)return;/* how high it passes over this spot: fog falls, fire licks downwards only a little */const y=this.lies(j,l),low=ice?.30+.70*ss(3.2,.9,y-w*.8):ss(2.2,.5,y-w*.9),k=(1-q*q)*low*str;if(k<=.01)return;
    if(ice){const f=dt*k*2.9*(.55+.45*Math.min(1,l/4));if(B[o]>.12){const r=Math.min(f*1.6,B[o]);B[o]-=r;S[o]+=r*2.2;burst(X,Z,r)}else C[o]=Math.min(2.2,C[o]+f);const p=1-Math.exp(-dt*9*k);U[o]+=(dx*7.5*(1-.45*l/j.reach)-U[o])*p;V[o]+=(dz*7.5*(1-.45*l/j.reach)-V[o])*p;W[o]=Math.min(1,W[o]+dt*k*2.4)}
    else{const wet=C[o]+W[o]*.35;if(wet>.06){const r=Math.min(C[o],dt*k*7),m=Math.min(W[o],dt*k*2.2);C[o]-=r;W[o]-=m;S[o]=Math.min(3,S[o]+r*2.6+m*1.2);burst(X,Z,r+m*.5)}else this.light(o,X,Z,k,dt,k>.3?q=>{fx+=X*q;fz+=Z*q;fk+=q}:null);U[o]+=dx*dt*k*14;V[o]+=dz*dt*k*14}})}
  /* herself: her cold end leaves everything white, her hot end sets the wheat alight, and between fog and embers she steams */for(const p of s.press){const c=ss(.42,.26,p.k),f=ss(.62,.80,p.k)*(s.state==='sleep'?0:1);if(c<=0&&f<=0)continue;this.disc(p.x,p.z,p.r*1.15,(o,X,Z,q)=>{if(c>0)W[o]=Math.min(1,W[o]+dt*c*4);if(f>0){if(C[o]>.03){const r=Math.min(C[o],dt*f*3);C[o]-=r;S[o]=Math.min(3,S[o]+r*2);burst(X,Z,r*.5)}W[o]=Math.max(0,W[o]-dt*f*3);if(this.fuel(X,Z)>.5&&B[o]<.6)this.light(o,X,Z,f*.55,dt,null)}})}
  this.flow(dt);
  if(this.wait.steam<=0&&hk>.55){this.wait.steam=.45;this.tell('steam_bursts',{x:hx/hk,z:hz/hk,r:cl(1.2+hk*.8,1.2,5),strength:cl(hk/3.5,.2,1)})}if(this.wait.wheat<=0&&fk>1){this.wait.wheat=.6;this.tell('wheat_catches',{x:fx/fk,z:fz/fk})}
  if(s.hero&&this.wait.fog<=0&&this.cold(s.hero.x,s.hero.z)>.25){this.wait.fog=4;this.tell('fog_reaches',{x:s.hero.x,z:s.hero.z})}this.stamp++}
 // it catches: K says how much of what was there is gone
 light(o,x,z,k,dt,told){const f=this.fuel(x,z)-this.K[o];if(f<=.02)return;const b=this.B[o],to=Math.min(1,k*1.5)*cl(.35+f);if(to>b){const n=b+(to-b)*(1-Math.exp(-dt*9));if(told&&f>.5&&b<.35&&n>=.35)told(1);this.B[o]=n}}
 // fog runs like water, only slower; steam swells and goes with the wind; fire eats what there is
 flow(dt,ending=false){let b=this.box;if(!b)return;b=[Math.max(2,b[0]-1),Math.max(2,b[1]-1),Math.min(N-3,b[2]+1),Math.min(N-3,b[3]+1)];const {C,U,V,S,B,K,W,a,c,d,e}=this,A=this.b,w=this.wind()||{x:0,z:0},kc=Math.exp(-dt/(ending?.32:LAST.cold)),ks=ending?kc:Math.exp(-dt/LAST.steam),kw=Math.exp(-dt/LAST.white),drag=Math.exp(-dt*1.05),D=dt/CELL;let i0=N,j0=N,i1=0,j1=0;
  for(let j=b[1];j<=b[3];j++)for(let i=b[0];i<=b[2];i++){const o=j*N+i;/* down its own slope, and steam from where it is thick */U[o]=(U[o]-(C[o+1]-C[o-1])*dt*3.4-(S[o+1]-S[o-1])*dt*7)*drag+w.x*dt*.16;V[o]=(V[o]-(C[o+N]-C[o-N])*dt*3.4-(S[o+N]-S[o-N])*dt*7)*drag+w.z*dt*.16}
  for(let j=b[1];j<=b[3];j++)for(let i=b[0];i<=b[2];i++){const o=j*N+i,x=cl(i-U[o]*D,1,N-3),y=cl(j-V[o]*D,1,N-3),p=Math.floor(x),q=Math.floor(y),f=x-p,g=y-q,s=q*N+p,m=(1-f)*(1-g),n=f*(1-g),r=(1-f)*g,t=f*g,v=1-cl((U[o+1]-U[o-1]+V[o+N]-V[o-N])*.5*D,-.4,.4);a[o]=(C[s]*m+C[s+1]*n+C[s+N]*r+C[s+N+1]*t)*v;A[o]=(S[s]*m+S[s+1]*n+S[s+N]*r+S[s+N+1]*t)*v;c[o]=U[s]*m+U[s+1]*n+U[s+N]*r+U[s+N+1]*t;d[o]=V[s]*m+V[s+1]*n+V[s+N]*r+V[s+N+1]*t}
  for(let j=b[1];j<=b[3];j++)for(let i=b[0];i<=b[2];i++){const o=j*N+i;let x=a[o]*kc-dt*.012,y=A[o]*ks-dt*.02;C[o]=x>0?x:0;S[o]=y>0?y:0;U[o]=c[o];V[o]=d[o];W[o]*=kw;let h=B[o];if(h>0){const X=(i+.5-N/2)*CELL,Z=(j+.5-N/2)*CELL,f=this.fuel(X,Z);K[o]=Math.min(1,K[o]+h*dt*.24);const left=f-K[o];/* it flares up, and then goes out from what is left */h=left>.02?h+(Math.min(1,.35+left)*Math.min(1,h*1.6)-h)*(1-Math.exp(-dt*1.6)):h*Math.exp(-dt*1.5)-dt*.03;/* fog that lies on it puts it out */if(C[o]>.05){const r=Math.min(C[o],h*dt*1.4);C[o]-=r;if(!ending)S[o]+=r*2.4;h-=r*1.2}B[o]=h>.004?h:0}
   if(C[o]>.003||S[o]>.003||B[o]>0||W[o]>.03){if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j}else U[o]=V[o]=0}
  this.box=i1>=i0?[i0,j0,i1,j1]:null}
 // for the card: fog, how hard it burns, steam, one byte each; the fourth stays as it is. Gives back the cells that changed: from i, j to i, j
 pack(P){const b=this.box,l=this.last;if(!b&&!l)return null;const r=b&&l?[Math.min(b[0],l[0]),Math.min(b[1],l[1]),Math.max(b[2],l[2]),Math.max(b[3],l[3])]:b||l,q=[cl(r[0]-1,0,N-1),cl(r[1]-1,0,N-1),cl(r[2]+1,0,N-1),cl(r[3]+1,0,N-1)];for(let j=q[1];j<=q[3];j++)for(let i=q[0];i<=q[2];i++){const o=j*N+i,k=o*4;P[k]=255*cl(this.C[o]*.5);P[k+1]=255*cl(this.B[o]);P[k+2]=255*cl(this.S[o]/3)}this.last=b;return q}
}
