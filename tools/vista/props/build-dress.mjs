// Small dressing for the shrine: node build-dress.mjs <node_modules> <texture folder> <out folder> [names]   (FULL=1: dense meshes for Unreal)
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import {pathToFileURL} from 'url';import * as K from './kit.mjs';import {stone,setSimplifier as ss1,box as planes} from './stone.mjs';
const [nm,texd,out,...want]=process.argv.slice(2);const rq=createRequire(path.resolve(nm,'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)));
const {MeshoptSimplifier}=await im('meshoptimizer');await MeshoptSimplifier.ready;K.setSimplifier(MeshoptSimplifier);ss1(MeshoptSimplifier);const {Document,NodeIO}=await im('@gltf-transform/core');const {EXTTextureWebP}=await im('@gltf-transform/extensions');fs.mkdirSync(out,{recursive:true});
const {fbm,noise,mix,cl,ss,rng,FULL,add,sub,mul,dot,cross,len,nz,lerp,smin,smax,cap,bx,ell,tor,join,rot,xf,mirrorX,tint,crv,sdf,tube,sheet,lathe}=K,D=FULL?3:1,PI=Math.PI;
const MAT={iron:{},blade:{},wax:{},cloth_red:{t:'cloth',f:[.125,.021,.020],two:1},cloth_rot:{t:'cloth',f:[.105,.082,.060],two:1},cloth_pitch:{t:'cloth',f:[.021,.016,.013],r:.58,two:1},leather:{},brass:{},bark:{},wood:{},stone:{},straw:{two:1},feather:{two:1},horn:{},wick:{t:'horn',f:[.8,.7,.6]},glass:{alpha:1}};
const sum=[];
/* nodes: [{name, t:[x,y,z], parts:[[material, geometry]...]}]; children hang under one root called like the file */
async function save(name,nodes,json){const d=new Document(),b=d.createBuffer(),X=FULL?'jpg':'webp';if(!FULL)d.createExtension(EXTTextureWebP).setRequired(true);const M={},I={};let tris=0;
 const tx=(s,k,ext=X)=>I[s+k]??=d.createTexture(s+'_'+k).setImage(fs.readFileSync(path.join(texd,`${s}_${k}.${ext}`))).setMimeType(ext=='jpg'?'image/jpeg':'image/'+ext);
 const mat=m=>M[m]??=(()=>{const o=MAT[m],s=o.t||m,q=tx(s,'orm'),r=d.createMaterial(m).setBaseColorTexture(tx(s,'base',o.alpha&&FULL?'png':X)).setNormalTexture(tx(s,'normal')).setMetallicRoughnessTexture(q).setRoughnessFactor(o.r||1).setMetallicFactor(1).setDoubleSided(!!o.two);if(o.f)r.setBaseColorFactor([...o.f,1]);if(o.alpha)r.setAlphaMode('BLEND');return r})();
 const acc=(t,a)=>d.createAccessor().setType(t).setArray(a).setBuffer(b),root=d.createNode(name);
 for(const nd of nodes){const mesh=d.createMesh(nd.name),by=new Map();for(const [m,g] of nd.parts)by.set(m,[...(by.get(m)||[]),g]);
  for(const [m,L] of by){const g=join(L);for(let t=0;t<g.i.length;t+=3){const [a,q,c]=[0,1,2].map(k=>g.p.slice(g.i[t+k]*3,g.i[t+k]*3+3)),n=[0,1,2].map(k=>g.n[g.i[t]*3+k]+g.n[g.i[t+1]*3+k]+g.n[g.i[t+2]*3+k]);if(dot(cross(sub(q,a),sub(c,a)),n)<0)[g.i[t+1],g.i[t+2]]=[g.i[t+2],g.i[t+1]]}tris+=g.i.length/3;
   const p=d.createPrimitive().setMaterial(mat(m)).setIndices(acc('SCALAR',g.p.length/3<65535?new Uint16Array(g.i):new Uint32Array(g.i))).setAttribute('POSITION',acc('VEC3',new Float32Array(g.p))).setAttribute('NORMAL',acc('VEC3',new Float32Array(g.n))).setAttribute('TEXCOORD_0',acc('VEC2',new Float32Array(g.u))).setAttribute('COLOR_0',acc('VEC4',new Uint8Array(g.c)).setNormalized(true));
   if(g.w.some(v=>v))p.setAttribute('TEXCOORD_1',acc('VEC2',new Float32Array(g.w)));mesh.addPrimitive(p)}
  root.addChild(d.createNode(nd.name).setMesh(mesh).setTranslation(nd.t||[0,0,0]))}
 d.createScene(name).addChild(root);await new NodeIO().registerExtensions([EXTTextureWebP]).write(path.join(out,name+'.glb'),d);if(json)fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(json,null,1).replace(/\[\s+([-\d.e,\s]+?)\s+\]/g,(_,a)=>'['+a.replace(/\s+/g,' ')+']')+'\n');console.log(name,tris,'tris',(fs.statSync(path.join(out,name+'.glb')).size/1e6).toFixed(2)+'MB')}
const r4=v=>v.map(x=>+x.toFixed(4));

// ---------- lantern and bracket
const hexd=(x,z)=>Math.max(Math.abs(z),Math.abs(x*.8660254+z*.5),Math.abs(x*.8660254-z*.5));
/* one candle: axis at c, radius r, height h, dish and drips */
function candle(R,c,r,h,o={}){const sd=R()*50,nd=o.drips??(3+Math.floor(R()*5)),dr=[],ln=[(R()-.5)*.05*(o.lean??1),(R()-.5)*.05*(o.lean??1)];for(let i=0;i<nd;i++){const a=R()*2*PI,L=Math.min(h*.96,h*(.2+R()*R()*.9)+.006),w=.0022+R()*.0026;dr.push({a,L,w,k:(R()-.5)*.5})}
 const at=y=>[c[0]+ln[0]*(y-c[1]),c[2]+ln[1]*(y-c[1])],top=c[1]+h,notch=R()*2*PI,nw=.35+R()*.5;
 const f=(x,y,z)=>{const [ax,az]=at(y),X=x-ax,Z=z-az,q=Math.hypot(X,Z);if(q>r+.03||y>top+.03)return Math.max(q-r-.012,y-top-.012);const a=Math.atan2(Z,X),da=Math.abs(((a-notch+3*PI)%(2*PI))-PI),rim=top+noise(Math.cos(a)*1.4+sd,Math.sin(a)*1.4,sd)*.005-(h>.03?.012:.004)*ss(nw,0,da);
  let d=smax(q-r*(1+.05*noise(X*60+sd,y*26,Z*60)+.32*Math.exp(-Math.max(0,y-c[1])/.012)),y-rim,.004);d=Math.max(d,c[1]-.012-y);const dish=ell(X,y-(rim+.002),Z,r*.80,.011+r*.18,r*.80);d=smax(d,-dish,.003);
  for(const i of dr){const A=i.a,t=cl((rim-y)/i.L),px=Math.cos(A+i.k*t)*(r+.0006),pz=Math.sin(A+i.k*t)*(r+.0006),y0=rim-i.L,yy=cl(y,y0,rim-.002),w=i.w*(1+.55*ss(.72,1,t));d=smin(d,Math.hypot(X-px,y-yy,Z-pz)-w,.0032)}return d};
 const wy=top-.009-r*.1,b=at(top),wl=.013+R()*.006,k=[(R()-.5)*.009,(R()-.5)*.009],W=[[b[0],wy-.004,b[1]],[b[0]+k[0]*.2,wy+wl*.5,b[1]+k[1]*.2],[b[0]+k[0],wy+wl,b[1]+k[1]]];
 return{f,wick:tube(crv(W,FULL?10:4),{r:t=>.0011*(1-.35*t),seg:FULL?8:5,T:.05}),flame:{pos:r4([W[2][0],W[2][1]-.003,W[2][2]]),candleRadius:+r.toFixed(4),flameHeight:+(.022+r*.55).toFixed(3)}}}
function lantern(){const R=rng(5),ap=.0615,parts=[],BY=-.452,seg=FULL?14:7;
 const links=[];for(let i=0;i<4;i++){const y=-.0165-.0285*i,P=[];const n=FULL?28:14;for(let k=0;k<=n;k++){const a=k/n*2*PI,s=Math.sin(a),c=Math.cos(a);P.push([c*.0088,y+s*.0098+Math.sign(s)*.0072*ss(0,.35,Math.abs(s)),0])}links.push(xf(tube(P,{r:.0027,seg,ends:false,T:.35,up:[0,0,1],bump:.0004}),{r:[0,i%2?PI/2:.0,0]}))}
 const roofA=y=>{const t=cl((y+.226)/.062);return .084*Math.pow(1-t,1.35)+.021};
 const f=(x,y,z)=>{const h=hexd(x,z),q=Math.hypot(x,z);let d=smax(h-.0755+.0025*Math.abs(y+.445)/.008,Math.abs(y+.4445)-.0075,.004);d=smin(d,smax(h-.0685,Math.abs(y+.433)-.0055,.003),.002);
  d=Math.min(d,smax(h-.0705,Math.abs(y+.2285)-.0065,.003));// plate under the roof
  if(y>-.24){let rf=Math.max((h-roofA(y))*.72,-(y+.226));rf=Math.max(rf,y+.1655);const a=((Math.atan2(z,x)+PI*2+PI/6)%(PI/3))-PI/6,rr=.052;const vx=q*Math.sin(a);rf=Math.max(rf,-(Math.hypot(vx,(y+.2)*1.0)-.0058+(q<.03?9:0)));// six vent holes
   const rg=((Math.atan2(z,x)+2*PI)%(PI/3))-PI/6;rf=Math.min(rf,Math.max(Math.hypot(q*Math.sin(rg),(h-roofA(y))*.9)-.0032,-(y+.224),y+.17));rf=smin(rf,Math.max(Math.hypot(h-.1015,(y+.2262)*.9)-.0030,-(y+.2300)),.002);d=smin(d,rf,.0025)}
  d=smin(d,smax(q-.0185,Math.abs(y+.165)-.0045,.002),.002);d=smin(d,ell(x,y+.1555,z,.0125,.0085,.0125),.004);d=smin(d,tor(x,y+.1365,z,.0125,.0032),.0025);
  if(y<-.22&&y>-.44){// corner posts and a Latin cross of bars on every side
   const a=Math.atan2(z,x),k=((a+2*PI)%(PI/3))-PI/6,cx=q*Math.sin(k),rr=q*Math.cos(k);d=smin(d,bx(rr-.0708,0,cx,.0042,1,.0042,.0014),.002);const k2=((a+2*PI+PI/6)%(PI/3))-PI/6,t=q*Math.sin(k2);d=smin(d,Math.max(Math.abs(h-.0632)-.0019,Math.min(Math.abs(t),Math.abs(y+.300))-.0021),.0012)}
  for(let i=0;i<3;i++){const a=i*2*PI/3+PI/6;d=smin(d,ell(x-Math.cos(a)*.062,y+.4535,z-Math.sin(a)*.062,.009,.0065,.009),.003)}
  return d+fbm(x*55,y*55,z*55)*.0007};
 parts.push(['iron',sdf(f,[-.122,-.462,-.112],[.122,-.12,.112],{h:.0021,err:.00042,tex:.35,ao:.022,seed:3})],...links.map(l=>['iron',l]));
 const glass=[],Yt=-.234,Yb=-.428,hw=ap*Math.tan(PI/6)-.0022;for(let i=0;i<6;i++){const a=i*PI/3;const bite=i==5;const top=u=>bite?Yt-.02-.075*Math.pow(cl(1-u*1.25),.8)-.012*Math.abs(((u*7)%2)-1):Yt;
  for(const s of[1,-1])glass.push(xf(sheet((u,v)=>[mix(-hw,hw,u),mix(top(u),Yb,v),ap-.0022+s*.0009],bite?24:2,2,{flip:s<0,uv:(u,v,p)=>[u,(Yt-p[1])/(Yt-Yb)]}),{r:[0,a+0,0]}))}
 const c=candle(R,[0,-.429,0],.0185,.082,{drips:7,lean:0});const wax=sdf((x,y,z)=>smin(c.f(x,y,z),ell(x-.004,y+.4285,z+.003,.036,.007,.033)+noise(x*70,1,z*70)*.0015,.006),[-.045,-.431,-.045],[.045,-.33,.045],{h:.0017,err:.00028,tex:.25,ao:.012,keep:p=>p[1]>-.4295});
 return save('lantern',[{name:'lantern_iron',parts},{name:'lantern_glass',parts:glass.map(g=>['glass',g])},{name:'lantern_candle',parts:[['wax',wax]]},{name:'lantern_wick',parts:[['wick',c.wick]]}],{pivot:'top of the chain, inside the first link',flames:[c.flame],light:{pos:[0,-.325,0]}})}
function bracket(){const parts=[],n=k=>k*(FULL?3:1),sq={seg:FULL?24:12,sq:.85,T:.35,bump:.0008};
 const pl=(x,y,z)=>{let d=smax(smax(bx(x,y,z-.0045,.034,.098,.0045,.0015),-(z),.0005),-(Math.hypot(Math.abs(x)-.05,Math.abs(y)-.098)-.026),.003);// hammered back plate with nipped corners
  for(const s of[1,-1]){d=smin(d,ell(x-.001,y-s*.071,z-.0085,.0125,.0125,.0085),.0012)}d=smin(d,bx(x,y-.030,z-.012,.013,.016,.010,.003),.003);d=smin(d,bx(x,y+.040,z-.012,.011,.013,.010,.003),.003);return d+fbm(x*50,y*50,z*50)*.0009};
 parts.push(['iron',sdf(pl,[-.045,-.105,-.001],[.045,.105,.028],{h:.0021,err:.0004,tex:.35,ao:.02})]);
 const HZ=.345,HY=.012;// where the lantern hangs
 const spiral=(cy,cz,r0,r1,a0,turns,m)=>{const P=[];for(let i=0;i<=m;i++){const t=i/m,a=a0+turns*2*PI*t,r=mix(r0,r1,t);P.push([0,cy+Math.sin(a)*r,cz+Math.cos(a)*r])}return P};
 const arm=[...crv([[0,.030,.012],[0,.034,.09],[0,.036,.2],[0,.040,.30],[0,.043,.365]],n(30)),...spiral(.075,.365,.032,.009,-PI/2,1.35,n(26)).slice(1)];
 const twist=t=>ss(.10,.46,t)*2.5;parts.push(['iron',tube(arm,{...sq,r:t=>mix(.0088,.0046,ss(.55,1,t)),twist,up:[1,0,0]})]);
 const br=[...spiral(-.028,.058,.008,.022,PI*1.1,-.95,n(18)).reverse()];// lower scroll against the plate, S-curve up to the arm
 parts.push(['iron',tube(crv([[0,-.040,.014],[0,-.052,.045],[0,-.048,.10],[0,-.018,.165],[0,.012,.205],[0,.026,.245]],n(26)),{...sq,r:t=>.0072-.0012*t,up:[1,0,0]})]);
 parts.push(['iron',tube(crv([[0,-.049,.085],[0,-.022,.092],[0,-.004,.075],[0,-.014,.055],[0,-.028,.066],[0,-.022,.076]],n(20)),{...sq,r:t=>.0054*(1-.35*t),up:[1,0,0]})]);
 parts.push(['iron',tube(crv([[0,-.006,.180],[0,.004,.150],[0,.020,.142],[0,.024,.160],[0,.013,.166]],n(16)),{...sq,r:t=>.005*(1-.35*t),up:[1,0,0]})]);
 for(const [y,z,ty] of[[.0355,.175,0],[.031,.236,.1]])parts.push(['iron',tube([[0,y,z-.007],[0,y,z],[0,y+ty*.01,z+.007]],{...sq,r:.0135,up:[1,0,0]})]);// collars
 parts.push(['iron',tube(crv([[0,.052,HZ-.003],[.0125,.044,HZ-.001],[.0125,.028,HZ],[.007,.0125,HZ],[0,.0085,HZ],[-.007,.0125,HZ],[-.0125,.028,HZ],[-.0125,.044,HZ-.001],[0,.052,HZ-.003]],n(26)),{r:.0034,seg:FULL?14:8,T:.35,ends:false})]);
 return save('lantern_bracket_wall',[{name:'lantern_bracket_wall',parts}],{pivot:'centre of the back plate; the plate lies on the wall plane z=0, the arm reaches out along +Z',hang:[0,HY,HZ],lanternPivotAt:[0,HY,HZ]})}

/* the tall crook: stands on the ground beside a chain post, or is bolted to it (the post is on the -Z side) */
function crook(){const parts=[],clamps=[],n=k=>k*(FULL?3:1),sq={seg:FULL?24:12,sq:.85,T:.35,up:[1,0,0]},HY=2.4,HZ=.60,PZ=-.33,PLZ=PZ+.169;
 const spiral=(cy,cz,r0,r1,a0,turns,m)=>{const P=[];for(let i=0;i<=m;i++){const t=i/m,a=a0+turns*2*PI*t,r=mix(r0,r1,t);P.push([0,cy+Math.sin(a)*r,cz+Math.cos(a)*r])}return P};
 const bar=(P,o)=>parts.push(['iron',tube(P,{...sq,...o})]);
 // pole: spike in the ground, square bar with a twisted length
 bar([...Array(n(44)+1)].map((_,i)=>{const y=mix(-.25,1.92,i/n(44));return[.0025*noise(y*3,1,5),y,.0025*noise(y*3,7,2)]}),{r:t=>.0205*mix(.3,1,ss(0,.09,t))*(1-.06*t),bump:.0014,twist:t=>ss(.60,.86,t)*3});
 // crook: springs from the pole, over and down to the hook, ending in a curl
 const arch=crv([[0,1.90,0],[0,2.08,.004],[0,2.25,.045],[0,2.39,.145],[0,2.468,.29],[0,2.480,.43],[0,2.447,.555],[0,2.436,.625]],n(34));
 bar([...arch,...spiral(2.489,.632,.053,.013,-PI/2,1.3,n(24)).slice(1)],{r:t=>mix(.0192,.0062,ss(.35,1,t)),bump:.0011});
 // scrollwork under the arch: a long S and two small leaves of it
 bar([...spiral(1.80,.078,.013,.047,-2.2*PI,1.1,n(20)),...crv([[0,1.80,.125],[0,1.94,.127],[0,2.09,.146],[0,2.235,.192],[0,2.355,.255],[0,2.425,.312],[0,2.452,.365]],n(20)).slice(1),...spiral(2.405,.365,.047,.012,PI/2,-1.3,n(20)).slice(1)],{r:t=>.0098*(1-.45*Math.abs(t*2-1)**3),bump:.0008});
 bar([...crv([[0,2.02,.018],[0,2.07,.035],[0,2.11,.085]],n(8)),...spiral(2.135,.085,.027,.008,-PI/2,1.2,n(16)).slice(1)],{r:t=>.0078*(1-.4*t),bump:.0006});
 // forged collars and knops
 const band=(P,r)=>bar(P,{r:t=>r*(1-.10*Math.abs(t*2-1)**2),bump:.0009});for(const y of[1.06,1.70,1.885])band([[0,y-.016,0],[0,y,0],[0,y+.016,0]],.0265);
 const kn=(y,r)=>parts.push(['iron',xf(lathe([[.012,-r],[r*.72,-r*.72],[r,0],[r*.72,r*.72],[.012,r]].flatMap((p,i,a)=>i<a.length-1&&FULL?[p,lerp([...p,0],[...a[i+1],0],.5).slice(0,2)]:[p]),FULL?28:14,{T:.35}),{t:[0,y,0]})]);kn(1.095,.032);kn(1.665,.032);
 band([[0,2.462,.333],[0,2.4645,.362]],.0275);band([[0,2.449,.545],[0,2.444,.570]],.0165);
 // foot: hammered plate with four nails, socket around the pole
 const foot=(x,y,z)=>{const q=Math.hypot(x,z);let d=smax(bx(x,y-.007,z,.095,.0075,.095,.003),-(Math.hypot(Math.abs(x)-.112,Math.abs(z)-.112)-.045),.004);d=smin(d,smax(bx(x,y-.035,z,.030-.12*(y-.03)*.5,.032,.030-.12*(y-.03)*.5,.004),-1,.001),.010);d=smin(d,ell(Math.abs(x)-.074,y-.015,Math.abs(z)*1-.0,.0125,.008,.0125),.0015);d=smin(d,ell(x,y-.015,Math.abs(z)-.074,.0125,.008,.0125),.0015);return d+fbm(x*40,y*40,z*40)*.0016+(q>.12?0:0)};
 parts.push(['iron',sdf(foot,[-.1,-.004,-.1],[.1,.075,.1],{h:.0034,err:.0006,tex:.35,ao:.03})]);
 // hook ring; the lantern's first link sits in its bottom
 const yb=HY-.0047;bar(crv([[0,yb+.058,HZ-.003],[.019,yb+.048,HZ-.001],[.0195,yb+.026,HZ],[.011,yb+.006,HZ],[0,yb,HZ],[-.011,yb+.006,HZ],[-.0195,yb+.026,HZ],[-.019,yb+.048,HZ-.001],[0,yb+.058,HZ-.003]],n(28)),{r:.0046,seg:FULL?16:8,sq:0,ends:false});
 // two stand-offs to the post: strap round the pole, bar, bolted plate on the stone
 for(const y0 of[.50,.80]){const f=(x,y,z)=>{const Y=y-y0;let d=smax(bx(x,Y,z,.030,.019,.030,.004),-bx(x,Y,z,.0185,1,.0185,.002),.001);d=smin(d,bx(x,Y,z+.09,.0105,.0095,.071,.002),.006);d=smin(d,smax(bx(x,Y,z-PLZ-.004,.052,.040,.0055,.002),-(Math.hypot(Math.abs(x)-.064,Math.abs(Y)-.052)-.022),.002),.005);d=smin(d,ell(Math.abs(x)-.034,Y,z-PLZ-.011,.0095,.0095,.0065),.0012);d=smin(d,ell(Math.abs(x)-.031,Y,z,.0060,.0085,.0085),.0012);return d+fbm(x*50,y*50,z*50)*.0010};
  clamps.push(['iron',sdf(f,[-.056,y0-.044,PLZ-.004],[.056,y0+.044,.034],{h:.0027,err:.0005,tex:.35,ao:.02,seed:y0*10})])}
 return save('lantern_bracket',[{name:'lantern_bracket',parts},{name:'lantern_bracket_clamps',parts:clamps}],{pivot:'centre of the pole at ground level; the foot plate lies on y=0, a spike goes 0.25 m below; the crook reaches out along +Z',hang:[0,HY,HZ],lanternPivotAt:[0,HY,HZ],postPivotAt:[0,0,PZ],postYawDegrees:180,note:'post.glb with its pivot at postPivotAt and turned 180 degrees (plain back toward the pole) touches the two clamp plates; with the cross side toward the pole use z = -0.31; hide the node lantern_bracket_clamps when the crook stands free'})}

// ---------- hand-held torch: shaft along Y, pivot where the hand holds it
function torch(){const n=k=>k*(FULL?3:1),Y0=-.19,YT=.515,HB=.335,wood=[],iron=[],rag=[];
 const ax=y=>[.006*Math.sin(y*7+.4)-.0023,.004*Math.sin(y*9+2)-.0036],sh=(x,y,z)=>{const [a,b]=ax(y),X=x-a,Z=z-b,q=Math.hypot(X,Z),A=Math.atan2(Z,X),t=(y-Y0)/(HB-Y0);let r=mix(.0145,.0172,t)+.0012*noise(Math.cos(A)*1.6,Math.sin(A)*1.6,y*22)+.0006*Math.sin(A*5+noise(y*16,1,2)*3);r+=.0035*Math.exp(-(((y-.205)/.012)**2))*ss(.2,1,Math.cos(A-1));return smax(q-r,Math.max(y-HB-.06,Y0+.004*noise(X*160,Z*160,3)-y),.004)*.8};
 wood.push(['wood',sdf(sh,[-.03,Y0-.006,-.03],[.03,HB+.02,.03],{h:.0022,err:.00035,tex:.22,ao:.012,seed:3,tone:.62})]);
 // grip: leather cord wound round the shaft
 const G=(x,y,z)=>{const [a,b]=ax(y),X=x-a,Z=z-b,A=Math.atan2(Z,X)/(2*PI),ph=y/.0088-A,fr=Math.abs(ph-Math.floor(ph)-.5)*2;return smax(Math.hypot(X,Z)-(.0186+.0016*Math.sqrt(1-fr*fr*.98)+.0006*noise(x*60,y*60,z*60)),Math.abs(y+.002)-.062-.003*noise(x*50,z*50,4),.002)*.7};
 wood.push(['leather',sdf(G,[-.026,-.07,-.026],[.026,.066,.026],{h:.0017,err:.0003,tex:.16,ao:.005})]);
 const [cx,cz]=ax(HB),C=[cx,cz];
 // rag head: strips wound over each other, both ways
 const prof=y=>{const t=cl((y-HB)/(YT-HB));return .0215+.0205*Math.pow(Math.sin(PI*Math.pow(t,.80)*.93+.06),.75)};
 const saw=(p)=>{const f=p-Math.floor(p);return f*ss(1,.90,f)};
 const head=(x,y,z)=>{const X=x-cx,Z=z-cz,q=Math.hypot(X,Z),A=Math.atan2(Z,X)/(2*PI),w=.22*noise(X*22,y*14,Z*22);const s1=saw(y/.027+A+w),s2=(p=>{const f=p-Math.floor(p);return ss(0,.07,f)*ss(.42,.35,f)})(y/.075-A*2+w+.3);let r=prof(y)+  .0052*Math.max(s1,s2*1.2)+.0005*noise(X*60,y*60,Z*60)+.0004*Math.sin((y/.027+A)*2*PI*4+noise(X*40,y*40,Z*40)*4);return smax(q-r,Math.max(y-YT+.004+.16*q*q/.04+.004*noise(X*70,2,Z*70),HB-.012-y),.012)*.62};
 rag.push(['cloth_pitch',sdf(head,[cx-.054,HB-.02,cz-.054],[cx+.054,YT+.004,cz+.054],{h:.0019,err:.00034,tex:.13,ao:.012,seed:6})]);
 const R=rng(12);for(const [a,y,L,w] of[[.7,HB+.035,.075,.017],[2.9,HB+.05,.055,.014],[4.6,HB+.02,.060,.015]]){const dx=Math.cos(a),dz=Math.sin(a),sd=R()*9;rag.push(['cloth_pitch',sheet((u,v)=>{const s=(u-.5)*w*(1-.35*v*Math.abs(noise(v*6,sd,1))),r=prof(y-v*.004)+.0035+.016*Math.sin(Math.min(1,v*1.4)*PI/2)+.004*noise(v*4,sd,2)*v,yy=y-L*v*(1-.12*Math.abs(noise(u*7,sd,3))*ss(.8,1,v))+.003*Math.sin(u*PI);return[cx+dx*r-dz*s,yy,cz+dz*r+dx*s]},FULL?10:3,n(7),{uv:(u,v)=>[sd+u*w/.13,v*L/.13],wind:(u,v)=>[v,sd/9]})])}
 // iron collar with a rolled edge, a pin through it and four prongs up the rag
 const col=(x,y,z)=>{const X=x-cx,Z=z-cz,q=Math.hypot(X,Z),Y=y-HB+.004;let d=smax(Math.abs(q-.0222-.10*Math.max(0,Y))-.0024,Math.abs(Y)-.021,.0015);d=smin(d,Math.hypot(q-.0228,Y+.019)-.0034,.0015);d=smin(d,Math.hypot(q-.0258,Y-.019)-.0036,.0015);d=smin(d,cap([X,Y,Z],[-.0285,-.002,0],[.0285,-.002,0],.0042),.0012);return d+fbm(x*60,y*60,z*60)*.0009};
 iron.push(['iron',sdf(col,[cx-.034,HB-.030,cz-.034],[cx+.034,HB+.022,cz+.034],{h:.0019,err:.00035,tex:.35,ao:.008})]);
 for(let i=0;i<4;i++){const a=i*PI/2+.5,D0=[Math.cos(a),0,Math.sin(a)],P=[...Array(n(12)+1)].map((_,k)=>{const t=k/n(12),y=mix(HB+.008,HB+.135-.018*(i%2),t),r=Math.max(.0262,prof(y)+.0056)+.004*ss(.86,1,t);return[cx+D0[0]*r,y,cz+D0[2]*r]});iron.push(['iron',tube(P,{r:t=>.0046*(1-.45*ss(.6,1,t)),seg:FULL?14:7,sq:.7,T:.35,up:D0,flat:[.55,1.1],bump:.0005})])}
 let top=-9;for(let y=YT+.01;y>HB;y-=.0002)if(head(cx,y,cz)<0){top=y;break}
 return save('torch',[{name:'torch_shaft',parts:[...wood,...iron]},{name:'torch_rag',parts:rag}],{pivot:'middle of the grip, shaft along +Y',length:+(top-Y0).toFixed(3),grip:{from:-.063,to:.061,radius:.02},flames:[{pos:r4([cx,top-.001,cz]),radius:.042,flameHeight:.28}],burn:{fromY:+(HB+.03).toFixed(3),toY:+top.toFixed(3),note:'the fire wraps the rag between these heights and rises from flames[0].pos'},light:{pos:r4([cx,top+.09,cz])},wind:'TEXCOORD_1: x = bend of the three loose rag ends 0..1, y = phase'})}

// ---------- candles on stone
function candles(name,seed,W,L,o={}){const R=rng(seed),T=.045,cs=L.map(([x,z,r,h])=>candle(R,[x,T,z],r,h));
 // broken slab: a box with a few slanted corners
 const P=planes(-W[0]/2,W[0]/2,0,T,-W[1]/2,W[1]/2);for(let i=0;i<5;i++){const a=(i+.2+R()*.6)/5*2*PI,n=[Math.cos(a),.1*R(),Math.sin(a)],l=len(n),s=Math.hypot(W[0]/2*Math.cos(a),W[1]/2*Math.sin(a))*(1.03+R()*.12);P.push([mul(n,1/l),s])}
 const base=stone({planes:P,lo:[-W[0]/2,0,-W[1]/2],hi:[W[0]/2,T,W[1]/2],h:.0062*(FULL?.55:1),err:FULL?.0002:.0011,seed:seed+4,r:.007,chip:.012,rough:.004,hide:[2],tex:1,tone:.82});
 const inside=(x,z)=>P.reduce((m,p)=>Math.max(m,p[0][0]*x+p[0][2]*z-p[1]),-9);// distance to the slab's edge seen from above
 const runs=[];for(let i=0;i<(o.runs||6);i++){const c=L[Math.floor(R()*L.length)],a=Math.atan2(c[1],c[0]*.6)+(R()-.5)*.9;let q=0;while(inside(Math.cos(a)*q,Math.sin(a)*q)<-.001&&q<1)q+=.002;runs.push({a:[c[0],T+.004,c[1]],e:[Math.cos(a)*q,T+.0005,Math.sin(a)*q],l:.012+R()*.03,w:.0045+R()*.003})}
 const f=(x,y,z)=>{let d=1e9;for(const c of cs){const q=c.f(x,y,z);d=d>.5?q:Math.min(d,smin(d,q,.004))}if(y<T+.03){let p=1e9;L.forEach(([cx,cz,r,h],i)=>{const k=(o.pool||1)*(1.55+.5*noise(i*3.1,seed,1));p=smin(p,ell(x-cx,y-T,z-cz,r*k+.012,.0085+h*.02,r*k+.010),.018)});const e=inside(x,z);
   p+=noise(x*42,2,z*42)*.0022;d=smin(d,Math.max(p,e-.002),.006);for(const r of runs){d=smin(d,cap([x,y,z],r.a,r.e,r.w*1.3,r.w),.006);d=smin(d,cap([x,y,z],r.e,[r.e[0]*1.004,T-r.l,r.e[2]*1.004],r.w,r.w*.72),.004);d=smin(d,ell(x-r.e[0]*1.006,y-(T-r.l),z-r.e[2]*1.006,r.w,r.w*1.35,r.w),.003)}}return d+noise(x*130,y*60,z*130)*.00035};
 const hm=Math.max(...L.map(l=>l[3])),wax=sdf(f,[-W[0]/2-.015,T-.05,-W[1]/2-.015],[W[0]/2+.015,T+hm+.012,W[1]/2+.015],{h:.0026,err:.00042,tex:.35,ao:.022,seed,keep:p=>p[1]>T-.002||inside(p[0],p[2])>-.0045});
 return save(name,[{name:name+'_stone',parts:[['stone',base]]},{name:name+'_wax',parts:[['wax',wax]]},{name:name+'_wicks',parts:cs.map(c=>['wick',c.wick])}],{pivot:'bottom centre of the stone',flames:cs.map(c=>c.flame)})}
const CL={a:[[.62,.25],[[-.245,.01,.021,.062],[-.195,-.055,.026,.135],[-.18,.052,.017,.034],[-.125,.0,.022,.092],[-.105,-.07,.018,.165],[-.06,.055,.024,.048],[-.045,-.032,.028,.118],[.015,.02,.019,.074],[.02,-.068,.023,.190],[.07,.062,.018,.026],[.085,-.018,.026,.104],[.135,.035,.021,.055],[.15,-.058,.020,.142],[.205,.0,.025,.080],[.245,.05,.017,.030]],{runs:9}],
 b:[[.36,.32],[[0,-.03,.033,.205],[-.075,-.05,.024,.140],[.072,-.062,.026,.160],[-.09,.03,.021,.075],[.045,.032,.028,.098],[-.028,.055,.022,.052],[.105,.022,.018,.060],[-.045,.105,.017,.024],[.06,.098,.020,.036]],{runs:7,pool:1.1}],
 c:[[.25,.20],[[-.04,-.022,.027,.118],[.038,-.03,.022,.070],[.012,.038,.025,.044],[-.068,.04,.018,.026],[.078,.026,.017,.088]],{runs:5}]};

// ---------- prayer ribbons
function ribbon(name,seed,o){const R=rng(seed),parts=[],Tx=.2;
 o.tails.forEach((t,ti)=>{const {len:LN,w:W}=t,rows=FULL?160:t.rows||34,cols=FULL?26:8,sd=R()*90,ph=ti*.5+.1,split=t.split??2;
  const cen=v=>[t.x*v+.014*Math.sin(v*5+sd)*v,-v*LN,(t.z||0)*v+.02*Math.sin(v*7.3+sd*2)*v];
  const wd=v=>W*mix(.30,1,ss(0,.16,v))*(1-.12*v+.10*noise(v*5+sd,1,2));
  const tear=(v,s)=>{const q=noise(v*LN*30+sd,s*7,3),b=noise(v*LN*9,s*5,sd);return W*(.05*Math.abs(q)+.26*ss(.42,.72,b)+.02*noise(v*LN*120,s,sd))};
  const end=u=>1-(.05+.05*Math.abs(noise(u*4,sd,1)))*(.5+Math.abs(noise(u*11,sd,5)));// torn lower edge
  // split tail: two halves with a widening gap; v stays evenly spaced over the whole length
  const half=u0=>{const P=(u,v)=>{const V=v,c=cen(V),w=wd(V);let a=u0?mix(.5,1,u):split<1?mix(0,.5,u):u,gap=split<1?ss(split,1,V)*.10*(u0?1:-1):0;const x0=-w/2+tear(V,1),x1=w/2-tear(V,2);let x=mix(x0,x1,a);if(split<1){const mid=(x0+x1)/2+w*.08*noise(V*13,sd,8)*ss(split-.02,split+.1,V);const edge=mid+gap*w*.9;x=u0?mix(edge,x1+gap*w*.5,u):mix(x0+gap*w*.5,edge,u)}
     const q=(x/W+.5),fold=(1-V*.45)*W*.20*Math.sin(q*7.2+V*3.1+sd)*ss(0,.1,V)+W*.35*(q-.5)*(q-.5)*Math.cos(V*4+sd)+W*.10*noise(q*4,V*LN*14,sd)*ss(0,.1,V)+W*.12*(1-ss(0,.12,V))*Math.sin(q*16);return[c[0]+x,c[1]-ss(.86,1,V)*LN*(.035*noise(q*3.1,sd,9)+.02*noise(q*9,sd,4)),c[2]+fold]};
    const g=sheet(P,split<1?Math.ceil(cols/2):cols,rows,{uv:(u,v,p)=>[(p[0]-cen(v)[0])/Tx+sd,v*LN/Tx],wind:(u,v)=>[v,ph],col:(u,v)=>{const k=mix(.98,.62,ss(.55,1,v))*(1-.22*Math.abs(noise(v*6,sd,2)))*mix(.55,1,ss(0,.05,v));return[k,k*mix(1,1.25,ss(.2,.8,v)*.4),k*mix(1,1.2,ss(.2,.8,v)*.4)]}});return{g,P}};
  const H=split<1?[half(0),half(1)]:[half(0)];for(const {g} of H)parts.push(['cloth_red',g]);
  // loose threads: along the torn bottom, a few from the sides
  const th=(p,dir,L,V)=>{const m=FULL?10:4,q=[R()*9,R()*9],a=(FULL?.0005:.00085),e=(u,v)=>{const f=v*L;return[p[0]+dir[0]*f+.006*Math.sin(v*4+q[0])*v+(u-.5)*2*a*(1-.5*v),p[1]+dir[1]*f,p[2]+dir[2]*f+.006*Math.sin(v*5+q[1])*v]};parts.push(['cloth_red',tint(sheet(e,1,m,{uv:(u,v)=>[u*.004+q[0],v*L/Tx],wind:(u,v)=>[Math.min(1.12,V+v*L/LN),ph]}),()=>.72)])};
  for(const {P} of H){const n=Math.round((FULL?60:26)/H.length);for(let i=0;i<n;i++){const u=(i+.5*R())/n,p=P(u,1);th(p,[(R()-.5)*.35,-1,(R()-.5)*.3],.015+R()*R()*.075,1)}}
  for(let i=0;i<(FULL?14:4);i++){const v=.2+R()*.75,s=R()<.5?0:1,h=H[H.length>1?s:0],p=h.P(s,v);th(p,[(s?1:-1)*(.12+R()*.25),-1,(R()-.5)*.3],.010+R()*.028,v)}});
 // the knot: a loop around the chain (which runs along X) and a crossed wrap pulled tight in front of it
 const k=(x,y,z)=>{const w=x+.004*noise(y*60,z*60,seed);let d=Math.hypot(Math.hypot(y-.004,z)-.0145,w*.40)-.0058;d=smin(d,ell(x,y+.017,z-.004,.0165,.0135,.0125),.004);const a=x*.8+(y+.016)*.6;d=smin(d,Math.hypot(Math.hypot((x*.6-(y+.016)*.8),z-.004)-.0135,a*.45)-.0036,.0025);return d+.0011*Math.sin(x*520+y*260)*ss(-.002,.004,.006-Math.abs(d))+.0014*fbm(x*90,y*90,z*90)};
 parts.push(['cloth_red',sdf(k,[-.027,-.04,-.027],[.027,.03,.027],{h:.0013,err:.0003,tex:.2,ao:.01,tone:.95})]);
 return save(name,[{name,parts}],{pivot:'centre of the knot loop; the chain runs through it along X',length:Math.max(...o.tails.map(t=>t.len)),wind:'TEXCOORD_1: x = 0 at the knot to 1 at the tip (threads slightly above 1), y = phase of the strip'})}

// ---------- swords
function bladeG(o){const R=rng(o.seed),{y0,y1,w0,w1,th,ful=.3,tip=.09,seed}=o,rows=FULL?520:o.rows||88,cs=[-1,-.93,-.78,-ful-.1,-ful+.03,0,ful-.03,ful+.1,.78,.93,1],cols=cs.length-1,C=FULL?cols*4:cols,T=.33,ux=R();
 const xs=u=>{const f=u*cols,i=Math.min(cols-1,Math.floor(f));return mix(cs[i],cs[i+1],f-i)};const jag=u=>o.broken?.030*Math.abs(u-.35)*2+.013*noise(u*9,seed,1)+.01*noise(u*23,seed,4):0;
 const P=s=>(u,v)=>{const x=xs(u),Y1=y1-jag(u),y=mix(y0,Y1,v),t=cl((y-o.tipY)/(o.guardY-o.tipY)),pt=cl((y-o.tipY)/tip);let w=mix(w1,w0,t)/2*Math.pow(pt,.62);const sd=Math.sign(x)||1,e=Math.abs(x);
   const bite=(  .0034*ss(.5,.85,noise(y*31,sd*9,seed))+.0011*Math.abs(noise(y*75,sd*3,seed))+.0011*Math.abs(noise(y*190,sd,seed)))*cl(pt*3);w=Math.max(.0004,w-bite*ss(.6,1,e));
   const run=ss(o.tipY+(o.guardY-o.tipY)*.30,o.tipY+(o.guardY-o.tipY)*.42,y),fg=th*.42*ss(ful+.06,ful-.08,e)*run;let z=(th/2*(1-Math.pow(e,1.7)*.93)*mix(.62,1,t)*mix(.35,1,pt)-fg)*1;z+=(fbm(x*2.2*9,y*60,seed+s)*.00035+(noise(x*20,y*170,seed+s*3)>.45?-.0004:0))*(1-e*e);
   const bend=o.bend?o.bend*Math.pow(1-t,2):0;return[x*w,y,s*Math.max(z,.00012)+bend]};
 const L=[1,-1].map(s=>sheet(P(s),C,rows,{flip:s<0,uv:(u,v,p)=>[p[0]/T+ux+(s<0?.5:0),p[1]/T],col:(u,v)=>{const y=mix(y0,y1,v),k=mix(.55,1,ss(-.03,.09,y))*(1-.25*ss(.7,.2,Math.abs(Math.abs(xs(u))-ful))*(y>.05?1:0));return[k,k,k]}}));
 if(o.broken){const A=P(1),B=P(-1);L.push(sheet((u,v)=>lerp(A(u,1),B(u,1),v),C,1,{uv:(u,v)=>[u*.1,v*.02]}))}
 return L.map(g=>['blade',g])}
function hilt(o){// y=0 at the guard's lower face, grip upward
 const parts=[],{grip:G,gr}=o;const guard=(x,y,z)=>{const e=Math.abs(x)/o.gw,yc=.008+o.drop*e*e;let d=bx(x,y-yc,z,o.gw,mix(.0062,o.flare,ss(.55,1,e)),mix(.0078,.0062,e),.0025);d=smin(d,bx(x,y-.006,z,.020,.0095,.0105,.003),.005);if(o.cross){const c=Math.max(Math.abs(z)-.0125,Math.min(bx(x,y-.007,0,.0022,.0075,9),bx(x,y-.0085,0,.006,.0022,9)));d=smin(d,c,.001)}return d+fbm(x*60,y*60,z*60)*.0011+.0012*ss(.4,.7,noise(x*45,y*45,z*45))};
 parts.push(['iron',sdf(guard,[-o.gw-.004,-.03-Math.max(0,-o.drop),-.018],[o.gw+.004,.035+Math.max(0,o.drop),.018],{h:.0022,err:.00042,tex:.35,ao:.012,seed:o.seed})]);
 const gy=.014,pr=o.wraps||16,grip=(x,y,z)=>{const t=(y-gy)/G,a=Math.atan2(z,x),el=Math.hypot(x,z*1.32),worn=ss(.34,.52,noise(a*.9+o.seed,t*4,3)+o.worn);const rr=mix(gr*(1+.14*Math.sin(t*PI)-.06*t)+.0009*Math.abs(Math.sin((t*pr+a/(2*PI))*PI))-.0005,gr*.70,worn);return Math.max(el-rr,Math.abs(y-gy-G/2)-G/2)*.8};
 parts.push(['leather',sdf(grip,[-gr*1.4,gy-.002,-gr*1.4],[gr*1.4,gy+G+.002,gr*1.4],{h:.0015,err:.00028,tex:.16,ao:.006,seed:o.seed})]);
 if(o.worn>0)parts.push(['iron',tube([[0,gy,0],[0,gy+G,0]],{r:gr*.62,seg:8,T:.35,flat:[1.05,.62],up:[1,0,0]})]);
 for(const y of[gy+.003,gy+G-.003])parts.push(['iron',tube([[0,y-.0035,0],[0,y,0],[0,y+.0035,0]],{r:t=>gr*1.13,seg:FULL?24:12,T:.35,flat:[1,.78],up:[1,0,0]})]);
 const py=gy+G+o.pr*.86,pom={wheel:(x,y,z)=>{const q=Math.hypot(x,y-py);let d=smax(q-o.pr,Math.abs(z)-.0115+.004*ss(.4,1,q/o.pr),.003);d=smin(d,smax(q-o.pr*.62,Math.abs(z)-.0135,.002),.002);const X=Math.abs(x),Y=Math.abs(y-py),c=Math.max(Math.min(Math.max(X-.0016-.10*Y,Y-o.pr*.5),Math.max(Y-.0016-.10*X,X-o.pr*.5)),.0112-Math.abs(z));return smax(d,-c,.0006)},
  tea:(x,y,z)=>{const Y=y-py;return smax(ell(x,Y,z,o.pr*1.15,o.pr,.0165),-(Y+o.pr*.8),.003)+(.0016*Math.max(0,Math.cos(Math.atan2(Y+o.pr,x)*9)))},
  lobes:(x,y,z)=>{const Y=y-py;let d=bx(x,Y+.012,z,.024,.0065,.0105,.003);for(const [a,b,r] of[[0,.006,.0165],[-.0175,.001,.0125],[.0175,.001,.0125]])d=smin(d,ell(x-a,Y-b,z,r,r*1.05,.0115),.002);return d}}[o.pom];
 parts.push(['iron',sdf((x,y,z)=>smin(pom(x,y,z),bx(x,y-py-o.pr*.98,z,.0045,.004,.0045,.0015),.002)+fbm(x*60,y*60,z*60)*.001,[-.042,py-.034,-.02],[.042,py+.042,.02],{h:.0018,err:.00036,tex:.35,ao:.01,seed:o.seed+1})]);return parts}
const place=(parts,t)=>parts.map(([m,g])=>[m,xf(g,t)]);
const swords={
 a:()=>save('sword_a',[{name:'sword_a',parts:[...bladeG({seed:11,y0:-.3,y1:.545,tipY:-.3,guardY:.54,w0:.050,w1:.034,th:.0058}),...place(hilt({seed:11,grip:.098,gr:.0142,gw:.094,drop:0,flare:.0105,pom:'wheel',pr:.0245,cross:1,worn:-.25}),{t:[0,.54,0]})]}],{pivot:'ground level; the blade goes 0.3 m below it',front:'flat of the blade faces +Z'}),
 b:()=>save('sword_b',[{name:'sword_b',parts:[...bladeG({seed:23,y0:-.3,y1:.705,tipY:-.3,guardY:.70,w0:.046,w1:.024,th:.0066,ful:.2,tip:.14,bend:.006}),...place(hilt({seed:23,grip:.185,gr:.0138,gw:.112,drop:-.030,flare:.0085,pom:'tea',pr:.0225,wraps:30,worn:.02}),{t:[0,.70,0]})]}],{pivot:'ground level; the blade goes 0.3 m below it',front:'flat of the blade faces +Z'}),
 c:()=>{// snapped: the stump stands, the hilt with a hand of blade lies at its foot
  const up=bladeG({seed:37,y0:-.3,y1:.36,tipY:-.3,guardY:.56,w0:.058,w1:.040,th:.0062,ful:.36,broken:1}),h=[...hilt({seed:37,grip:.094,gr:.0148,gw:.074,drop:.004,flare:.0125,pom:'lobes',pr:.026,worn:.12}),...place(bladeG({seed:38,y0:.004,y1:.175,tipY:-.84,guardY:.0,w0:.058,w1:.058,th:.0062,ful:.36,broken:1,rows:26}),{r:[PI,0,0]})];
  const T={r:[0,.62,0],t:[.135,.0145,.115]};return save('sword_c',[{name:'sword_c_blade',parts:up},{name:'sword_c_hilt',parts:place(place(h,{r:[PI/2,0,0]}),T)}],{pivot:'ground level; the stump goes 0.3 m below it',front:'flat of the blade faces +Z',note:'the hilt is its own node and can be moved or hidden'})}};

// ---------- offerings at the statue's feet
function offerings(){const parts=[],R=rng(61);
 // folded rotten cloth, helm resting on it
 const cx=.10,cz=-.05,cl3=(x,y,z)=>{let X=x-cx,Z=z-cz;const c=Math.cos(.28),s=Math.sin(.28);[X,Z]=[X*c-Z*s,X*s+Z*c];const wob=.006*fbm(X*9,1,Z*9)+.0035*noise(X*26,3,Z*26);let d=1e9;for(let i=0;i<4;i++){const ox=[0,.010,-.007,.004][i],w=.185-.010*i+.006*noise(Z*18,i,1),q=.145-.007*i+.007*noise(X*18,i,5),yy=.0075+.0125*i+wob*(.6+.25*i)-.012*ss(.10,.19,Math.abs(X))*(i>1?.6:0);d=Math.min(d,bx(X-ox,y-yy,Z,w,.0052,q,.0048))}// folded edge joins the layers on one side
   d=smin(d,smax(Math.hypot((X+.180)*1.0,(y-.026-wob)*.85)-.021,Math.abs(Z)-.132,.005),.004);const hole=Math.hypot(X-.12,Z-.09)-.017-.008*noise(X*60,Z*60,2);return Math.max(d,-Math.max(hole,.030-y))};
 parts.push(['cloth_rot',sdf(cl3,[-.13,-.012,-.26],[.33,.075,.16],{h:.0042,err:.0010,tex:.3,ao:.025})]);
 // helm, tipped on its side and turned to the visitor
 const helm=(x,y,z)=>{const dn=.020*Math.exp(-((x-.062)**2+(y-.055)**2+(z-.055)**2)/.0011)+.010*Math.exp(-((x+.05)**2+(y+.06)**2+(z-.07)**2)/.0008);const Y=Math.max(y,0),nose=.016*Math.exp(-x*x/.0011)*ss(-.12,.02,y)*(z>0?1:0);let o=(ell(x,Y,z-nose*.6,.092,.128,.112))+dn+.0022*noise(x*24,y*24,z*24);if(y<0)o+=.006*Math.sin(cl(-y/.13)*PI)-.010*ss(-.09,-.135,y);
  o=smin(o,Math.max(o-.0045,Math.abs(x)-.0045,-y+.0),.002);o=smin(o,Math.max(o-.0028,Math.abs(y+.006)-.0085),.0012);let d=Math.max(o,-(o+.0062),-(y+.128+.004*noise(x*30,1,z*30)));
  if(z>0){const eye=bx(Math.abs(x)-.041,y+.004-.05*(Math.abs(x)-.041)*.4,0,.029,.0095-.05*Math.max(0,.041-Math.abs(x)),9,.003),slit=bx(x,y+.090,0,.0095+.012*ss(-.07,-.13,y),.077,9,.003);const br=Math.min(smax(eye-.0055,Math.abs(o-.0015)-.0018,.001),smax(slit-.0055,Math.abs(o-.0015)-.0018,.001));d=Math.max(smin(d,br,.0015),-(y+.128));d=Math.max(d,-Math.min(eye,slit));for(let i=0;i<4;i++)for(const s of[1,-1]){d=Math.max(d,-(Math.hypot(x-s*(.036+.014*(i%2)),y+.050+.017*i)-.0034))}}
  for(let i=0;i<10;i++){const a=i/10*2*PI+.3;d=smin(d,Math.hypot(x-.0945*Math.sin(a),y+.006,z-nose*.6-.1145*Math.cos(a))-.0042,.001)}return d+.0009*fbm(x*60,y*60,z*60)};
 const seat=(g,r,x,y,z)=>{const q=xf(g,{r});let m=9;for(let i=1;i<q.p.length;i+=3)m=Math.min(m,q.p[i]);return xf(q,{t:[x,y-m,z]})};parts.push(['iron',seat(sdf(helm,[-.112,-.136,-.125],[.112,.140,.150],{h:.0026,err:.0007,tex:.45,ao:.035,seed:8,tone:.95}),[-.98,-.38,.20],.110,.040,-.060)]);
 // cracked bowl
 const bowl=(x,y,z)=>{const q=Math.hypot(x*1.03,z),o=ell(x*1.03,y-.066,z,.092,.066,.092);let d=smax(Math.max(o,-ell(x*1.03,y-.070,z,.0845,.058,.0845)),y-.062-.0025*noise(x*30,2,z*30),.003);d=smin(d,smax(Math.abs(q-.034)-.005,Math.abs(y-.004)-.006,.002),.004);d-=.0009*Math.sin(Math.asin(cl(y/.066,-1,1))*36)*(q>.03?1:0);const w=.0014+.0085*ss(.0,.075,z)*ss(.0,.065,y),ck=Math.abs(x-.012-.011*noise(z*45,y*45,1)-.004*noise(z*120,y*120,1))-w;if(z>-.022)d=Math.max(d,-ck);return d+.0007*fbm(x*50,y*50,z*50)};
 parts.push(['wood',seat(sdf(bowl,[-.096,-.004,-.096],[.096,.070,.096],{h:.0023,err:.00045,tex:.22,ao:.03,seed:4}),[.10,.55,-.07],-.155,0,.045)]);
 // coins: one struck piece with a worn cross, scattered
 const coin=s=>sdf((x,y,z)=>{const q=Math.hypot(x,z)+.0004*noise(x*300,s,z*300),X=Math.abs(x),Z=Math.abs(z);let d=smax(q-.0128,Math.abs(y)-.00085,.0005);const rel=Math.min(Math.abs(q-.0111)-.0008,Math.max(Math.min(X-.0009-.12*Z,Z-.0009-.12*X),q-.0084));return smin(d,smax(rel,Math.abs(y)-.00145,.0003),.0004)},[-.0135,-.002,-.0135],[.0135,.002,.0135],{h:.00062,err:.00024,tex:.12,ao:.003,seed:s});const cs=[coin(1),coin(2)];
 const put=(x,y,z,rx=0,rz=0)=>parts.push(['brass',tint(xf(cs[R()<.5?0:1],{r:[rx,R()*6,rz],t:[x,y,z]}),()=>1)]);
 for(let i=0;i<12;i++){const a=R()*6.3,q=Math.sqrt(R())*.047;put(-.155+Math.cos(a)*q,.0165+.0021*i*.55+.016*(q/.05)**2,.045+Math.sin(a)*q,(R()-.5)*.6,(R()-.5)*.6)}
 for(const [x,z] of[[-.055,.135],[-.03,.118],[-.085,.158],[.0,.165],[.045,.135],[-.215,.150],[-.262,.095],[-.018,.142],[.092,.168]])put(x,.0016,z,(R()-.5)*.08,(R()-.5)*.08);put(-.032,.0042,.124,.16,.05);put(.052,.0040,.131,-.12,.1);
 // iron beads on a cord, ending in a small cross
 const path3=crv([[-.01,.004,.085],[.045,.004,.098],[.10,.004,.125],[.165,.004,.150],[.225,.004,.150],[.262,.004,.112],[.245,.004,.190],[.18,.004,.215],[.10,.004,.205],[.045,.004,.192],[-.01,.004,.205],[-.055,.004,.212]],240);const bead=lathe([...Array(FULL?17:6)].map((_,i,a)=>{const t=-PI/2+PI*i/(a.length-1);return[Math.cos(t)*.0053+(i&&i<a.length-1?0:.0006),Math.sin(t)*.0050]}),FULL?20:8,{T:.35});let acc=0,k=0;for(let i=1;i<path3.length;i++){acc+=len(sub(path3[i],path3[i-1]));const big=k%11==10,step=big?.0165:.0125;if(acc>step){acc=0;k++;parts.push(['iron',xf(bead,{r:[PI/2*(R()<.5?1:.6),R()*6,R()*3],t:[path3[i][0],big?.0075:.0052,path3[i][2]],s:big?1.5:1})])}}
 parts.push(['iron',tube(path3.filter((_,i)=>i%(FULL?1:4)==0).map(p=>[p[0],.0048,p[2]]),{r:.0011,seg:5,T:.2})]);
 const cr=(x,y,z)=>{const X=Math.abs(x);let d=Math.min(bx(x,y,z,.0042,.0021,.024,.0012),bx(x,y,z+.0085,.0155,.0021,.0040,.0012));for(const [a,b] of[[0,.024],[0,-.024],[.0155,-.0085]])d=smin(d,ell(X-a,y,z-b,.0058,.0025,.0058),.0015);return smin(d,Math.hypot(Math.hypot(x,z+.032)-.0045,y)-.0012,.001)+.0006*fbm(x*90,y*90,z*90)};parts.push(['iron',xf(sdf(cr,[-.024,-.004,-.040],[.024,.004,.032],{h:.0011,err:.00022,tex:.3,ao:.005}),{r:[0,1.25,.03],t:[-.088,.0040,.222]})]);
 return save('offerings',[{name:'offerings',parts}],{pivot:'bottom centre, lies on flat ground',front:'+Z'})}

// ---------- plants. TEXCOORD_1: x = how far it bends (0 root, 1 tips), y = phase
function shrub(){const R=rng(91),G=[];const seg=[FULL?14:6,FULL?10:4,FULL?7:3,FULL?5:3],rn=[FULL?30:8,FULL?22:5,FULL?14:3,FULL?9:2];const H=1.0;
 const grow=(p,d,L,r,lv,ph)=>{const n=rn[lv],P=[p];let q=nz(d),c=p,m=rng(Math.floor(R()*1e9));const cv=[m()*2-1,m()*.9,m()*2-1];for(let i=1;i<=n;i++){q=nz(add(q,mul([cv[0]*.9+(m()-.5)*(5-lv),cv[1]*.75+(m()-.5)*2.4,cv[2]*.9+(m()-.5)*(5-lv)],.30/Math.sqrt(n)*(lv?1:.8)*Math.sqrt(6/n))));c=add(c,mul(q,L/n));if(c[1]<.015)c[1]=.015+.01*m();P.push(c)}
  const fx=a=>cl(Math.pow(len(a)/H,1.6)*(.55+.17*lv));G.push(tint(tube(P,{r:t=>r*(1-.62*t)*(1+(lv<2?.10*noise(t*14,ph,r*900):0)),seg:seg[lv],T:.28,uw:1,uo:R(),vo:R(),wind:t=>[fx(P[Math.round(t*n)]),ph],ends:lv<2?undefined:false}),()=>[.95,.78,.72,.62][lv]*(.85+.3*m())));
  if(lv<3){const kids=[6,5,4][lv]+Math.floor(R()*[2,3,2][lv]);for(let k=0;k<kids;k++){const t=.22+.78*(k+R()*.8)/kids,i=Math.min(n,Math.max(1,Math.round(t*n))),a=P[i],td=nz(sub(P[i],P[i-1])),s=nz(cross(td,[R()-.5,R()-.5,R()-.5])),an=.5+R()*.55;grow(a,add(mul(td,Math.cos(an)),mul(s,Math.sin(an))),L*(.36+R()*.26)*(1.1-t*.35),r*(1-.62*t)*.62,lv+1,ph+(lv==0?k*.13:.03*k))}}};
 for(let i=0;i<8;i++){const a=i/8*2*PI+R()*.6,o=.25+R()*.65;grow([Math.cos(a)*.022,-.05,Math.sin(a)*.022],[Math.cos(a)*o,1,Math.sin(a)*o],.60+R()*.30,.0105+R()*.0045,0,R())}
 return save('shrub',[{name:'shrub',parts:G.map(g=>['bark',g])}],{pivot:'root at ground level; stems start 5 cm below it',wind:'TEXCOORD_1: x = bend 0..1, y = phase per branch'})}
function grass(name,seed,o){const R=rng(seed),G=[],rows=FULL?18:6;for(let i=0;i<o.n*(FULL?2:1);i++){const a=R()*2*PI,q=Math.sqrt(R())*o.rad,p=[Math.cos(a)*q,-.02,Math.sin(a)*q],L=o.len[0]+(o.len[1]-o.len[0])*Math.pow(R(),.8),lean=(o.lean+(R()-.5)*.35)*(.4+q/o.rad),da=a+(R()-.5)*1.7,w=(o.w||.0026)*(.7+R()*.6),ph=R(),dr=o.droop*(.5+R()),kink=R()<.22?.35+R()*.4:9,ka=(R()-.5)*1.8,face=R()*PI*2;
   const dir=[Math.cos(da),0,Math.sin(da)],wind=o.sweep||[0,0];const spine=v=>{let ang=lean+dr*v*v+(v>kink?1.1:0),s=0;const st=8;let x=0,y=0;for(let k=0;k<st;k++){const t=v*(k+.5)/st,A=Math.min(2.5,lean+dr*t*t*1.2+(t>kink?1.0:0));x+=Math.sin(A)*L*v/st;y+=Math.cos(A)*L*v/st}return[p[0]+dir[0]*x+wind[0]*v*v*L,Math.max(p[1]+y,-.02+.004*i/o.n),p[2]+dir[2]*x+wind[1]*v*v*L]};
   const sd=nz([-dir[2]+Math.cos(face)*.5,0,dir[0]+Math.sin(face)*.5]);const k=.62+R()*.5,g=sheet((u,v)=>{const c=spine(v),W=w*(1-Math.pow(v,2.2)*.93)*(v<.15?mix(.7,1,v/.15):1);return add(add(c,mul(sd,(u-.5)*2*W)),mul(dir,-Math.abs(u-.5)*W*1.1))},2,rows,{uv:(u,v)=>[u*.5+(i%2)*.5,v*L*2.2+ph*5],wind:(u,v)=>[v*v,ph],col:(u,v)=>{const b=k*mix(.38,1,ss(0,.35,v));return[b,b*.97,b*.92]}});G.push(g);
   if(o.seeds&&R()<o.seeds){for(let j=0;j<(FULL?16:8);j++){const v=.80+.2*j/8*(FULL?.5:1),c=spine(Math.min(1,v)),t=[(R()-.5)*1.4,.9,(R()-.5)*1.4];G.push(sheet((u,q)=>add(c,add(mul(nz(t),q*.017),mul(sd,(u-.5)*.0042*Math.sin(PI*(.12+.85*q))))),1,2,{uv:(u,q)=>[u*.3,q*.1+ph],wind:()=>[v*v,ph],col:()=>[k*.85,k*.72,k*.55]}))}}}
 return save(name,[{name,parts:G.map(g=>['straw',g])}],{pivot:'root at ground level; blades start 2 cm below it',wind:'TEXCOORD_1: x = bend 0..1, y = phase per blade'})}

// ---------- crow. Built lying along +Z; the perched one is tilted up
/* one feather: root, direction, up (its outer face), length, width, droop towards the inside */
function feather(p,d,up,L,W,o={}){d=nz(d);up=nz(sub(up,mul(d,dot(up,d))));const s=cross(d,up),cols=FULL?6:o.cols||2,rows=FULL?14:o.rows||4,as=o.as||0;
 const tp=o.tip||.72,w=v=>v<.12?mix(.35,.86,v/.12):v<tp?mix(.86,1,ss(.12,.6,v)):Math.pow(Math.max(0,1-Math.pow((v-tp)/(1-tp),2.1)),.55);const k=.8+.35*Math.abs(noise(p[0]*300,p[1]*300,p[2]*300)),tk=o.k||1;
 return sheet((u,v)=>{const a=(u-.5)*2,W2=W/2*Math.max(.05,w(v))*(a<0?1-as:1+as);return add(p,add(mul(d,v*L),add(mul(s,a*W2+(o.sweep||0)*v*v*L),mul(up,-(o.droop||0)*v*v*L-(o.camber??.16)*a*a*W2+(o.lift||0)*v*L))))},cols,rows,{uv:(u,v)=>[.5+(u-.5)*.96*Math.max(.3,w(v)),v*.985+.005],wind:(u,v)=>[(o.flex||0)*v*v,0],col:()=>[k*tk,k*tk,k*tk]})}
const HP={sit:{c:[0,.066,.160],d:[.10,-.50,.86]},fly:{c:[0,.026,.196],d:[0,-.10,1]}};
function crowBody(h,fly){const hd=nz(h.d),c=h.c,bk=add(c,mul(hd,.026)),tip=add(add(c,mul(hd,.092)),[0,-.008,0]),mid=add(add(c,mul(hd,.062)),[0,.0015,0]);
 const skin=(x,y,z)=>{let d=ell(x,y,z-.022,.054,.053,.120);d=smin(d,ell(x,y+.014,z-.055,.050,.047,.080),.03);d=smin(d,ell(x,y-.004,z+.085,.034,.026,.085),.03);d=smin(d,cap([x,y,z],[0,.018,.095],add(c,mul(hd,-.012)),.043,.030),.03);d=smin(d,(p=>{const q=sub(p,c),a=dot(q,hd);return Math.hypot(a/1.18,len(sub(q,mul(hd,a))))-.0325})([x,y,z]),.014);if(!fly)d=smin(d,cap([x,y,z],[Math.sign(x)*.026,-.03,.0],[Math.sign(x)*.030,-.075,.004],.027,.016),.018);return d};
 const g=[];g.push(['feather',tint(sdf(skin,[-.075,-.1,-.19],[.075,.115,.26],{h:.0042,err:.0008,tex:.14,ao:.02}),()=>.5)]);
 // beak: deep at the base, hooked at the tip, with the gape line
 const beak=(x,y,z)=>{const p=[x,y,z],q=sub(p,bk),t=cl(dot(q,hd)/.066);let d=smin(cap(p,bk,mid,.0135,.0088),cap(p,mid,tip,.0088,.0016),.004);const upv=nz(sub([0,1,0],mul(hd,hd[1])));const yy=dot(q,upv)+.0015;return d+.0011*Math.exp(-((yy/.0011)**2))+Math.abs(x)*.16};
 g.push(['horn',sdf(beak,add(c,[-.03,-.09,-.02]),add(c,[.03,.05,.12]),{h:.0014,err:.00025,tex:.08,ao:.005})]);
 const sideV=nz(cross([0,1,0],hd)),upH=cross(hd,sideV);for(const s of[1,-1]){const e=add(add(add(c,mul(hd,.0135)),mul(sideV,s*.0265)),mul(upH,.0075));g.push(['horn',xf(lathe([...Array(7)].map((_,i)=>{const t=-PI/2+PI*i/6;return[Math.max(1e-4,Math.cos(t)*.0054),Math.sin(t)*.0054]}),10),{t:e})])}
 // contour feathers laid on the skin like shingles, growing towards the tail
 const R=rng(17),axis=t=>t<.72?lerp([0,.0,-.125],[0,.014,.105],t/.72):lerp([0,.014,.105],add(c,mul(hd,.029)),(t-.72)/.28);const rows=fly?21:23;
 for(let r=0;r<rows;r++){const t=.03+.95*r/(rows-1),A=axis(t),B=axis(Math.min(1,t+.03)),ax=nz(sub(B,A).some(v=>v)?sub(B,A):sub(A,axis(t-.03))),n=Math.round(mix(19,15,ss(.7,1,t))),sz=mix(.050,.018,ss(.35,.95,t));for(let i=0;i<n;i++){const a=(i+(r%2)*.5+R()*.25)/n*2*PI,x=nz(cross([0,1,0],ax)),y=cross(ax,x),dir=add(mul(x,Math.cos(a)),mul(y,Math.sin(a)));let q=.004;for(let k=0;k<60;k++){const dd=skin(...add(A,mul(dir,q)));if(Math.abs(dd)<.0004)break;q=Math.max(.001,q-dd*.8)}
   const p=add(A,mul(dir,q)),e=.002,N=nz([skin(p[0]+e,p[1],p[2])-skin(p[0]-e,p[1],p[2]),skin(p[0],p[1]+e,p[2])-skin(p[0],p[1]-e,p[2]),skin(p[0],p[1],p[2]+e)-skin(p[0],p[1],p[2]-e)]);if(dot(sub(p,bk),hd)>-.006&&len(sub(p,bk))<.026)continue;const b=mul(ax,-1),td=nz(sub(b,mul(N,dot(b,N))));if(!fly&&p[1]<-.040&&N[1]<.2&&Math.abs(p[2])<.05)continue;const L=sz*(.9+R()*.35);let up=0;for(const v of[.35,.7,1])up=Math.max(up,(.0016+.002*v-skin(...add(p,mul(td,L*v))))/(L*v));up=Math.min(up,.75);g.push(['feather',feather(add(p,mul(N,-.0012)),add(td,[(R()-.5)*.24,(R()-.5)*.2,0]),N,L,L*mix(.52,.62,R()),{droop:t>.5?.02:.08,lift:Math.max(up+.02,.10)+R()*.07,rows:3,tip:.6})])}}
 return{parts:g,skin}}
function tail(spread,dz=0){const g=[],n=12;for(let i=0;i<n;i++){const k=i-(n-1)/2,s=Math.sign(k),a=Math.abs(k)/((n-1)/2),an=k/((n-1)/2)*spread;g.push(['feather',feather([k*.0036,.010-a*.004+dz,-.135],[Math.sin(an),-.05,-Math.cos(an)],[0,1,0],.205-.030*a*a,.036,{as:.15*s,droop:.03,rows:6,flex:.3})])}for(let i=0;i<9;i++){const k=(i-4)/4;g.push(['feather',feather([k*.020,.021-.008*k*k,-.105],[k*.22,-.12,-1],[k*.4,1,0],.085,.034,{rows:4})]);g.push(['feather',feather([k*.018,-.014+.005*k*k,-.095],[k*.2,.06,-1],[k*.4,-1,0],.095,.034,{rows:4})])}return g}
function leg(s,a,b,R,grip){// a: hip end, b: foot
 const g=[tube(crv([a,lerp(a,b,.5),b],FULL?14:5),{r:t=>.0050-.0006*t+.0008*ss(.85,1,t),seg:FULL?12:7,T:.05,bump:.0006})];for(const [an,L] of[[0,.040],[.62,.034],[-.62,.032],[PI,.030]]){const d=[Math.sin(an+s*.12),0,Math.cos(an+s*.12)],q=t=>add(b,mul(d,L*t));g.push(tube(crv([add(b,[0,.001,0]),add(q(.35),[0,.0035,0]),add(q(.72),[0,.0012,0]),add(q(1),[0,.0022,0]),add(q(1.16),[0,-.0015,0])],FULL?20:9),{r:t=>t>.78?.0021*(1-(t-.78)/.23*.85):.0032-.0009*t+.0005*Math.abs(Math.sin(t*14)),seg:FULL?10:6,T:.05}))}return g.map(x=>['horn',x])}
function crowSit(){const R=rng(7),{parts}=crowBody(HP.sit,false),A=[...parts,...tail(.10)];
 for(const s of[1,-1]){// folded wing: three long layers over a tucked arm
  const W=[];const arm=(x,y,z)=>ell(x-.046-.10*(z<0?z*.12:0),y-.016,z-.012,.021,.040,.105)+.0;W.push(tint(sdf(arm,[.01,-.04,-.11],[.08,.07,.13],{h:.0045,err:.0009,tex:.14}),()=>.8));
  for(let i=0;i<9;i++){const k=i/8;W.push(feather([.058-.004*k,-.012+.030*k,.0-.030*k],[-.155-.02*k,.02-.02*k,-1],[.9,.42+.4*k,0],.245-.010*i*(i<5?-.4:1),.030,{droop:-.0,rows:6,as:.12,camber:.25,flex:.2}))}
  for(let i=0;i<10;i++){const k=i/9;W.push(feather([.0665-.010*k*k,-.014+.066*k,.040-.016*k],[-.10-.14*k,-.06-.05*k,-1],[1,.25+1.0*k,.08],.150-.02*k,.034,{rows:5,camber:.22}))}
  for(let r=0;r<4;r++)for(let i=0;i<9;i++){const k=(i+(r%2)*.5)/8.5;const z=.046+.017*r-.010*k,q=Math.sqrt(Math.max(.05,1-((z-.012)/.105)**2)),a=mix(-.95,1.35,k),X=Math.cos(a),Y=Math.sin(a);W.push(feather([.046+.0225*q*X,.016+.0415*q*Y,z],[-.05-.10*k,-.10,-1],[X/.021,Y/.040,8+6*r],mix(.074,.036,r/3),.027-.003*r,{rows:3,lift:.03,camber:.2}))}
  A.push(...W.map(g=>['feather',s>0?g:mirrorX(g)]))}
 // stand it up: body 32 degrees, feet flat at y=0
 const tilt=-.43,Y=.150,B=place(A,{r:[tilt,0,0],t:[0,Y,0]}),rt=rot([tilt,0,0]);for(const s of[1,-1]){const hip=add(rt([s*.030,-.074,.004]),[0,Y,0]);B.push(...leg(s,hip,[s*.031,.0045,hip[2]+.012],R))}
 return save('crow_perched',[{name:'crow_perched',parts:B}],{pivot:'between the feet, at the level they stand on',front:'beak toward +Z',length:'about 0.5 m from beak to tail'})}
function crowFly(){const {parts}=crowBody(HP.fly,true),A=[...parts,...tail(.42)];for(const s of[1,-1])A.push(...place(leg(s,[s*.022,-.044,-.045],[s*.018,-.040,-.095],rng(3)),{}));
 const S=[.040,.030,.070];// shoulder; the wing is built from here outwards (left wing, +X)
 const E=[.135,.022,-.030],Wr=[.275,.034,.034],Hd=[.375,.030,.008],W=[],R=rng(29);
 const arm=(x,y,z)=>{const p=[x,y*1.9,z],q=a=>[a[0],a[1]*1.9,a[2]];return smin(smin(cap(p,q([-.01,0,0]),q(E),.026,.019),cap(p,q(E),q(Wr),.019,.014),.02),cap(p,q(Wr),q(Hd),.014,.007),.014)/1.9};W.push(tint(sdf(arm,[-.04,-.03,-.07],[.40,.06,.06],{h:.0045,err:.0009,tex:.14}),()=>.28));
 for(let i=0;i<10;i++){const k=i/9,p=lerp(Wr,Hd,Math.pow(k,.85)),an=mix(.14,1.24,Math.pow(k,.95)),L=[.205,.220,.238,.255,.268,.272,.265,.245,.215,.180][i];W.push(feather(add(p,[0,-.002-.0016*k*9*.3,-.004]),[Math.sin(an),.05*k,-Math.cos(an)],[-.08,1,0],L,.034-.006*k,{as:-.22,droop:-.07-.07*k,rows:7,camber:.12,sweep:-.05,flex:1}))}
 for(let i=0;i<12;i++){const k=i/11,p=k<.42?lerp([.005,.002,-.012],E,k/.42):lerp(E,Wr,(k-.42)/.58);W.push(feather(add(p,[0,-.001,-.010]),[mix(-.10,.15,k),-.03,-1],[0,1,0],mix(.150,.200,ss(.1,1,k)),.050,{as:-.12,tip:.84,droop:.05,rows:7,camber:.14,flex:.5}))}
 for(let r=0;r<5;r++){const n=[17,18,20,22,24][r];for(let i=0;i<n;i++){const k=(i+(r%2)*.5)/(n-.5),p=k<.33?lerp([.0,.004,.0],E,k/.33):k<.72?lerp(E,Wr,(k-.33)/.39):lerp(Wr,Hd,(k-.72)/.28),L=[.088,.060,.044,.034,.027][r]*(1-.25*ss(.75,1,k));W.push(feather(add(p,[0,.0065+.0028*r-(r>3?.0075:0)-.003*ss(.7,1,k),[-.012,-.001,.008,.0155,.0225][r]*(1-.35*k)]),[mix(-.08,.62,Math.pow(k,2.2)),-.10,-1],[0,1,.10*r],L,L*mix(.50,.70,r/4),{tip:.8,droop:.05,rows:3,camber:.18}))}}
 for(let r=0;r<2;r++)for(let i=0;i<16;i++){const k=(i+r*.5)/15.5,p=k<.33?lerp([.0,.004,.0],E,k/.33):k<.72?lerp(E,Wr,(k-.33)/.39):lerp(Wr,Hd,(k-.72)/.28),L=[.082,.050][r];W.push(feather(add(p,[0,-.0085-.0025*r+.004*k,-.004+.012*r]),[mix(-.05,.55,Math.pow(k,2.2)),-.05,-1],[0,-1,0],L,L*.5,{rows:3,camber:.18,k:.9}))}
 const wing=W.map(g=>['feather',g]);
 return save('crow_flying',[{name:'crow_body',parts:A},{name:'wing_left',t:S,parts:wing},{name:'wing_right',t:[-S[0],S[1],S[2]],parts:W.map(g=>['feather',mirrorX(g)])}],{pivot:'centre of the body',front:'beak toward +Z',wings:{wing_left:{pivot:S,side:'+X'},wing_right:{pivot:[-S[0],S[1],S[2]],side:'-X'}},flap:'rotate each wing node about Z: positive raises wing_left, negative raises wing_right; about -25 to +45 degrees. TEXCOORD_1.x = feather flex 0..1 for extra bend at the tips'})}

const all={lantern,lantern_bracket:crook,lantern_bracket_wall:bracket,torch,candles_a:()=>candles('candles_a',3,...CL.a),candles_b:()=>candles('candles_b',8,...CL.b),candles_c:()=>candles('candles_c',14,...CL.c),
 ribbon_a:()=>ribbon('ribbon_a',2,{tails:[{len:1.0,w:.075,x:.03,z:.02,split:.62,rows:40},{len:.68,w:.06,x:-.05,z:-.015,rows:30}]}),ribbon_b:()=>ribbon('ribbon_b',9,{tails:[{len:.8,w:.092,x:.01,z:.01,rows:32}]}),ribbon_c:()=>ribbon('ribbon_c',21,{tails:[{len:.55,w:.052,x:.045,z:.01,rows:28},{len:.5,w:.056,x:-.03,z:.02,split:.55,rows:28},{len:.36,w:.04,x:.0,z:-.03,rows:26}]}),
 sword_a:swords.a,sword_b:swords.b,sword_c:swords.c,offerings,shrub,grass_a:()=>grass('grass_a',31,{n:95,rad:.075,len:[.14,.40],lean:.14,droop:.75,seeds:.10}),grass_b:()=>grass('grass_b',47,{n:80,rad:.11,len:[.16,.34],lean:.45,droop:1.7,sweep:[.35,.08]}),crow_perched:crowSit,crow_flying:crowFly};
for(const k of want.length?want:Object.keys(all))await all[k]();
