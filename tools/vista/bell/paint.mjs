// The surfaces. Body: the painted game's own colour and normal pictures, with the painter's pink and gold taken back to linen, skin, iron and bronze, and roughness and metal added.
// Bell and iron: painted here in numbers, at full size, from the same design (rings, lancet arches, drops).
import sharp from 'sharp';import {part,J,ROOT} from './source.mjs';import {HEAD,BALL,CX,CZ,AX,CUP,CUPV,CUPLEN,LIPV,RINGS,STRIKE,vOf,yAt,radius,IRON} from './shape.mjs';
const mix=(a,b,k)=>a+(b-a)*k,cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const h2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,w)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=((i%w)+w)%w,b=(a+1)%w;return(h2(a,j)*(1-u)+h2(b,j)*u)*(1-v)+(h2(a,j+1)*(1-u)+h2(b,j+1)*u)*v};
const fb=(x,y,w,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y+i*17.3,w);t+=a;x*=2;y*=2;w*=2;a*=.5}return s/t};// even noise that closes round u
const v3=(x,y,z)=>{const k=Math.floor(z),f=z-k,w=f*f*(3-2*f);return vn(x+k*37.7+900,y+k*17.1+900,1e6)*(1-w)+vn(x+(k+1)*37.7+900,y+(k+1)*17.1+900,1e6)*w},f3=(x,y,z,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*v3(x,y,z);t+=a;x*=2.03;y*=2.03;z*=2.03;a*=.5}return s/t};// and in space, for shapes that close in a point
const out=(b,w,h,c)=>({data:Buffer.from(b.buffer),info:{raw:{width:w,height:h,channels:c}}});
// height in metres on a sheet of the given size in metres -> normal (Y up, as glTF has it)
const normals=(H,w,h,mx,my,wrap=true,k=1)=>{const o=new Uint8Array(w*h*3),px=mx/w*2,py=my/h*2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=H[y*w+(wrap?(x-1+w)%w:Math.max(0,x-1))],r=H[y*w+(wrap?(x+1)%w:Math.min(w-1,x+1))],u=H[Math.max(0,y-1)*w+x],d=H[Math.min(h-1,y+1)*w+x];let nx=-(r-l)/px*k,ny=(d-u)/py*k;const q=1/Math.hypot(nx,ny,1),i=(y*w+x)*3;o[i]=(nx*q*.5+.5)*255+.5;o[i+1]=(ny*q*.5+.5)*255+.5;o[i+2]=(q*.5+.5)*255+.5}return o};
// how high a spot lies above what surrounds it
const cavity=async(H,w,h,r,scale)=>{const u=new Uint8Array(w*h);let lo=1e9,hi=-1e9;for(const v of H){if(v<lo)lo=v;if(v>hi)hi=v}const s=255/(hi-lo||1);for(let i=0;i<u.length;i++)u[i]=(H[i]-lo)*s;const b=await sharp(u,{raw:{width:w,height:h,channels:1}}).blur(r).extractChannel(0).raw().toBuffer();const o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=(H[i]-(b[i]/s+lo))/scale;return o};

