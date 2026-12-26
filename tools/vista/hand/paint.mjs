// The surfaces. Skin: the painted game's own colours, with the painter's light taken out of them, on skin that is worked out in space (no seams): cells, pores, veins, stains. Brass, eye and cracks are painted here in numbers.
import sharp from 'sharp';import {sculpt,TIPS,TOP,AXIS,bones,colour,take} from './source.mjs';import {ss,cl,mix,COLLAR,lathe,disc,IRIS,PUPIL} from './shape.mjs';import fs from 'node:fs';
const T=new Float32Array(65536);{let s=9;for(let i=0;i<65536;i++){s=Math.imul(s^s>>>15,2246822519)+i|0;s=Math.imul(s^s>>>13,3266489917);T[i]=((s^s>>>16)>>>0)/4294967296}}
const h=(i,j,k)=>T[(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791))>>>7&65535];
export const v3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,e=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=e*e*(3-2*e);const a=h(i,j,k),b=h(i+1,j,k),c=h(i,j+1,k),d=h(i+1,j+1,k),A=h(i,j,k+1),B=h(i+1,j,k+1),C=h(i,j+1,k+1),D=h(i+1,j+1,k+1);const p=a+(b-a)*u,q=c+(d-c)*u,r=A+(B-A)*u,s=C+(D-C)*u,m=p+(q-p)*v,n=r+(s-r)*v;return m+(n-m)*w};
const f3=(x,y,z,o=3)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*v3(x,y,z);t+=a;x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+5.3;a*=.5}return s/t};
// distance to the border between cells: the fine net of lines in skin
const cells=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=9,b=9;for(let q=-1;q<2;q++)for(let r=-1;r<2;r++)for(let s=-1;s<2;s++){const I=i+q,J=j+r,K=k+s,dx=I+h(I,J,K)-x,dy=J+h(I+57,J,K)-y,dz=K+h(I,J+91,K)-z,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;a=d}else if(d<b)b=d}return Math.sqrt(b)-Math.sqrt(a)};
const raw=(b,w,h,c)=>({data:Buffer.from(b.buffer,b.byteOffset,b.byteLength),info:{raw:{width:w,height:h,channels:c}}});
const blur=async(F,W,H,s,lo,hi)=>{const u=new Uint16Array(F.length),k=65535/(hi-lo);for(let i=0;i<F.length;i++)u[i]=cl((F[i]-lo)*k,0,65535);const b=await sharp(u,{raw:{width:W,height:H,channels:1}}).toColourspace('grey16').blur(s).raw({depth:'ushort'}).toBuffer({resolveWithObject:true}),q=new Uint16Array(b.data.buffer,b.data.byteOffset,b.data.byteLength/2),c=b.info.channels,o=new Float32Array(F.length);for(let i=0;i<o.length;i++)o[i]=q[i*c]/k+lo;return o};
const relief=(H,W,h,ppu,ppv,wrap)=>{const o=new Uint8Array(W*h*3);for(let y=0;y<h;y++)for(let x=0;x<W;x++){const l=H[y*W+(wrap?(x-1+W)%W:Math.max(0,x-1))],r=H[y*W+(wrap?(x+1)%W:Math.min(W-1,x+1))],u=H[Math.max(0,y-1)*W+x],d=H[Math.min(h-1,y+1)*W+x],nx=-(r-l)*ppu/2,ny=(d-u)*ppv/2,q=1/Math.hypot(nx,ny,1),i=(y*W+x)*3;o[i]=(nx*q*.5+.5)*255+.5;o[i+1]=(ny*q*.5+.5)*255+.5;o[i+2]=(q*.5+.5)*255+.5}return o};

