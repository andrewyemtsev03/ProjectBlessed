// Tiling stone and rust textures from Poly Haven scans (CC0): node textures.mjs <node_modules> <scan folder> <out folder>
import {createRequire} from 'module';import path from 'path';const [nm,src,out]=process.argv.slice(2);const sharp=createRequire(path.resolve(nm,'x.js'))('sharp');const FULL=process.env.FULL,N=FULL?4096:2048,K=FULL?'4k':'2k',X=FULL?'jpg':'webp'; // FULL=1: 4K, near-lossless JPEG for Unreal
const fs=await import('fs');fs.mkdirSync(out,{recursive:true});
const raw=async f=>(await sharp(path.join(src,f)).resize(N,N).removeAlpha().raw().toBuffer());
// periodic value noise
const H=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(u,v,p,s)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),m=q=>((q%p)+p)%p;const g=(I,J)=>H(m(I),m(J),s);return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
const fb=(u,v,p,s)=>vn(u,v,p,s)*.5+vn(u,v,p*2,s+1)*.25+vn(u,v,p*4,s+2)*.15+vn(u,v,p*9,s+3)*.1;const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// round colonies of uneven size on a jittered periodic grid
const spots=(u,v,p,s)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let b=0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const I=((i+a)%p+p)%p,J=((j+c)%p+p)%p,r=.12+.55*H(I,J,s+2)**2;if(H(I,J,s+3)<.45)continue;const d=Math.hypot(i+a+H(I,J,s)-x,j+c+H(I,J,s+1)-y)/r;b=Math.max(b,1.35-d*.75)}return Math.min(1,b)};
{const d=await raw(`seaside_rock_diff_${K}.jpg`),arm=await raw(`seaside_rock_arm_${K}.jpg`);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,i=(y*N+x)*3;let c=[d[i],d[i+1],d[i+2]];const L=(c[0]+c[1]+c[2])/3;
  // cooler and a little brighter, more grain contrast, soft large stains
  const g=(1+(L-62)/62*.12)*(1.12+.55*(fb(u,v,5,3)-.5));c=[c[0]*.96*g,c[1]*.99*g,c[2]*1.07*g];
  const fine=vn(u,v,256,40)*.6+vn(u,v,512,41)*.4;
  // lichen: ochre crust and pale grey-green rosettes
  const wu=u+(fb(u,v,9,61)-.5)*.11+(vn(u,v,70,63)-.5)*.012,wv=v+(fb(u,v,9,71)-.5)*.11+(vn(u,v,70,73)-.5)*.012;
  const o1=ss(.60,.72,spots(wu,wv,22,11)+(fine-.5)*.5)*ss(.52,.66,fb(wu,wv,4,17)),o2=ss(.5,.75,spots(wu,wv,16,21)+(fine-.5)*.7)*ss(.42,.6,fb(wu,wv,5,27));
  const mixc=(t,k)=>{const q=.72+.5*fine;for(let a=0;a<3;a++)c[a]=c[a]*(1-k)+t[a]*q*k};mixc([112,113,101],o2*.6);mixc([122,88,44],o1*.62);
  for(let a=0;a<3;a++)d[i+a]=Math.max(0,Math.min(255,c[a]));arm[i+1]=Math.min(255,arm[i+1]+12*Math.max(o1,o2));arm[i+2]=0}
 const w=(b,f,q)=>{const i=sharp(b,{raw:{width:N,height:N,channels:3}});return(FULL?i.jpeg({quality:98,chromaSubsampling:'4:4:4'}):i.webp(q)).toFile(path.join(out,f+'.'+X))};await w(d,'stone_base',{quality:86});await w(arm,'stone_orm',{quality:80});
 if(FULL)fs.copyFileSync(path.join(src,'seaside_rock_nor_gl_4k.jpg'),path.join(out,'stone_normal.jpg'));else await sharp(path.join(src,'seaside_rock_nor_gl_2k.jpg')).webp({quality:90,smartSubsample:true}).toFile(path.join(out,'stone_normal.webp'))}
if(FULL){for(const [a,b] of[['nor_gl','normal'],['arm','orm']])fs.copyFileSync(path.join(src,`rust_coarse_01_${a}_2k.jpg`),path.join(out,`rust_${b}.jpg`));await sharp(path.join(src,'rust_coarse_01_diff_2k.jpg')).modulate({brightness:.62,saturation:.8}).jpeg({quality:98,chromaSubsampling:'4:4:4'}).toFile(path.join(out,'rust_base.jpg'))}else
{// iron rings: darkened rust
 const d=await sharp(path.join(src,'rust_coarse_01_diff_2k.jpg')).resize(1024).modulate({brightness:.62,saturation:.8}).webp({quality:86}).toFile(path.join(out,'rust_base.webp'));
 await sharp(path.join(src,'rust_coarse_01_arm_2k.jpg')).resize(1024).webp({quality:80}).toFile(path.join(out,'rust_orm.webp'));await sharp(path.join(src,'rust_coarse_01_nor_gl_2k.jpg')).resize(1024).webp({quality:90}).toFile(path.join(out,'rust_normal.webp'))}