// ---- the bell: u once round, v along the line of shape.mjs. W x W/2
export async function bronze(W){const Hh=W/2,N=W*Hh,H=new Float32Array(N),A=new Float32Array(N),mx=2*Math.PI*.135*1.55,my=CUPLEN*1.55;const yv=new Float32Array(Hh),rv=new Float32Array(Hh);for(let y=0;y<Hh;y++){const [r,q]=yAt((y+.5)/Hh);rv[y]=r;yv[y]=q}
 const band=[1.6535,1.6865],n=22;// lancets that cross, a drop hanging from every second foot
 const line=(d,w)=>ss(w,w*.35,Math.abs(d));
 for(let y=0;y<Hh;y++){const v=(y+.5)/Hh,Y=yv[y],outside=v<LIPV-.012,r=rv[y];for(let x=0;x<W;x++){const u=(x+.5)/W,i=y*W+x;let h=0,a=0;
   if(outside&&Y<1.7045&&Y>1.60){const c=u*n,ph=c-Math.floor(c);let m=0;// each arch: two arcs of a circle that meet in a point; twice, half a step apart
     const cell=2*Math.PI*r/n;for(const s of [0,.5]){const q=((c+s)%1+1)%1,t=Math.abs(q-.5)*2;/* 0 middle, 1 foot */const top=band[1]-.0035,foot=band[0]+.002,k=(Y-foot)/(top-foot);if(k>-.02&&k<=1.03){const at=-.9+1.9*Math.sqrt(Math.max(0,1-Math.max(0,k)**2*.7756));m=Math.max(m,line((t-at)*cell*.5,.0019)*ss(1.03,.99,k)*(at>-.04?1:0));}}
     // drops
     const f=Math.round(c),d=(c-f)*cell,D=band[0]-Y;if(D>-.004&&D<.026){m=Math.max(m,line(d,.0015)*ss(.022,.020,D)*ss(-.004,-.002,D));m=Math.max(m,ss(.0036,.0025,Math.hypot(d,(D-.0215)*.62)));m=Math.max(m,ss(.0029,.002,Math.hypot(d,D+.0005)))}
     h+=m*.0019;a=m;
     }
   if(outside&&Y<1.6025&&Y>1.594){const q=((u*66)%1)-.5,d=q*2*Math.PI*r/66;const b=ss(.0024,.0016,Math.hypot(d,Y-1.5975));h+=b*.0011;a=Math.max(a,b)}
   A[i]=a;H[i]=h*1.55;}}
 // the casting itself: skin of the metal, pits, dents, scratches, and the scar where he strikes himself
 const su=1-((STRIKE.a/(2*Math.PI))),sv=vOf(STRIKE.y);const dents=Array.from({length:46},(_,i)=>[h2(i,1),h2(i,2)*(LIPV-.06)+.05,.004+.010*h2(i,3)**2,.0003+.0011*h2(i,4)]);
 for(let i=0;i<34;i++){const a=h2(i,51)*6.28,q=Math.sqrt(h2(i,52))*.055;dents.push([su+Math.cos(a)*q,sv+Math.sin(a)*q*.55-.01,.005+.008*h2(i,53),.0009+.0014*h2(i,54)])}
 for(const [du,dv,R,D] of dents){const X=du*W,Y=dv*Hh,rx=R/mx*W,ry=R/my*Hh;for(let y=Math.max(0,Y-ry|0);y<Math.min(Hh,Y+ry+1);y++)for(let x=X-rx|0;x<X+rx+1;x++){const q=Math.hypot((x-X)/rx,(y-Y)/ry);if(q<1)H[y*W+((x%W)+W)%W]-=D*(1-q*q)**2*.8}}
 const S=new Float32Array(N);for(let i=0;i<900;i++){let x=h2(i,11)*W,y=h2(i,12)*Hh*LIPV,a=(h2(i,13)-.5)*2.6+(h2(i,14)<.3?1.57:0);const near=i<240;if(near){x=(su+(h2(i,15)-.5)*.16)*W;y=(sv-.01+(h2(i,16)-.5)*.12)*Hh}const l=(near?.006:.004+.03*h2(i,17)**2)/mx*W,d=h2(i,18)*.8+.2,c=(h2(i,19)-.5)*.6;for(let k=0;k<l;k+=.6){const X=((x|0)%W+W)%W,Y=y|0;if(Y>=0&&Y<Hh)S[Y*W+X]=Math.max(S[Y*W+X],d*ss(0,.2,k/l)*ss(1,.7,k/l));x+=Math.cos(a+c*k/l);y+=Math.sin(a+c*k/l)*my/mx*W/Hh/(my/mx*W/Hh||1)}}
 const f1=new Float32Array(N);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const u=x/W,v=y/Hh,i=y*W+x,g=fb(u*220,v*130,220,3),p=vn(u*340,v*200,340),q=fb(u*24,v*14,24,4);f1[i]=q;H[i]+=(g-.5)*.00045-ss(.80,.93,p)*.00050*ss(.35,.6,q)-S[i]*.00016;}
 // what stands proud is rubbed bright, what lies deep goes green. The rings are in the shape already, so their edges are added here by hand
 const big=new Float32Array(Hh),near=new Float32Array(Hh);for(let y=0;y<Hh;y++){const Y=yv[y],v=(y+.5)/Hh;if(v>LIPV+.03)continue;let e=0,d=0;for(const [c,w] of RINGS){const q=Math.abs(Y-c)/w;e=Math.max(e,ss(1.12,.72,q));d=Math.max(d,ss(1.2,1.45,q)*ss(3.4,1.6,q))}if(Y<1.7045||v>.2)e=Math.max(e,ss(.038,.006,Math.abs(v-LIPV+.012))),0;big[y]=e;near[y]=d}
 const cav=await cavity(H,W,Hh,W/420,.0009);const C=new Uint8Array(N*3),O=new Uint8Array(N*3);const lin=c=>Math.round(255*Math.pow(cl(c),1/2.2));
 for(let y=0;y<Hh;y++){const v=(y+.5)/Hh,ins=ss(LIPV+.008,LIPV+.04,v),Y=yv[y];for(let x=0;x<W;x++){const i=y*W+x,u=(x+.5)/W,q=f1[i],fine=fb(u*90,v*52,90,4),str=vn(u*150,v*5+3,150)*.6+vn(u*61,v*3,61)*.4;const sd=Math.hypot((((u-su)%1+1.5)%1-.5)*mx,(v-sv)*my),scar=ss(.085,.02,sd);
   let worn=cl(big[y]*(.55+.8*q)+A[i]*1.05*(.45+q)+cav[i]*.30+(fine-.5)*.55-.10+scar*.75);worn=ss(.22,.85,worn);worn=Math.max(worn,S[i]*.55)*(1-ins*.92);
   // verdigris: in the hollows, under the rings, and in runs below them where water has stood
   let ver=cl(near[y]*.75+(1-A[i])*ss(1.65,1.66,Y)*ss(1.692,1.685,Y)*.40+ss(-.05,-.7,cav[i])*.55+ss(.50,.78,str*.65+q*.35)*.62*ss(1.706,1.695,Y));ver=cl(ver*1.35+ss(.55,.75,q)*.30);ver*=ss(.33,.58,fine*.55+q*.45)*(1-worn*.95)*(1-ins*.35);
   const dark=mix(.35,1,ss(.25,.7,q*.5+fine*.5));
   // brown skin of old bronze -> bare metal -> green salt
   let r=mix(.175*dark,.68,worn),g=mix(.125*dark,.49,worn),b=mix(.068*dark,.25,worn);const vk=ver*.88,l=.6+.6*fine;r=mix(r,.105*l,vk);g=mix(g,.215*l,vk);b=mix(b,.168*l,vk);if(ins>0){const s=ins*.55;r=mix(r,.040,s);g=mix(g,.027,s);b=mix(b,.018,s)}
   C[i*3]=lin(r);C[i*3+1]=lin(g);C[i*3+2]=lin(b);O[i*3]=255*cl(1-ss(.0,-1,cav[i])*.5-near[y]*.22-ins*.35);O[i*3+1]=255*cl(mix(mix(.60,.30,worn),.88,vk)+(fine-.5)*.22+ins*.12);O[i*3+2]=255*cl(1-vk*.92);}}
 return{color:out(C,W,Hh,3),normal:out(normals(H,W,Hh,mx,my),W,Hh,3),orm:out(O,W,Hh,3)}}