export async function skin(W){const N=W*W,s=sculpt,nv=s.P.length/3,fin=fs.readFileSync(take('game/hand/finish.bin'));
 const src=(await sharp(colour).removeAlpha().resize(W,W,{kernel:'cubic'}).raw().toBuffer());const L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=(src[i*3]*.3+src[i*3+1]*.55+src[i*3+2]*.15)/255;const k=W/2048,[Lf,Lm,Lw]=await Promise.all([blur(L,W,W,1.1*k,0,1),blur(L,W,W,5*k,0,1),blur(L,W,W,26*k,0,1)]);
 // what every texel shows: place, normal, nail, brass, underside, open sky
 const M=new Float32Array(N*10),on=new Uint8Array(N);for(const pass of [0,1])for(let t=0;t<s.I.length;t+=3){const v=[s.I[t],s.I[t+1],s.I[t+2]],p=v.map(i=>[s.U[i*2]*W,s.U[i*2+1]*W]),e=pass?4:0,x0=Math.max(0,Math.floor(Math.min(...p.map(q=>q[0]))-e)),x1=Math.min(W-1,Math.ceil(Math.max(...p.map(q=>q[0]))+e)),y0=Math.max(0,Math.floor(Math.min(...p.map(q=>q[1]))-e)),y1=Math.min(W-1,Math.ceil(Math.max(...p.map(q=>q[1]))+e)),ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],D=ax*by-ay*bx;if(Math.abs(D)<1e-6)continue;const tol=pass?-Math.min(1.5,4*Math.max(Math.hypot(ax,ay),Math.hypot(bx,by))/Math.abs(D)):-1e-4;
  const A=v.map(i=>[s.P[i*3],s.P[i*3+1],s.P[i*3+2],s.N[i*3],s.N[i*3+1],s.N[i*3+2],s.K[i*3],s.K[i*3+1],s.K[i*3+2],fin[i*4]/255]);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(on[i])continue;const X=x+.5-p[0][0],Y=y+.5-p[0][1],a=(X*by-Y*bx)/D,b=(Y*ax-X*ay)/D;if(a<tol||b<tol||a+b>1-tol)continue;on[i]=pass+1;for(let q=0;q<10;q++)M[i*10+q]=A[0][q]*(1-a-b)+A[1][q]*a+A[2][q]*b}}
 const C=new Uint8Array(N*4),O=new Uint8Array(N*3),H=new Float32Array(N),fr=TIPS.map((t,i)=>{const c=bones[4+i*3].t,d=t.map((x,a)=>x-c[a]),l=Math.hypot(...d);return{t,d:d.map(x=>x/l)}});
 for(let i=0;i<N;i++){if(!on[i])continue;const m=i*10,x=M[m],y=M[m+1],z=M[m+2],ny=M[m+4],un=cl(M[m+8]),sky=M[m+9];let r=src[i*3]/255,g=src[i*3+1]/255,b=src[i*3+2]/255;const l=L[i],raw0=Math.max(0,Math.min(1,(r-g-.07)/.14));
  let td=9,F=fr[0];for(const f of fr){const d=Math.hypot(x-f.t[0],y-f.t[1],z-f.t[2]);if(d<td){td=d;F=f}}const nail=ss(.25,.6,M[m+6])*ss(.30,.17,Lm[i]);
  const rx=x-TOP[0],ry=y-TOP[1],rz=z-TOP[2],dist=Math.hypot(rx,ry,rz);
  const big=f3(x*5+3,y*5,z*5,3),mid=f3(x*17,y*17+9,z*17,3),fine=f3(x*70,y*70,z*70,2);
  // skin: the net of fine lines, wide on the back, finer towards the fingers; pores between
  const warp=(mid-.5)*.5,c1=cells(x*46+warp,y*46+warp,z*46-warp),c2=cells(x*120,y*120+warp*2,z*120),net=1-ss(0,.16,c1),net2=1-ss(0,.22,c2);
  // veins: where two swells of the same noise meet
  const vn=v3(x*6.5+big*1.3+20,y*6.5+4,z*6.5+big*1.3),vd=Math.abs(vn-.5),onv=ss(-.25,.35,ny)*(1-un)*ss(.10,.22,td)*(.45+.55*ss(1.1,.4,dist)),vein=ss(.040,.008,vd)*onv,veinw=ss(.085,.0,vd)*onv;
  const d1=Lf[i]-Lm[i],d2=Lm[i]-Lw[i];
  // the painter's light out, his folds kept
  let lum=.47+(Lw[i]-.40)*.32+d2*.50*(1-.7*un)+d1*.50*(1-.8*un);lum*=.84+.30*big+.10*(fine-.5)-net*.055-net2*.03;lum=Math.max(.07,lum);
  const inv=1/Math.max(.10,l);let R=mix(1,r*inv,.45)*1.01,G=mix(1,g*inv,.45),B=mix(1,b*inv,.45)*.99;
  // drained: grey as candle wax above, blood that has sunk into the undersides and the finger ends, raw skin over the knuckles
  const sunk=ss(.42,.75,big*.55+ss(.35,-.75,ny)*.5)*.75,dead=ss(.55,.20,td)*(.55+.45*mid);
  R*=1-.05*sunk;G*=1-.11*sunk;B*=1+.02*sunk;lum*=1-.24*sunk;lum*=1-.46*dead;R*=1+.04*dead;G*=1-.07*dead;B*=1-.03*dead;
  R*=1+.05*raw0;G*=1-.13*raw0;B*=1-.09*raw0;lum*=1-.12*raw0*(.4+mid);
  lum*=1-.26*vein-.10*veinw;R*=1-.18*veinw;G*=1+.01*veinw;B*=1+.05*veinw;
  // what ran out of the bottle
  const spill=ss(.70,.24,dist+(v3(Math.atan2(rx,rz)*4,y*4,2)-.5)*.55);lum*=1-.32*spill*(.5+mid);R*=1-.08*spill;B*=1-.30*spill;
  let ro=.60-.12*ss(.5,.8,mid)+.12*net-.10*raw0-.26*spill*ss(.35,.6,mid)-.08*vein+.10*(fine-.5);
  // the folds hold dirt
  const deep=ss(.0,-.10,d1+d2*.6);lum*=1-.24*deep*(1-un);ro+=.10*deep;
  H[i]=((d1*.0058+d2*.0125)*(1-.75*un)-net*.00100-net2*.00030+veinw*.0016+(mid-.5)*.0016+(fine-.5)*.0005)*(1-nail);
  if(nail>0){// horn: ribs along it, chipped and rubbed grey at the point
   const px=x-F.t[0],py=y-F.t[1],pz=z-F.t[2],al=px*F.d[0]+py*F.d[1]+pz*F.d[2],ox=px-al*F.d[0],oy=py-al*F.d[1],oz=pz-al*F.d[2],or=Math.hypot(ox,oy,oz)||1,rib=v3(ox/or*9+40,oy/or*9,oz/or*9+al*3),rib2=v3(ox/or*26+9,oy/or*26,oz/or*26+al*4),wear=ss(.10,.0,td)*ss(.35,.7,mid*.6+rib2*.4),chip=ss(.70,.80,v3(x*38,y*38,z*38))*ss(.30,.05,td);
   const n0=.052+.035*rib+.030*rib2+.12*wear+.07*chip;lum=mix(lum,n0,nail);R=mix(R,1.10,nail);G=mix(G,.98,nail);B=mix(B,.84,nail);ro=mix(ro,.24+.22*(1-rib)+.30*chip+.18*wear,nail);H[i]+=nail*((rib-.5)*.0018+(rib2-.5)*.0009-chip*.0011)}
  const e=1-(nail>.5?0:0);C[i*4]=255*cl(lum*R*e);C[i*4+1]=255*cl(lum*G*e);C[i*4+2]=255*cl(lum*B*e);
  // alpha is only the order in which he crumbles away (alpha test), in 40 steps
  const go=cl((f3(x*7+50,y*7,z*7,2)*.62+v3(x*24,y*24+7,z*24)*.38-.24)/.52);C[i*4+3]=Math.round(cl(.06+.94*go)*40)/40*255;
  O[i*3]=255*cl((.42+.58*Math.pow(sky,.8))*(1-.45*deep)*(1-.12*net));O[i*3+1]=255*cl(ro,.08,1);O[i*3+2]=0}
 // the gutters: nearest colour, a few steps out
 let edge=[];for(let i=0;i<N;i++)if(on[i])edge.push(i);for(let q=0;q<14;q++){const nx=[];for(const i of edge){const x=i%W;for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<N&&!on[j]){on[j]=1;for(let c=0;c<4;c++)C[j*4+c]=C[i*4+c];for(let c=0;c<3;c++)O[j*3+c]=O[i*3+c];H[j]=H[i];nx.push(j)}}edge=nx}for(let i=0;i<N;i++)if(!on[i]){C[i*4]=C[i*4+1]=C[i*4+2]=60;C[i*4+3]=128;O[i*3]=O[i*3+1]=160}
 const ppm=Math.sqrt(.692/5.263)*W;return{color:raw(C,W,W,4),normal:raw(relief(H,W,W,ppm,ppm),W,W,3),orm:raw(O,W,W,3)}}

