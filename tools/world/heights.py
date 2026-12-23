# true surface height (and what each pixel is) for the whole painted world, read off the 3D town
import asyncio,base64,numpy as np
from playwright.async_api import async_playwright
JS="""([x,y])=>{const r=G.r,w=1536,h=1024;if(!window.HM){window.HM=G.ink.print.constructor;const P=Object.getPrototypeOf(G.ink.print).constructor;}
LG(x,y,w,h);const M=window.HMAT,RT=window.HRT;G.scene.overrideMaterial=M;r.setRenderTarget(RT);r.setClearColor(0,0);r.clear();r.render(G.scene,G.cam);G.scene.overrideMaterial=null;const b=new Float32Array(w*h*4);r.readRenderTargetPixels(RT,0,0,w,h,b);const o=new Uint16Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=((h-1-j)*w+i)*4;o[j*w+i]=b[k+1]>0?Math.max(1,Math.min(65535,Math.round((b[k]+5)*1000))):0}let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=await b.new_page(viewport={'width':1536,'height':1024});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
        await pg.add_init_script('window.__test={scale:.5,samples:0}');await pg.goto('http://127.0.0.1:8124/index.html');await pg.wait_for_function('window.READY===true',timeout=150000)
        pre=open('guide.js').read()+open('gshot.js').read()+"G.scene.traverse(o=>{const a=o.geometry&&o.geometry.attributes;if(a&&(a.aK||a.aR))o.visible=false;if(o.material&&o.material.uniforms&&o.material.uniforms.uBolt)o.visible=false});for(const d of G.game.dummies)d.m.visible=false;"
        await pg.evaluate('async()=>{'+pre+"""const T=await import('./lib/three.module.min.js').catch(()=>import('three'));window.HMAT=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:`out float y;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:'precision highp float;in float y;out vec4 o;void main(){o=vec4(y,1.,0.,1.);}'});window.HRT=new T.WebGLRenderTarget(1536,1024,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});}""")
        W=np.zeros((2944,4608),np.uint16)
        for cy in(-768,256,1152):
            for cx in(-256,1280,2816):
                a=np.frombuffer(base64.b64decode(await pg.evaluate(JS,[cx,cy])),np.uint16).reshape(1024,1536);y=cy-512+1280;x=cx-768+1024;W[y:y+1024,x:x+1536]=a
        np.save('world/height.npy',W);print('covered',(W>0).mean(),'y range',(W[W>0].min()/1000-5),(W.max()/1000-5))
        T=await pg.evaluate("()=>{const T=G.T;return JSON.stringify({cols:T.cols.map(c=>({...c,m:undefined})),lights:T.lights,fx:T.fx,breaks:T.breaks,dummies:T.dummies,perches:T.perches})}");open('world/town.json','w').write(T);await b.close()
asyncio.run(main())