/* The cracks, on the bell's own sheet. R: how early a spot opens: it is open once crack > 1 - R. G: 1 along the middle of the crack, 0 beside it. B: the soft light round it.
   Three grow up from the rim as his health goes, each with branches, and the last ones only open when he is nearly dead. */
export async function cracks(W){const Hh=W/2,R=new Float32Array(W*Hh),G=new Float32Array(W*Hh),mx=2*Math.PI*.135*1.55,my=CUPLEN*1.55;
 const dot=(u,v,wd,t)=>{const X=u*W,Y=v*Hh,rx=wd*2.6/mx*W+1.2,ry=wd*2.6/my*Hh+1.2;for(let y=Math.max(0,Y-ry|0);y<=Math.min(Hh-1,Y+ry);y++)for(let x=X-rx|0;x<=X+rx+1;x++){const d=Math.hypot((x-X)/W*mx,(y-Y)/Hh*my),g=ss(1.9,.25,d/wd),i=y*W+((x%W)+W)%W;if(g>0){if(g>G[i])G[i]=g;const o=1-t;if(o>R[i])R[i]=o}else if(d<wd*2.6&&R[i]<1-t)R[i]=Math.max(R[i],1-t)}};
 let seed=5;const rnd=()=>h2(seed++,77);// a crack: a broken line that keeps its heading, thins out, and opens along its length between t0 and t1
 const run=(u,v,a,len,w,t0,t1,deep)=>{const st=.0007,n=len/st;let turn=0,next=0,h=a;for(let k=0;k<n;k++){const f=k/n;if(k>=next){turn=(rnd()-.5)*1.5;next=k+4+rnd()*13;h=a+turn}const wd=w*Math.pow(1-f,.7)*(.65+.7*rnd());dot(u,v,Math.max(.00042,wd),mix(t0,t1,f));u+=Math.sin(h)*st/mx;v-=Math.cos(h)*st/my;if(v<.10)break;if(deep&&k>10&&rnd()<st/deep)run(u,v,h+(rnd()<.5?-1:1)*(.55+.6*rnd()),len*(.14+.24*rnd()),wd*.62,mix(t0,t1,f)+.03,Math.min(.99,mix(t0,t1,f)+.22),deep>.03?0:.035)}};
 const L=[[.945,.40,.0046,.02,.70],[.085,.34,.0040,.24,.86],[.60,.33,.0038,.42,.95],[.33,.27,.0032,.58,.98]];L.forEach(([u,len,w,a,b],i)=>{run(u,LIPV+.004,(h2(i,9)-.5)*.35,len,w,a,b,.022);run(u,LIPV,Math.PI,.030,w*.8,a,a+.1,0)});
 const g8=Uint8Array.from(G,x=>x*255),B=await sharp(g8,{raw:{width:W,height:Hh,channels:1}}).blur(W/300).extractChannel(0).raw().toBuffer(),r8=await sharp(Uint8Array.from(R,x=>x*255),{raw:{width:W,height:Hh,channels:1}}).dilate?.(1).extractChannel(0).raw().toBuffer().catch(()=>null)||Uint8Array.from(R,x=>x*255);
 // the soft light must know when it opens as well: the nearest opening time is carried outwards
 let T=Float32Array.from(r8,x=>x/255);const step=Math.max(1,W/1024|0);for(let p=0;p<9;p++){const q=T.slice();for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=y*W+x;if(T[i]>0)continue;let m=0;for(const [a,b] of [[-step,0],[step,0],[0,-step],[0,step]]){const Y=y+b;if(Y>=0&&Y<Hh)m=Math.max(m,T[Y*W+((x+a)%W+W)%W])}q[i]=m}T=q}
 const o=new Uint8Array(W*Hh*3);for(let i=0;i<W*Hh;i++){o[i*3]=T[i]*255;o[i*3+1]=G[i]*255;o[i*3+2]=Math.min(255,B[i]*2.2)}return out(o,W,Hh,3)}