// ---- the collar: u once round, v along the profile. Engraved leaves in the band, punched dots along the rims, green salt in every corner
export async function brass(W){const Hh=W/4,N=W*Hh,lt=lathe(COLLAR,4),len=lt.len,mx=2*Math.PI*.30,my=len,H=new Float32Array(N),A=new Float32Array(N),prof=v=>{let i=0;while(i<lt.at.length-2&&lt.at[i+1]<v)i++;const f=cl((v-lt.at[i])/(lt.at[i+1]-lt.at[i]));return[mix(COLLAR[i][0],COLLAR[i+1][0],f),mix(COLLAR[i][1],COLLAR[i+1][1],f)]};
 const line=(d,w)=>ss(w,w*.4,Math.abs(d)),n=10;for(let y=0;y<Hh;y++){const [r,Y]=prof((y+.5)/Hh);const inband=ss(-.188,-.180,Y)*ss(-.040,-.048,Y)*(r>.285?1:0);for(let x=0;x<W;x++){const i=y*W+x,u=(x+.5)/W;if(inband>0){const c=u*n,f=Math.floor(c),q=(c-f)*mx/n,t=Y+.114,w=mx/n;let m=0;
    // a stem that waves round the band, a leaf in every bend, and an eye between them
    const st=Math.sin(c*Math.PI*2)*.030;m=Math.max(m,line(t-st,.0030));for(const s of [.25,.75]){const lx=q-w*s,up=s<.5?-1:1,ly=(t-(s<.5?.030:-.030))*up;for(let k=-2;k<=2;k++){const a=k*.42,X=lx*Math.cos(a)-ly*Math.sin(a),Z=lx*Math.sin(a)+ly*Math.cos(a),L=.050-.007*Math.abs(k),g=Z/L;if(g>0&&g<1){const wd=.0085*Math.sin(Math.PI*Math.pow(g,.7));m=Math.max(m,line(Math.abs(X)-wd,.0016),line(X,.0011)*.7)}}}
    for(const s of [0,.5]){const ex=((c-s-f)+1.5)%1-.5,X=ex*w,Z=t-(s?-.0:0)-(Math.sin(s*Math.PI*2)*.03);m=Math.max(m,line(Math.hypot(X,Z*1.5)-.0105,.0019),ss(.0050,.0036,Math.hypot(X,Z)))}
    m=Math.max(m,line(Y+.180,.0016),line(Y+.048,.0016));H[i]-=m*inband*.0021;A[i]=m*inband}
   for(const Y0 of [-.2025,-.0345]){const q=((u*96)%1-.5)*mx/96,b=ss(.0052,.0030,Math.hypot(q,Y-Y0));if(r>.29){H[i]+=b*.0019}}}}
 const cav=new Float32Array(Hh);for(let y=0;y<Hh;y++){const [r,Y]=prof((y+.5)/Hh);cav[y]=Math.max(...[-.212,-.190,-.042,-.026].map(q=>ss(.009,.001,Math.abs(Y-q))),r<.262&&Y>-.1?1:0,ss(-.255,-.262,Y))}
 const C=new Uint8Array(N*3),O=new Uint8Array(N*3),G=c=>255*Math.pow(cl(c),1/2.2);for(let y=0;y<Hh;y++){const [r,Y]=prof((y+.5)/Hh),pitch=ss(.2560,.2535,r)*(Y>-.1?1:0),rim=Math.max(ss(.020,.004,Math.abs(Y+.240)),ss(.020,.004,Math.abs(Y)))*(r>.30?1:0);for(let x=0;x<W;x++){const i=y*W+x,t=(x+.5)/W*Math.PI*2,X=Math.sin(t)*r,Z=Math.cos(t)*r,big=f3(X*9,Y*9+4,Z*9,3),fine=f3(X*85,Y*85,Z*85,3),run=v3(t*13,Y*5,1)*.6+v3(t*37,Y*6,4)*.4,pit=ss(.74,.86,v3(X*150,Y*150,Z*150));
   const scr=ss(.965,.985,v3(t*60+Y*300,Y*40-t*9,7)),worn=cl(rim*.75+ss(.45,.75,big)*.45+(fine-.5)*.9-A[i]*1.4-cav[y]*.9+scr*.5),ver=cl((cav[y]*.8+A[i]*.75+ss(.52,.75,run)*.55+ss(.55,.75,big)*.2)*(1-worn)*ss(.28,.55,fine));H[i]+=(fine-.5)*.0011+(big-.5)*.0030-pit*.0010-scr*.0003;
   let R=mix(.150,.60,worn),g=mix(.092,.405,worn),b=mix(.036,.150,worn);R=mix(R,.085,ver*.8);g=mix(g,.135,ver*.8);b=mix(b,.090,ver*.8);const dk=1-.55*A[i]-.35*cav[y];R*=dk;g*=dk;b*=dk;if(pitch){R=mix(R,.012,pitch);g=mix(g,.010,pitch);b=mix(b,.007,pitch)}
   C[i*3]=G(R);C[i*3+1]=G(g);C[i*3+2]=G(b);O[i*3]=255*cl(1-.55*cav[y]-.35*A[i]);O[i*3+1]=255*cl(mix(mix(.56,.27,worn),.86,ver)+(fine-.5)*.16-pitch*.25);O[i*3+2]=255*cl((1-ver*.9)*(1-pitch))}}
 return{color:raw(C,W,Hh,3),normal:raw(relief(H,W,Hh,W/mx,Hh/my,true),W,Hh,3),orm:raw(O,W,Hh,3)}}

