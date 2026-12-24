//reload _bench/world
// a real run with the real controls: from Bell Square past every named place and back
G.enter(true);G.live(9);const g=G.game;for(let i=0;i<20;i++)G.step(.03);const w=ms=>new Promise(r=>setTimeout(r,ms)),B=g.G,N=B.w;
const id=(x,z)=>((z-B.z)*2|0)*N+((x-B.x)*2|0);const field=(tx,tz)=>{const D=new Int32Array(N*N).fill(-1);let q=[id(tx,tz)];for(let r=0;r<12&&B.b[q[0]];r++)q=[id(tx+(r%3-1)*r*.4,tz+((r/3|0)-1)*r*.4)];if(B.b[q[0]])return null;D[q[0]]=0;let d=0;while(q.length){d++;const n=[];for(const c of q)for(const e of[1,-1,N,-N]){const k=c+e;if(k<0||k>=N*N||B.b[k]||D[k]>=0)continue;D[k]=d;n.push(k)}q=n}return D};
const Z=G.land.D.zones.slice(8).concat(G.land.D.lab.fires2.map(f=>[f[0],'',f[4],f[5],3]));let P=[...Z],tot=0,stuck=0,far=[],jumps=0,T0=0,spots=[];const near=()=>{let b=0;P.forEach((z,i)=>{if(Math.hypot(z[2]-g.pos.x,z[3]-g.pos.z)<Math.hypot(P[b][2]-g.pos.x,P[b][3]-g.pos.z))b=i});return P.splice(b,1)[0]};
let errs=0;const old=console.error;let found=0;
const T9=performance.now();while(P.length&&performance.now()-T9<460e3){const z=near(),D=field(z[2],z[3]);if(!D){far.push(z[0]+' (blocked)');continue}if(D[id(g.pos.x,g.pos.z)]<0){let ok=0;for(const[a,b]of[[.6,0],[-.6,0],[0,.6],[0,-.6]])if(D[id(g.pos.x+a,g.pos.z+b)]>=0)ok=1;if(!ok){far.push(z[0]+' (no way)');continue}}
 let t=0,lx=g.pos.x,lz=g.pos.z,still=0;while(t<140){let c=id(g.pos.x,g.pos.z),b=c,bd=D[c]<0?1e9:D[c],best=c;for(let s=0;s<12;s++){let m=b,md=bd;for(const e of[1,-1,N,-N,N+1,N-1,-N+1,-N-1]){const k=b+e;if(D[k]>=0&&D[k]<md){md=D[k];m=k}}if(m===b)break;b=m;bd=md;
   const ex=B.x+(b%N+.5)/2,ez=B.z+((b/N|0)+.5)/2,L=Math.hypot(ex-g.pos.x,ez-g.pos.z);let ok=1;for(let q=.25;q<L;q+=.25)if(G.land.room(g.pos.x+(ex-g.pos.x)*q/L,g.pos.z+(ez-g.pos.z)*q/L)<.42)ok=0;if(ok||s===0)best=b;else if(s>2)break}
  b=best;bd=D[b]<0?1e9:D[b];
  if(bd<=2&&Math.hypot(z[2]-g.pos.x,z[3]-g.pos.z)<6||D[c]>=0&&D[c]<4)break;const tx=B.x+(b%N+.5)/2,tz=B.z+((b/N|0)+.5)/2,dx=tx-g.pos.x,dz=tz-g.pos.z,l=Math.hypot(dx,dz)||1,wx=dx/l,wz=dz/l;
  G.input.stick=[(wx-wz)*.7071,(wx+wz)*.7071];g.safe=99;g.hp=g.maxHp;const a=[g.pos.x,g.pos.z];G.step(1/30);t+=1/30;const m=Math.hypot(g.pos.x-a[0],g.pos.z-a[1]);tot+=m;if(m<.03){stuck++;still++;if(still===20)spots.push([g.pos.x.toFixed(1),g.pos.z.toFixed(1),z[0]])}else still=0}
 T0+=t;if(t>=140)far.push(z[0]+' '+Math.hypot(z[2]-g.pos.x,z[3]-g.pos.z).toFixed(0)+'m left');else found++;await w(1)}
G.input.stick=[0,0];out.res=[].concat('left',P.length,'metres',tot.toFixed(0),'seconds',T0.toFixed(0),'reached',found,'of',Z.length,'stuck frames',stuck,'trouble',JSON.stringify(far),JSON.stringify(spots),'urns broken',G.alive.urns.broken,'stones',G.alive.stones.S.filter(s=>s.state).length);
