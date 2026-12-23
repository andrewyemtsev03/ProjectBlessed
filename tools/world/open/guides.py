# render every picture's 3D guide, and read off how high each of its pixels is. usage: guides.py [i,j ...]   (page served on :8124)
import asyncio,base64,json,sys,os,time,numpy as np
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__));O='/home/claude/work/open';os.makedirs(O+'/g',exist_ok=True)
SETUP="""G.scene.traverse(o=>{const a=o.geometry&&o.geometry.attributes;if(a&&(a.aK||a.aR))o.visible=false;if(o.material&&o.material.uniforms&&o.material.uniforms.uBolt)o.visible=false});for(const d of G.game.dummies)d.m.visible=false;
SHOT([0,0,0],10,[.55,.60,.62],[.75,.85,.95]);G.scene.updateMatrixWorld(true);const T=await import('three');window.T3=T;const {buildLand}=await import('./js/land3d.js');window.LY=await import('./js/lay.js');window.LAND=await buildLand(G.scene,G.T);
window.HMAT=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:`out float y;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:'precision highp float;in float y;out vec4 o;void main(){o=vec4(y,1.,0.,1.);}'});window.HRT=new T.WebGLRenderTarget(1536,1024,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
window.TILE=(i,j)=>{const w=1536,h=1024,Y=LY,cx=Y.OX+i*Y.SX+768,cy=Y.OY+j*Y.SY+512,r=G.r;LAND.sort(cx,cy,w,h);LG(cx,cy,w,h);G.cam.near=2600;G.cam.far=3600;G.cam.updateProjectionMatrix();G.draw();const jpg=document.getElementById('c').toDataURL('image/jpeg',.93);
 const rd=()=>{G.scene.overrideMaterial=HMAT;r.setRenderTarget(HRT);r.setClearColor(0,0);r.clear();r.render(G.scene,G.cam);G.scene.overrideMaterial=null;const b=new Float32Array(w*h*4);r.readRenderTargetPixels(HRT,0,0,w,h,b);return b};
 const A=rd(),vis=[];for(const c of G.scene.children)if(c.visible&&c!==LAND.terr&&c!==LAND.water){vis.push(c);c.visible=false}const B=rd();for(const c of vis)c.visible=true;r.setRenderTarget(null);
 const hh=new Uint16Array(w*h),fl=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=((h-1-y)*w+x)*4,o=y*w+x,H=A[q+1]>0?A[q]:-4;hh[o]=Math.max(0,Math.min(65535,Math.round((H+4)*1000)));const terr=B[q+1]>0&&Math.abs(B[q]-H)<.03;if(!terr)fl[o]=1;}
 // walked decks and town floors count as ground
 for(let y=0;y<h;y+=1)for(let x=0;x<w;x+=1){const o=y*w+x;if(!fl[o])continue;const H=hh[o]/1000-4,[X,Z]=Y.ground(cx-w/2+x+.5,cy-h/2+y+.5,H);if(Y.inTown(X,Z)){if(H<.45)fl[o]=0;continue}if(H<2.2){const d=Y.deck(X,Z,.1);if(d!==null&&Math.abs(d-H)<.3)fl[o]=2}}
 const near={};for(const m of LAND.meshes){let n=0;for(const q of m.userData.list){const e=q.elements,[X,Yy]=Y.px(e[12],e[13],e[14]);if(Math.abs(X-cx)<760&&Yy>cy-500&&Yy<cy+500+m.userData.big*30)n++}if(n)near[m.userData.name]=n}
 let wet=0,rd2=0,fld=0,N=0;for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){const [X,Z]=Y.ground(cx-w/2+x,cy-h/2+y);if(Y.inTown(X,Z))continue;N++;if(Y.height(X,Z)<-1.25)wet++;if(Y.road(X,Z)<1.6)rd2++;if(Y.field(X,Z))fld++}
 return {jpg,h:b64(hh),f:b64(fl),near,wet:wet/(24*4*64),road:rd2/(6144),field:fld/6144,town:1-N/6144}};"""
async def main():
    sys.path.insert(0,H);from feats import F
    want=[] if sys.argv[1:]==['land'] else [tuple(map(int,a.split(','))) for a in sys.argv[1:]] or json.load(open(H+'/tiles.json'))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=await b.new_page(viewport={'width':1536,'height':1024});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
        cdp=await pg.context.new_cdp_session(pg);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
        await pg.add_init_script('window.__test={scale:1,samples:0}');await pg.goto('http://127.0.0.1:8124/index.html');await pg.wait_for_function('window.READY===true',timeout=150000)
        await pg.evaluate('async()=>{'+open(H+'/guide.js').read()+open(H+'/gshot.js').read()+SETUP+'}');print('built',flush=True)
        for i,j in want:
            r=await pg.evaluate('([i,j])=>TILE(i,j)',[i,j]);k=f'{O}/g/{i}_{j}';open(k+'.jpg','wb').write(base64.b64decode(r['jpg'].split(',')[1]));np.savez_compressed(k+'.npz',h=np.frombuffer(base64.b64decode(r['h']),np.uint16).reshape(1024,1536),f=np.frombuffer(base64.b64decode(r['f']),np.uint8).reshape(1024,1536))
            fx=await pg.evaluate("""([i,j,F])=>{const Y=LY,x0=Y.OX+i*Y.SX,y0=Y.OY+j*Y.SY;return F.map(f=>{const [X,Yy]=Y.px(f[0],Y.height(f[0],f[1])+f[2],f[1]);return [(X-x0)/1536,(Yy-y0)/1024,f[3]]}).filter(q=>q[0]>-.04&&q[0]<1.04&&q[1]>-.05&&q[1]<1.05)}""",[i,j,F])
            json.dump({'near':r['near'],'wet':r['wet'],'road':r['road'],'field':r['field'],'town':r['town'],'feats':fx},open(k+'.json','w'))
        extra=await pg.evaluate("()=>JSON.stringify({cols:LAND.T.cols.map(c=>({...c,m:undefined})),lights:LAND.T.lights,tcols:G.T.cols.map(c=>({...c,m:undefined})),tlights:G.T.lights,fx:LAND.T.fx,breaks:LAND.T.breaks,trees:LAND.meshes.map(m=>[m.userData.name,m.userData.list.map(q=>[+q.elements[12].toFixed(2),+q.elements[13].toFixed(2),+q.elements[14].toFixed(2),+Math.hypot(q.elements[0],q.elements[1],q.elements[2]).toFixed(3),+Math.atan2(q.elements[8],q.elements[0]).toFixed(3)])])})");open(O+'/land.json','w').write(extra);await b.close()
asyncio.run(main())