// ---- the eye, seen from the front as a disc. A dead man's white, yellowed by the fluid; veins that creep in from behind and stop short of the iris; an iris of fibres round a hole
export async function eye(W){const N=W*W,C=new Uint8Array(N*3),O=new Uint8Array(N*3),H=new Float32Array(N),G=c=>255*cl(c),R=.252,V=new Float32Array(N),VT=new Float32Array(N);
 // veins as real branching lines, drawn on the ball
 let sd=11;const rnd=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e37|0;return((sd^sd>>>13)>>>0)/4294967296},put=(a,an,w,k)=>{const rr=disc(a)*W,X=W/2+Math.cos(an)*rr,Y=W/2+Math.sin(an)*rr,st=.31*Math.pow(a/Math.PI,-.38)/Math.PI*W,pw=Math.max(.7,w*st),q=Math.ceil(pw*2.6);for(let y=Math.max(0,Y-q|0);y<=Math.min(W-1,Y+q);y++)for(let x=Math.max(0,X-q|0);x<=Math.min(W-1,X+q);x++){const d=Math.hypot(x-X,y-Y)/pw,i=y*W+x;V[i]=Math.max(V[i],k*ss(1.25,.35,d));VT[i]=Math.max(VT[i],k*.5*ss(2.6,.3,d))}};
 const run=(a,an,w,k,to,dep)=>{let hd=(rnd()-.5)*.6,b=0;while(a>to&&w>.0016){put(a,an,w,k);b=b*.90+(rnd()-.5)*.42;hd=hd*.975+b*.13;a-=.004*Math.cos(hd);an+=.004*Math.sin(hd)/Math.max(.35,Math.sin(a));w*=.9975;k*=.9988;if(dep&&rnd()<.0075){const q=rnd()<.5?-1:1;run(a,an+q*w*.6,w*.62,k*.9,to+.05+rnd()*.35,dep-1);hd-=q*.35}}};for(let i=0;i<26;i++)run(2.4+rnd()*.5,i/26*Math.PI*2+rnd()*.25,.008+.013*rnd(),.55+.45*rnd(),.72+rnd()*.6,2);
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=y*W+x,X=(x+.5)/W-.5,Y=(y+.5)/W-.5,d=Math.min(.5,Math.hypot(X,Y)),a=Math.PI*Math.pow(d/.5,1/.62),an=Math.atan2(Y,X),s=Math.sin(a),px=s*Math.cos(an),py=s*Math.sin(an),pz=Math.cos(a);const n=f3(px*4,py*4,pz*4,3),f=f3(px*22,py*22,pz*22,2);
  // white
  const v=V[i],vt=VT[i],yel=ss(.35,.75,n);let r=mix(.70,.62,yel)-.10*ss(1.3,2.6,a),g=mix(.66,.54,yel)-.20*ss(1.2,2.6,a),b=mix(.52,.34,yel)-.16*ss(1.2,2.6,a);const l=.93+.14*(f-.5);r*=l;g*=l;b*=l;r=mix(r,.52,vt*.55);g=mix(g,.22,vt*.62);b=mix(b,.16,vt*.6);r=mix(r,.36,v*.9);g=mix(g,.050,v*.92);b=mix(b,.035,v*.92);let ro=.16+.06*f,ht=v*.0016+(f-.5)*.0007;
  // iris
  const q=(a-PUPIL)/(IRIS-PUPIL);if(a<IRIS+.06){const ca=Math.cos(an),sa=Math.sin(an),w=f3(ca*3+9,sa*3,a*6,2)-.5,A=an+w*.10,fb=v3(Math.cos(A)*26+60,Math.sin(A)*26,a*7)*.55+v3(Math.cos(A)*58+90,Math.sin(A)*58,a*9)*.45,cr=v3(ca*8+30,sa*8,a*16);let t=ss(.28,.74,fb);
    let ir=mix(.085,.60,t),ig=mix(.105,.60,t),ib=mix(.018,.085,t);const amb=ss(.42,.0,q+(cr-.5)*.25);ir=mix(ir,mix(.20,.74,t),amb*.85);ig=mix(ig,mix(.085,.40,t),amb*.85);ib=mix(ib,.040,amb*.85);const col=ss(.05,.0,Math.abs(q-.36+(cr-.5)*.18));ir*=1+.30*col;ig*=1+.30*col;const lim=ss(.62,1.0,q);ir*=1-.86*lim;ig*=1-.80*lim;ib*=1-.75*lim;const inn=ss(.09,.0,q);ir*=1-.65*inn;ig*=1-.7*inn;const e=ss(1.10,.98,q);r=mix(r,ir,e);g=mix(g,ig,e);b=mix(b,ib,e);ht=mix(ht,(t-.5)*.0014,e);ro=mix(ro,.06,ss(1.25,1.0,q));const ho=ss(.02,-.03,q);r=mix(r,.004,ho);g=mix(g,.004,ho);b=mix(b,.003,ho);if(ho>.5)ht=0}
  C[i*3]=G(r);C[i*3+1]=G(g);C[i*3+2]=G(b);O[i*3]=255;O[i*3+1]=255*ro;O[i*3+2]=0;H[i]=ht}
 const pp=W/(2*Math.PI*R*.5);return{color:raw(C,W,W,3),normal:raw(relief(H,W,W,pp*.8,pp*.8),W,W,3),orm:raw(O,W,W,3)}}

