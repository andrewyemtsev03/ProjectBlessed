// Physically based maps out of the painted game's textures. There the blue of the normal map is the roughness and metal is a constant per mesh; here every texel gets its own:
// colour (the little lantern's glass and the brushwork's hard black taken into account), a normal with the relief of the weave read from the colour, occlusion/roughness/metalness, and the glow of the lantern.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},srgb=v=>255*(v<=.0031308?v*12.92:1.055*cl(v)**(1/2.4)-.055);
const LIN=Float32Array.from({length:256},(_,i)=>lin(i));
export async function maps(sharp,H,glass,web){
 const load=async(f,k)=>{let s=sharp(H+f).removeAlpha();const m=await sharp(H+f).metadata();if(k!==1)s=s.resize(m.width*k,m.height*k,{kernel:'lanczos3'});return{d:await s.raw().toBuffer(),w:m.width*k,h:m.height*k}};
 const enc=(d,w,h,q)=>{const s=sharp(Buffer.from(d.buffer),{raw:{width:w,height:h,channels:3}});return web?s.webp({quality:q,effort:5}).toBuffer():s.png({compressionLevel:9}).toBuffer()};
 const blur=async(a,w,h,s)=>{const b=await sharp(Buffer.from(Uint8Array.from(a,v=>cl(v)*255).buffer),{raw:{width:w,height:h,channels:1}}).blur(s).extractChannel(0).raw().toBuffer();return Float32Array.from(b,v=>v/255)};
 const out={};
 for(const [name,k,relief,kind] of [['body',1,.65,'body'],['sleeve',1,.5,'sleeve'],['sword',1,.5,'sword']]){const c=await load(name+'_c.webp',k),n=await load(name+'_n.webp',k),{w,h}=c,N=w*h,C=new Uint8Array(N*3),NM=new Uint8Array(N*3),O=new Uint8Array(N*3),G=kind==='body'?new Uint8Array(N*3):null,L=new Float32Array(N);
  for(let i=0;i<N;i++)L[i]=Math.sqrt(.25*LIN[c.d[i*3]]+.6*LIN[c.d[i*3+1]]+.15*LIN[c.d[i*3+2]]+.0002*0);
  const wide=await blur(L,w,h,3*k),Hh=L.map((v,i)=>cl(v-wide[i],-.12,.12));let lamp=null;if(G){lamp=new Uint8Array(N);for(const t of glass){const X=[t[0],t[2],t[4]].map(v=>v*w),Y=[t[1],t[3],t[5]].map(v=>v*h),a=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(!a)continue;for(let y=Math.max(0,Math.floor(Math.min(...Y))-1);y<=Math.min(h-1,Math.max(...Y)+1);y++)for(let x=Math.max(0,Math.floor(Math.min(...X))-1);x<=Math.min(w-1,Math.max(...X)+1);x++){const u=((x+.5-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(y+.5-Y[0]))/a,v=((X[1]-X[0])*(y+.5-Y[0])-(x+.5-X[0])*(Y[1]-Y[0]))/a;if(u>-.1&&v>-.1&&u+v<1.1)lamp[y*w+x]=1;}}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,o=i*3,r=c.d[o]/255,g=c.d[o+1]/255,b=c.d[o+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=(mx-mn)/(mx||1),ro=n.d[o+2]/255;
   const e=(X,Y)=>Hh[((Y+h)%h)*w+(X+w)%w],s=relief*k*2.2;let nx=(n.d[o]/255*2-1)*1.15+(e(x-1,y)-e(x+1,y))*s,ny=(n.d[o+1]/255*2-1)*1.15-(e(x,y-1)-e(x,y+1))*s;const l=Math.hypot(nx,ny);if(l>.85){nx*=.85/l;ny*=.85/l;}const nz=Math.sqrt(1-nx*nx-ny*ny);NM[o]=Math.round((nx*.5+.5)*255);NM[o+1]=Math.round((ny*.5+.5)*255);NM[o+2]=Math.round((nz*.5+.5)*255);
   let R=ro,M=0,k3=[1,1,1];
   if(kind==='body'){const gold=ss(.55,.72,sat)*ss(.16,.30,g)*ss(1.05,1.35,g/(b+.02))*ss(.95,.7,ro)*(r<g*2.2?1:0),fit=ss(.76,.66,ro),dark=ss(.24,.12,mx),gl=lamp[i]*ss(.55,.75,r)*ss(.20,.40,r-b);
    M=Math.max(gold*.85,fit*.75)*(1-gl);R=ro>.95?.93-.10*ss(.12,.4,mx)*(1-sat):.30+.62*ro;R=R*(1-M)+(.34+.30*(ro-.4))*M;R=cl(R-.10*dark+Hh[i]*-.35);k3=[1,1,1];
    if(gl>0)for(let q=0;q<3;q++)G[o+q]=Math.round(srgb(LIN[c.d[o+q]]*[1,.80,.52][q])*gl);if(gl>.5)R=.25;}
   else if(kind==='sleeve'){R=.60+.10*(ro-.8)-Hh[i]*.6;}
   else{const lea=ss(.40,.55,sat)*ss(.50,.32,mx);M=1-lea;R=lea*.68+(1-lea)*cl(.30+(ro-.50)*.55-(mx-.7)*.10,.22,.62);
    // the source is a warm, light "painted" steel: cooled and darkened to real worn steel, wear kept
    const g2=.2126*r+.7152*g+.0722*b,st=[.90,.93,1];for(let q=0;q<3;q++){const v=[r,g,b][q],t=(v*.22+g2*.78)*st[q];k3[q]=lea+(1-lea)*(t/(v||1)*.92);}}
   for(let q=0;q<3;q++)C[o+q]=cl(Math.round(c.d[o+q]*k3[q]),0,255);O[o]=255;O[o+1]=Math.round(cl(R,.05,1)*255);O[o+2]=Math.round(cl(M)*255);}
  out[name]={color:await enc(C,w,h,93),normal:await enc(NM,w,h,92),orm:await enc(O,w,h,88),...(G?{glow:await enc(G,w,h,88)}:{})};}
 // the halo: old gilding, scratched, dull in the hollows
 {const w=512,R=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a,b)=>R((a%p+p)%p,(b%p+p)%p);return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v},fb=(x,y,p)=>vn(x*p,y*p,p)*.5+vn(x*p*2,y*p*2,p*2)*.27+vn(x*p*4,y*p*4,p*4)*.23,C=new Uint8Array(w*w*3),NM=new Uint8Array(w*w*3),O=new Uint8Array(w*w*3);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const o=(y*w+x)*3,u=x/w,v=y/w,a=fb(u,v,8),t=ss(.42,.66,a),e=1/w,hx=(fb((u+e)%1,v,16)-fb((u-e+1)%1,v,16))*3,hy=(fb(u,(v+e)%1,16)-fb(u,(v-e+1)%1,16))*3,l=1/Math.hypot(hx,hy,1),col=[[.83,.56,.22],[.30,.17,.07]];for(let q=0;q<3;q++)C[o+q]=Math.round(srgb(col[0][q]*(1-t)+col[1][q]*t));NM[o]=Math.round((-hx*l*.5+.5)*255);NM[o+1]=Math.round((hy*l*.5+.5)*255);NM[o+2]=Math.round((l*.5+.5)*255);O[o]=255;O[o+1]=Math.round((.30+.34*t+.1*vn(u*64,v*64,64))*255);O[o+2]=Math.round((1-.25*t)*255);}
  out.halo={color:await enc(C,w,w,92),normal:await enc(NM,w,w,90),orm:await enc(O,w,w,88)};}
 return out;}