// ---- iron and the haft: u once round, v shared out as IRON says
export async function iron(W){const inn=(k,v)=>v>=IRON[k][0]-.005&&v<=IRON[k][1]+.005;const on=(k,p,m)=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return v=>{const q=cl((v-IRON[k][0])/(IRON[k][1]-IRON[k][0]))*s.at(-1);let i=1;while(i<p.length-1&&s[i]<q)i++;const e=cl((q-s[i-1])/(s[i]-s[i-1]));return[mix(p[i-1][0],p[i][0],e)*m,mix(p[i-1][1],p[i][1],e)*m]}},shapes=[['head',on('head',[...HEAD].reverse(),1.9)],['ball',on('ball',BALL,1.55)],['axle',on('axle',[[.021,.2],[.021,-.2]],1.55)],['rod',on('rod',[[.011,1.7],[.0105,1.524]],1.55)],['link',on('link',[[.02,0],[.02,.03]],1.9)],['band',on('band',[[.021,0],[.021,.03]],1.9)]],HS=v=>{for(const [k,g] of shapes)if(inn(k,v))return g(v);return[.03,v]};
 const N=W*W,H=new Float32Array(N),C=new Uint8Array(N*3),O=new Uint8Array(N*3),Wd=new Float32Array(N),mx=1.05,my=1.02,lin=c=>Math.round(255*Math.pow(cl(c),1/2.2));
 for(let y=0;y<W;y++){const v=(y+.5)/W,ha=inn('haft',v)&&v>.31,inH=!ha,hs=HS(v);for(let x=0;x<W;x++){const u=(x+.5)/W,i=y*W+x;if(inH){const a=u*2*Math.PI,X=Math.sin(a)*hs[0],Y=hs[1],Z=Math.cos(a)*hs[0],f=f3(X*22,Y*22,Z*22,4),p=f3(X*105,Y*105,Z*105,3),d=v3(X*30,Y*30,Z*30),d2=v3(X*55,Y*55,Z*55);H[i]=(f-.5)*.0060+(p-.5)*.0014-ss(.62,.9,p)*.0011-ss(.55,.95,d)*.0034-ss(.6,.95,d2)*.0020}else if(ha){const wv=fb(u*5,v*14,5,3)*.35,g=fb((u+wv*.1)*46,v*26,46,3),cr=ss(.60,.78,fb((u+wv*.08)*30,v*15+9,30,3));H[i]=(g-.5)*.0040-cr*.0065;Wd[i]=1;}else{const f=fb(u*22,v*24,22,4),p=fb(u*96,v*100,96,3),d=vn(u*26,v*27,26),d2=vn(u*47+.3,v*50,47);H[i]=(f-.5)*.0060+(p-.5)*.0016-ss(.62,.9,p)*.0011-ss(.55,.95,d)*.0034-ss(.6,.95,d2)*.0020;}}}
 const cav=await cavity(H,W,W,W/200,.0026);
 for(let y=0;y<W;y++){const v=(y+.5)/W,hd=(v-IRON.head[0])/(IRON.head[1]-IRON.head[0]),inH=!(inn('haft',v)&&v>.31),hs=HS(v);// the head runs from the face (0) to its back (1)
  // edges that take the knocks
  let e=0;if(hd>-.01&&hd<1.01){e=Math.max(ss(.30,.02,hd),ss(.045,.0,Math.abs(hd-.615)),ss(.028,.0,Math.abs(hd-.535)))}for(const k of ['band','axle','link'])if(inn(k,v))e=Math.max(e,.45);if(inn('ball',v))e=Math.max(e,ss(.8,.2,Math.abs((v-IRON.ball[0])/(IRON.ball[1]-IRON.ball[0])-.42)*2.2));
  for(let x=0;x<W;x++){const u=(x+.5)/W,i=y*W+x,X=Math.sin(u*6.2832)*hs[0],Z=Math.cos(u*6.2832)*hs[0],q=inH?f3(X*9+3,hs[1]*9,Z*9,4):fb(u*9,v*10,9,4),fine=inH?f3(X*115,hs[1]*115,Z*115,3):fb(u*110,v*115,110,3);let r,g,b,ro,me,ao=cl(1-ss(0,-1.2,cav[i])*.55);
   if(Wd[i]){const worn=ss(.3,.7,Math.exp(-(((v-.44)/.055)**2))*.9+(q-.5)*.6),l=.55+.75*fb(u*46,v*26,46,3),dk=ss(0,-1.1,cav[i]);r=mix(.070,.125,worn)*l;g=mix(.043,.074,worn)*l;b=mix(.026,.043,worn)*l;r=mix(r,.012,dk*.8);g=mix(g,.009,dk*.8);b=mix(b,.007,dk*.8);ro=mix(.80,.52,worn)+(fine-.5)*.15;me=0;}
   else{let ed=0;if(hd>.03&&hd<.60){const w=u*10,k=Math.abs(w-Math.round(w));ed=ss(.085,.0,k)*.55}const wear=ss(.30,.85,Math.max(e,ed)*(.45+.9*q)+cav[i]*.25+(fine-.5)*.35),rust=ss(.50,.72,q*.6+fine*.4+ss(.1,-.8,cav[i])*.16)*(1-wear);r=mix(.062,.36,wear);g=mix(.059,.335,wear);b=mix(.060,.31,wear);const l=.6+.8*fine;r=mix(r,.165*l,rust);g=mix(g,.064*l,rust);b=mix(b,.026*l,rust);ro=mix(mix(.56,.30,wear),.88,rust)+(fine-.5)*.16;me=1-rust*.9;}
   C[i*3]=lin(r);C[i*3+1]=lin(g);C[i*3+2]=lin(b);O[i*3]=ao*255;O[i*3+1]=cl(ro)*255;O[i*3+2]=me*255;}}
 return{color:out(C,W,W,3),normal:out(normals(H,W,W,mx,my,true,.9),W,W,3),orm:out(O,W,W,3)}}