/* The blows it has taken. White lines; alpha is when a piece of a line opens: drawn where alpha > 1 - crack (plain alpha test). u round, v from the top (0) down to the brass (1) */
export async function cracks(W){const Hh=W/2,A=new Float32Array(W*Hh),mx=2*Math.PI*.46,my=1.43;let sd=5;const rnd=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e37|0;return((sd^sd>>>13)>>>0)/4294967296};
 const dot=(u,v,w,o)=>{const X=u*W,Y=v*Hh,rx=w/mx*W+.8,ry=w/my*Hh+.8;for(let y=Math.max(0,Y-ry|0);y<=Math.min(Hh-1,Y+ry);y++)for(let x=X-rx|0;x<=X+rx;x++){const d=Math.hypot((x-X)/rx,(y-Y)/ry);if(d<1){const i=y*W+((x%W)+W)%W;A[i]=Math.max(A[i],o)}}};
 const run=(u,v,a,len,w,t0,t1,dep)=>{const st=.0016,n=len/st;let tn=0,nx=0,hd=a;for(let k=0;k<n;k++){const f=k/n;if(k>=nx){tn=(rnd()-.5)*.42;nx=k+22+rnd()*70;hd=a+tn}dot(u,v,Math.max(.0006,w*(1-f)**.8),1-mix(t0,t1,f));u+=Math.sin(hd)*st/mx;v-=Math.cos(hd)*st/my;if(v<.02||v>.97)break;if(dep&&rnd()<st/.17)run(u,v,hd+(rnd()<.5?-1:1)*(.3+.45*rnd()),len*(.25+.4*rnd()),w*.55,mix(t0,t1,f)+.02,Math.min(.97,mix(t0,t1,f)+.25),dep-1)}};
 // stars where a blade struck, the first soon, the last when it is nearly dead
 [[.04,.42,.05],[.55,.50,.16],[.30,.30,.30],[.80,.36,.42],[.18,.62,.54],[.67,.24,.66],[.42,.58,.78]].forEach(([u,v,t],k)=>{const m=6+(rnd()*4|0);for(let i=0;i<m;i++)run(u,v,i/m*6.283+rnd()*.6,.14+.55*rnd()**1.5,.0017,t,Math.min(.95,t+.22),2);for(const q of [.016,.041,.085])for(let i=0;i<700;i++){const a=i/700*6.283,z=q*(1+.12*Math.sin(a*3+k)+.05*Math.sin(a*7+k*2));if(v3(Math.cos(a)*3+k*9,Math.sin(a)*3,q*50)>.54)dot(u+Math.cos(a)*z/mx,v+Math.sin(a)*z/my,.0007,1-t-.05)}});
 const C=new Uint8Array(W*Hh*4);for(let i=0;i<A.length;i++){C[i*4]=150;C[i*4+1]=164;C[i*4+2]=138;C[i*4+3]=255*cl(A[i])}return raw(C,W,Hh,4)}