// ---- the body, S x S
export async function body(S){const T=2048,src=await sharp(ROOT+'game/bell/body_c.webp').removeAlpha().raw().toBuffer(),nor=await sharp(ROOT+'game/bell/body_n.webp').removeAlpha().raw().toBuffer();
 // which kind of thing every spot of the sheet is: 1 iron, 2 bronze strap, 3 headstock timber, 4 bare skin, 5 the hollow under the bell where the head was, 0 cloth and leather
 const kind=new Uint8Array(T*T),paint=(g,f)=>{for(let t=0;t<g.I.length;t+=3){const v=[g.I[t],g.I[t+1],g.I[t+2]],c=[0,1,2].map(a=>(g.P[v[0]*3+a]+g.P[v[1]*3+a]+g.P[v[2]*3+a])/3),k=f(c,v,g);if(k<0)continue;const p=v.map(i=>[g.U[i*2]*T,g.U[i*2+1]*T]),x0=Math.max(0,Math.min(...p.map(q=>q[0]))-2|0),x1=Math.min(T-1,Math.max(...p.map(q=>q[0]))+2|0),y0=Math.max(0,Math.min(...p.map(q=>q[1]))-2|0),y1=Math.min(T-1,Math.max(...p.map(q=>q[1]))+2|0);if((x1-x0)*(y1-y0)>4e5)continue;const ar=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1]);if(!ar)continue;const e=(a,b,x,y)=>((p[b][0]-p[a][0])*(y-p[a][1])-(p[b][1]-p[a][1])*(x-p[a][0]))/ar;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const m=Math.min(e(0,1,x,y),e(1,2,x,y),e(2,0,x,y));if(m>-.15&&(m>=0||!kind[y*T+x]))kind[y*T+x]=k}}};
 paint(part('body'),(c,v,g)=>{const x=Math.abs(c[0]);if(x>.15&&x<.33&&c[1]>1.452)return 1;const l=(g.L[v[0]]+g.L[v[1]]+g.L[v[2]])/3;if(x>.40&&l<.10&&c[1]>1.20)return 4;if(c[1]>1.20&&c[1]<1.47&&Math.hypot(c[0],c[2]+.01)<.135)return 5;return 0});
 paint(part('bell'),c=>{const x=Math.abs(c[0]-CX);if(c[1]<1.752)return 2;return x>.012&&x<.066&&c[1]<1.802&&Math.abs(c[2]-CZ)>.050?2:3});
 const C=new Uint8Array(T*T*3),O=new Uint8Array(T*T*3),HL=new Float32Array(T*T);for(let i=0;i<T*T;i++){let r=src[i*3]/255,g=src[i*3+1]/255,b=src[i*3+2]/255;const l=.3*r+.59*g+.11*b,k=kind[i],x=i%T,y=i/T|0,n=fb(x/T*60,y/T*60,60,4),n2=fb(x/T*230,y/T*230,230,3);let ro=.9,me=0,ao=cl(.55+ss(.02,.22,l)*.45);
   if(k===1){const w=ss(.16,.34,l),ru=ss(.52,.74,n*.7+n2*.3+(l<.1?.06:0))*(1-w);const s=.55+l*2.4;r=mix(.17*s,.42,w);g=mix(.165*s,.405,w);b=mix(.17*s,.39,w);r=mix(r,.34*s,ru*.8);g=mix(g,.20*s,ru*.8);b=mix(b,.12*s,ru*.8);ro=mix(mix(.62,.36,w),.88,ru)+(n2-.5)*.2;me=1-ru*.9}
   else if(k===2){const w=ss(.30,.78,l+(n-.5)*.3),ve=ss(.50,.72,n)*(1-w)*.75;r=mix(.30+.3*l,.80,w);g=mix(.215+.25*l,.645,w);b=mix(.14+.18*l,.44,w);r=mix(r,.30,ve);g=mix(g,.43,ve);b=mix(b,.38,ve);ro=mix(mix(.55,.28,w),.85,ve);me=1-ve*.9}
   else if(k===3){const m=l*.85;r=m*1.02+.035;g=m*.80+.026;b=m*.58+.02;ro=.82-.15*ss(.4,.8,l)}
   else if(k===4){// dead skin: pale, grey, the veins stay
     const m=.10+l*.92,red=ss(.10,.24,r-g);r=m*mix(1.0,1.06,red);g=m*.90;b=m*mix(.80,.76,red);const br=ss(.55,.75,n)*.35;r*=1-br*.42;g*=1-br*.50;b*=1-br*.30;ro=.60+.2*(1-l)+(n2-.5)*.1}
   else{// cloth: old linen where it was pink, dried blood where it was red, leather and soot where it was dark
     const maroon=ss(.05,.13,(r-g)-(g-b)*.45)*ss(.46,.26,l),m=.022+l*.86;const R=m*1.05,G=m*.905,B=m*.745;r=mix(R,m*1.36+.012,maroon*.85);g=mix(G,m*.60,maroon*.85);b=mix(B,m*.52,maroon*.85);const di=ss(.42,.70,n);r*=1-di*.24;g*=1-di*.27;b*=1-di*.30;ro=mix(.66,.94,ss(.10,.30,l))+(n2-.5)*.1;if(k===5){const q=1-.80*ss(.10,.34,l);r*=q*(.8+.5*n);g*=q*(.7+.4*n);b*=q*(.7+.3*n);ro=.9}}
   if(k===0){
     // Smoke and wear have taken most of the dye out of his outer coat.
     const light=.30*r+.59*g+.11*b,flax=.060+.54*light+.08*(n-.5)+.09*(n2-.5);
     const wear=ss(.04,.25,light);
     r=mix(r,flax*1.09,.85*wear);g=mix(g,flax*.96,.86*wear);b=mix(b,flax*.82,.86*wear);
     ro=Math.max(ro,.79+.09*n2);
   }
   C[i*3]=cl(r)*255;C[i*3+1]=cl(g)*255;C[i*3+2]=cl(b)*255;O[i*3]=ao*255;O[i*3+1]=cl(ro)*255;O[i*3+2]=me*255;}
 const up=async b=>S===T?b:sharp(b,{raw:{width:T,height:T,channels:3}}).resize(S,S,{kernel:'lanczos3'}).raw().toBuffer();const c=Buffer.from(await up(C)),o=Buffer.from(await up(O)),n0=await up(nor);
 // the normal picture is soft; what the colour knows of threads, cracks and stitches is raised out of it
 const Lm=new Float32Array(S*S);for(let i=0;i<S*S;i++)Lm[i]=(.3*c[i*3]+.59*c[i*3+1]+.11*c[i*3+2])/255;const cv=await cavity(Lm,S,S,S/1024*2.2,1),nn=new Uint8Array(S*S*3);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,l=cv[y*S+Math.max(0,x-1)],r=cv[y*S+Math.min(S-1,x+1)],u=cv[Math.max(0,y-1)*S+x],d=cv[Math.min(S-1,y+1)*S+x],q=1.5*S/2048*(S>T?.5:1);let nx=(n0[i*3]/127.5-1)*1.6-(r-l)*q,ny=(n0[i*3+1]/127.5-1)*1.6+(d-u)*q;const w=Math.hypot(nx,ny);if(w>.92){nx*=.92/w;ny*=.92/w}const z=Math.sqrt(1-nx*nx-ny*ny);nn[i*3]=nx*127.5+128;nn[i*3+1]=ny*127.5+128;nn[i*3+2]=z*127.5+128;if(S>T){const g=(h2(x,y)-.5)*7;for(let a=0;a<3;a++)c[i*3+a]=Math.max(0,Math.min(255,c[i*3+a]+g*(c[i*3+a]/160)))}}
 const info={raw:{width:S,height:S,channels:3}};return{color:{data:c,info},normal:{data:Buffer.from(nn.buffer),info},orm:{data:o,info}}}
