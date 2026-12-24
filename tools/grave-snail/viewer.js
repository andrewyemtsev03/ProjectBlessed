import * as T from '../../game/lib/three.module.min.js'
import { GLTFLoader } from '../last-door/GLTFLoader.js'

const root = new URL('../../game/grave-snail/', import.meta.url)
async function loadAssets() {
 const response = await fetch(new URL('Grave-Snail-Combat.json', root))
 if (!response.ok) throw new Error('Could not load Grave Snail combat timings')
 const spec = await response.json()
 const loader = new GLTFLoader()
 const [gl,dead] = await Promise.all([
  loader.loadAsync(new URL(spec.asset,root).href),
  loader.loadAsync(new URL('Seamstress.glb',import.meta.url).href)
 ])
 return {spec,gl,dead}
}

(async()=>{
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),{PI,sin,cos,min,max,abs,floor,pow}=Math,tau=2*PI,cl=x=>min(1,max(0,x)),sm=x=>cl(x)**2*(3-2*cl(x)),S=(a,b,x)=>sm((x-a)/(b-a)),P=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),mix=(a,b,x)=>a+(b-a)*x;
let seed=7152;function r(){return (seed=seed*16807%2147483647)/2147483647}
const screen=$('screen'),world=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.04,165),ren=new T.WebGLRenderer({canvas:screen,antialias:true,preserveDrawingBuffer:true});
ren.setPixelRatio(min(1.55,devicePixelRatio));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
world.background=new T.Color(0x433c55);world.fog=new T.FogExp2(0x514860,.082)
const {spec,gl,dead} = await loadAssets()
const {crawl,littleFuneral,stoneRetreat,opening} = spec
const clipNames = [crawl.clip,littleFuneral.clip,littleFuneral.onInterrupt,stoneRetreat.clip,stoneRetreat.onInterrupt]
const add=(ob,p=world)=>(p.add(ob),ob),mesh=(geo,mat,parent)=>add(new T.Mesh(geo,mat),parent),flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1}),snail=add(gl.scene),crypt=snail.getObjectByName(spec.nodes.crypt),mixer=new T.AnimationMixer(snail),clips=clipNames.map(name=>T.AnimationClip.findByName(gl.animations,name)),acts=clips.map(c=>{let a=mixer.clipAction(c);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;return a});
snail.getObjectByName(spec.nodes.light).visible=false
let gate
snail.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material.fog=false
 if(o.material.name==='Crypt'){
 gate=o.material
 gate.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 ar;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nar=position;')
 shader.fragmentShader='uniform float sec; varying vec3 ar;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float h=ar.y-.68;float a=ar.x+sin(h*19.-sec*2.)*.027+.013*sin(ar.x*45.+sec*3.+h*14.);
 float m=abs(a)*3.3+abs(h)*1.33;
 totalEmissiveRadiance*=vec3(.82,.6,1.2)*(.035+2.4*pow(max(0.,1.-m),3.)+.08*pow(.5+.5*sin(a*100.+h*7.+sec),3.));`)
 shader.uniforms.sec=glass.sec;
 }
 }
 if(!o.isSkinnedMesh&&['Raised panels','Mourning oak','Chipped stone','Under arch','Tarnished bronze'].includes(o.material.name)){
 o.material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 surface;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurface=position;')
 s.fragmentShader='varying vec3 surface;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=surface*vec3(331.,66.,221.);
 float v=sin(p.x+sin(p.y*1.1)+cos(p.x*4.+p.y*.45));
 diffuseColor.rgb*=.94+.19*v+.35*(fract(43758.54*sin(dot(floor(surface*840.),vec3(5.22,63.11,84.77))))-.5);`)
 }
 }
 if(o.isSkinnedMesh)o.material.onBeforeCompile=s=>{
 s.vertexShader='varying float skinGloss;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinGloss=1.-smoothstep(.27,.52,position.y)*(1.-smoothstep(.46,.68,position.z));')
 s.fragmentShader='varying float skinGloss;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.77,.315,skinGloss);')
 }})
let body=add(dead.scene),corpse,shadeMat;
body.traverse(o=>{if(o.isMesh){corpse=o;o.frustumCulled=false;shadeMat=o.material;shadeMat.transparent=true;shadeMat.fog=false;shadeMat.side=T.FrontSide;shadeMat.color.set(0xa694a4)}})
const echo=add(body.clone()),spirit=new T.ShaderMaterial({uniforms:{t:{value:0},amount:{value:0},paint:{value:shadeMat.map}},transparent:true,depthWrite:true,blending:T.NormalBlending,vertexShader:`
varying vec3 vN,vView; varying vec2 st;varying float h;uniform float t;
void main(){h=position.y;st=uv;vN=normalMatrix*normal;vec3 p=position;p.x+=.028*sin(t*5.+p.y*8.); vec4 mv=modelViewMatrix*vec4(p,1.);vView=-mv.xyz;gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying vec3 vN,vView;varying vec2 st; varying float h;uniform float amount,t;uniform sampler2D paint;
void main(){float edge=pow(1.-abs(dot(normalize(vN),normalize(vView))),2.);vec3 al=texture2D(paint,st).rgb;float k=.48+.25*sin(h*6.-t*3.);
gl_FragColor=vec4(vec3(.68,.41,1.)*(.45+edge*.92+.25*k)+al*vec3(.95,.81,1.41),.86*amount*smoothstep(-.1,.65,h));}`})
echo.traverse(o=>{if(o.isMesh)o.material=spirit})
const hemi=add(new T.HemisphereLight(0xf1edff,0xcab5ca,1.18))
function sun(x,y,z,c,i){let l=add(new T.DirectionalLight(c,i));l.position.set(x,y,z);return l}
let key=sun(-3.7,5,4.3,0xffdfb3,2.87);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,far:19});key.shadow.normalBias=.005;key.shadow.bias=-.00035
sun(2,3,-4,0xc6cfff,3.05);sun(3,1.1,2,0xe3d3fa,.95);sun(-4,1,-1,0xffb16f,2.16)
function point(c,range){return add(new T.PointLight(c,0,range,1.7))}
let violet=point(0xc56dff,2.3),flare=point(0xe58aff,2.7),hitLight=point(0xffaf55,2.1)
function tex(n,paint){let c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n);let a=new T.CanvasTexture(c);a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;return a}
let soft=tex(128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);for(let [u,o] of [[0,1],[.12,.75],[.32,.33],[.6,.09],[1,0]])a.addColorStop(u,'rgba(255,255,255,'+o+')');c.fillStyle=a;c.fillRect(0,0,128,128)})
function glow(color,parent){return add(new T.Sprite(new T.SpriteMaterial({color,map:soft,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false})),parent)}
function blob(x,z,w,h,a){let b=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:soft,transparent:true,opacity:a,depthWrite:false,color:0x09060f}));b.rotation.x=-PI/2;b.position.set(x,.008,z);return b}
const contact=blob(0,0,3.3,5.4,.99),heel=blob(0,0,2.3,4.2,.98),bodyShade=blob(0,0,2.2,2.6,.91)
// Rain-slick flagstones. Red stores stone value, green and blue hold the reflected ray offsets.
let stones=tex(1024,(c,n)=>{
 c.fillStyle='#107f7f';c.fillRect(0,0,n,n)
 for(let y=0;y<4;y++)for(let x=-1;x<7;x++){
 let X=(x+(y%2)*.5)*n/6,Y=y*n/4,w=n/6-2,h=n/4-2
 let col=52+r()*51;c.fillStyle='rgb('+col+',125,127)';c.beginPath();c.roundRect(X+1,Y+1,w,h,3+r()*6);c.fill()
 c.strokeStyle='rgba(162,216,161,.6)';c.lineWidth=1.7;c.stroke()
 for(let j=0;j<90;j++){let q=r()*95+30;c.fillStyle='rgba('+q+',120,146,.22)';c.fillRect(X+r()*(w-9),Y+r()*(h-4),r()*10,r()*5)}
 }
 let a=c.getImageData(0,0,n,n),d=a.data
 for(let j=0;j<d.length;j+=4){let u=j/4%n,v=floor(j/4/n),k=7*sin(.24*u+.16*v)+6*sin(.069*u+.18*v)+6*cos(.07*v-.045*u);d[j]+=r()*26+k;d[j+1]+=r()*42-21+k;d[j+2]+=r()*32-16-k}
 c.putImageData(a,0,0)
})
const mirror=new T.WebGLRenderTarget(640,384),refCam=new T.PerspectiveCamera(),floorMat=new T.MeshStandardMaterial({roughness:.34,metalness:.25,color:0x403845}),ground=mesh(new T.PlaneGeometry(280,280),floorMat)
ground.rotation.x=-PI/2;ground.receiveShadow=true;
const glass={bodyZ:{value:0},motion:{value:0},tiles:{value:stones},reflected:{value:mirror.texture},res:{value:new T.Vector2()},sec:{value:0}}
floorMat.onBeforeCompile=q=>{
 Object.assign(q.uniforms,glass)
 q.vertexShader='varying vec3 wp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;')
 q.fragmentShader='varying vec3 wp;uniform sampler2D tiles,reflected;uniform float motion,bodyZ; uniform vec2 res;uniform float sec;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 tile=texture2D(tiles,vec2(wp.x*.19,(wp.z+motion)/1.56)).rgb;diffuseColor.rgb*=.085+tile.r*tile.r*3.05;`).replace('#include <opaque_fragment>',`
 vec2 coord=gl_FragCoord.xy/res;coord.y=1.-coord.y;vec2 dv=(tile.gb-.5)*vec2(.042,.093);
 vec3 ref=texture2D(reflected,coord+dv).rgb;
 outgoingLight=min(vec3(.138,.111,.138),diffuseColor.rgb*.92+reflectedLight.directDiffuse*.53+reflectedLight.directSpecular*.047);outgoingLight+=ref*(.17+.25*tile.r)*smoothstep(.11,.21,tile.r);
 vec2 local=vec2(wp.x,wp.z-bodyZ);float k=length(vec2(local.x/(.77-.24*smoothstep(.4,1.34,local.y)),local.y*.625));
 outgoingLight*=.18+.82*smoothstep(.72,1.22,k);
 #include <opaque_fragment>`)
}
// Distant cemetery and fragments of pointed nave windows
let yard=add(new T.Group()),masonry=new T.MeshStandardMaterial({color:0x24232c,roughness:1}),parts=[],matrix=new T.Matrix4(),q=new T.Quaternion()
function block(x,y,z,w,h,d,a=0,b=0){parts.push(matrix.compose(V(x,y,z),q.setFromEuler(new T.Euler(0,a,b)),V(w,h,d)).clone())}
for(let i=0;i<135;i++){
 let a=tau*r(),D=5.5+11*r(),x=D*cos(a),z=D*sin(a),h=.5+r()*1.4
 if(Math.abs(x)<3||Math.abs(z)<2.4)continue
 let ang=r()*1.6,tilt=.19*(r()-.5)
 block(x,.13,z,.82,.26,.51,ang)
 if(i%3){block(x,h*.54,z,.18,h,.19,ang,tilt);block(x,h*.79,z,h*.55,.16,.17,ang)}
 else{block(x,h*.38,z,.68,h*.68,.19,ang,tilt);block(x,h*.71,z,.79,.095,.25,ang)}
}
for(let i=0;i<23;i++){
 let z=-11,x=i*1.88-24,h=3.3+r()*4
 block(x,h/2,z,.57,h,.8);block(x,1,z,.81,2.2,1.04);block(x,3,z,.78,.27,1)
 for(let s of [-1,1])for(let j=0;j<7;j++){
 let a=(j+.5)*PI/20
 block(x+s*1.65*(1-cos(a)),3.23+1.65*sin(a),z,.29,.325,.48,0,-s*a)
 }
}
let cemetery=add(new T.InstancedMesh(new T.BoxGeometry(),masonry,parts.length),yard);parts.forEach((p,i)=>cemetery.setMatrixAt(i,p))
for(let i=0;i<36;i++){
 let a=tau*r(),D=6+7*r(),x=D*cos(a),z=D*sin(a),s=.05+.04*r()
 let candle=glow(0xffaa54,yard);candle.position.set(x,.18,z);candle.scale.setScalar(s*5);candle.material.opacity=.54;candle.userData.distant=true;
 let core=mesh(new T.SphereGeometry(.018,6,6),flat(0xffdf99),yard);core.scale.y=2.1;core.position.copy(candle.position)
}
function render(){
 for(let c of yard.children)if(c.isSprite||c.geometry?.type==='SphereGeometry')c.visible=c.position.dot(cam.position)<0
 world.fog.density=.082*min(1,6.2/cam.position.length())
 ground.visible=false;refCam.copy(cam);refCam.position.y*=-1;let D=cam.getWorldDirection(V());D.y*=-1;refCam.lookAt(refCam.position.clone().add(D));ren.setRenderTarget(mirror);ren.render(world,refCam);ren.shadowMap.autoUpdate=false;ren.setRenderTarget(null);ground.visible=true;ren.render(world,cam);ren.shadowMap.autoUpdate=true
}

const halo=glow(0xca6aff),core=glow(0xffcfff),ghostGlow=glow(0xc782ff),wound=glow(0xffad54),spark=glow(0xffcc86)
const silk=new T.ShaderMaterial({uniforms:{t:{value:0},power:{value:1}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform float t,power;varying vec2 st;
void main(){float v=st.y,x=st.x*2.-1.;float y=v*44.-t*3.;
 float k=x+.019*sin(3.*y-2.*t)+.025*sin(y*8.)+.036*cos(2.*y+t);
 float e=abs(k),d=abs(e-.77);float q=.4+.25*sin(y+x*4.)+.26*sin(y*5.-t);
 float a=(1.-smoothstep(.65,.98,e))*(.044+.068*q)+(.27+.58*q)*exp(-22.*d)+.09*exp(-53.*abs(e-.58));
 gl_FragColor=vec4(.74,.35,1.,power*a*smoothstep(0.,.25,v));}`})
let trail=mesh(new T.PlaneGeometry(1,1,5,128),silk),tp=trail.geometry.attributes.position;trail.frustumCulled=false
for(let i=0;i<tp.count;i++){
 let v=trail.geometry.attributes.uv.getY(i),x=tp.getX(i),z=-7+v*7.79
 tp.setXYZ(i,x*(2.08+.081*sin(z*5))+.91*sin(z*.85)*S(-.3,-3.8,z),.014,z)
}
const create=(n,kind,mat)=>{
 let g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3);g.setAttribute('position',pos);let o=add(new kind(g,mat));o.frustumCulled=false;return {o,pos,mat}
}
const motes=(n,c,size)=>create(n,T.Points,new T.PointsMaterial({color:c,size,map:soft,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))
let magic=motes(330,0xf6ccff,.067),rain=create(2200,T.LineSegments,new T.LineBasicMaterial({color:0xcad1ff,transparent:true,opacity:.145,depthWrite:false})),rune=motes(320,0xde92ff,.047),chips=motes(70,0xffce99,.067)
let drops=Array.from({length:1100},()=>[r(),r(),r(),r()])
let stream=[]
for(let i=0;i<8;i++){
 let a=create(75,T.Line,new T.LineBasicMaterial({color:i%3?0xda8fff:0xffeaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));stream.push(a)
}
function effects(t,id,hit,az){
 let rev=id===1,ret=id===3,fail=hit!=null,life=rev&&!fail&&t>=littleFuneral.reviveAt,now=t-(hit??100),open=rev?S(1.57,2.32,t)*(fail?1-S(0,.149,now):1-S(3.22,3.68,t)):ret?.23*P(0,.26,.41,.63,t)+(fail?P(0,.23,1.54,2.23,now):0):.035,
 rise=life?S(3.2,4.07,t):0,fade=1-S(5.03,5.58,t),charge=rev?S(1.62,2.88,t)*(fail?1-S(0,.18,now):1-S(3.2,3.56,t)):0
 glass.motion.value=id===0?crawl.speed*t:0;glass.sec.value=t;let z=snail.position.z;glass.bodyZ.value=z;trail.position.z=z;silk.uniforms.t.value=id===0?t*PI/3:t;contact.position.z=z;heel.position.z=z+.22
 let pos=crypt.localToWorld(V(0,.408,.708)),hot=pos.clone().add(V(0,0,.21))
 violet.position.copy(hot);violet.intensity=open*( .51+.09*sin(t*24))
 gate.emissive.setRGB(.021+open*1.09,.003+open*.47,.047+open*3.5)
 halo.position.copy(hot);halo.scale.setScalar(1.13+.41*charge);halo.material.opacity=.42*open
 core.position.copy(pos);core.scale.set(.77,.86,1);core.material.opacity=.47*open
 let anchor=V(-.63,.168,2.095),focus=V(-.7,.35,2.05)
 body.visible=rev&&rise<.95;body.position.copy(anchor).add(V(.64,-.034,.28));body.rotation.set(-PI/2,1.17,0,'YXZ');body.scale.set(.47,.52,.135);shadeMat.opacity=1-S(0,.61,rise)
 bodyShade.visible=rev;bodyShade.position.set(-.63,.011,2.095);bodyShade.material.opacity=.94-.62*rise
 echo.visible=life;echo.position.copy(anchor).add(V(.64*(1-rise),-.02+.1*rise+.04*sin(7*t)*rise,.28*(1-rise)))
 echo.rotation.set(-PI*.5*(1-rise),1.17-.53*rise,0,'YXZ');echo.scale.set(.47,.52+.067*rise,.135+.4*rise)
 spirit.uniforms.amount.value=fade*S(3.2,3.41,t);spirit.uniforms.t.value=t
 let flash=life?P(3.2,3.32,3.35,3.82,t):0
 flare.position.copy(focus);flare.position.y+=rise*.43;flare.intensity=.73*charge+2*flash+.39*rise*fade
 ghostGlow.position.copy(flare.position);ghostGlow.scale.setScalar(1.5+rise*.76);ghostGlow.material.opacity=.42*charge+flash+.42*rise*fade
 let flow=(u,i,off=0)=>{
 let f=sin(PI*u),a=10*u+6*t+i*2.4,r=f*(.094+.036*cos(t*4+i))+.017+off
 return focus.clone().lerp(pos,u).add(V(r*sin(a)+.36*f,.49*f+r*cos(a),r*cos(a)*.51))}
 for(let [j,a] of stream.entries()){
 a.o.visible=charge>.001;if(!a.o.visible)continue
 a.mat.opacity=(.28+.23*cos(j*4+t*3))*charge
 for(let i=0;i<75;i++)a.pos.setXYZ(i,...flow(i/74,j).toArray());a.pos.needsUpdate=true
 }
 let impact=now>=0?Math.exp(-now*5.6):0,target=ret?V(.18,.32,z-1.67):hot
 wound.position.set(.18,.325,z-1.815+.69*S(.94,2.02,t));wound.material.opacity=ret&&!fail?.81*P(.52,.73,1.71,2,t):0;wound.scale.set(1.34,.69,1)
 spark.position.copy(target);spark.scale.setScalar(.96+impact);spark.material.opacity=impact
 hitLight.position.copy(target).add(V(.29,.25,ret?-.32:.36));hitLight.intensity=impact*3.65;if(ret&&!fail){hitLight.position.copy(wound.position).add(V(.05,.12,-.16));hitLight.intensity=.23*wound.material.opacity}
 chips.mat.opacity=impact**.54;magic.mat.opacity=charge;rune.mat.opacity=.86
 for(let i=0;i<drops.length;i++){
 let [a,b,c,d]=drops[i],y=6*((b-t*(Math.round(4.14+c*2.19)/6)+50)%1),x=(a-.5)*14+y*.157,w=(d-.5)*12
 rain.pos.setXYZ(i*2,x,y,w);rain.pos.setXYZ(i*2+1,x+.014,y+.087+c*.058,w)
 if(i<330)magic.pos.setXYZ(i,...flow((b+t*(.56+c*.25))%1,i,.24*d-.057).toArray())
 if(i<320){let zz=-6.45+7*a,xx=(i%2?1:-1)*(.75+.124*b)+.91*sin(zz*.85)*S(-.3,-3.8,zz)
 rune.pos.setXYZ(i,xx,.023+.116*Math.pow((t*.5+d)%1,5),zz+z)}
 if(i<70){let u=max(0,now);chips.pos.setXYZ(i,target.x+(b-.5)*u*4,target.y+u*2.36*d-u*u*3,target.z+(a-.5)*u*4)}
 }
 for(let a of [rain,magic,rune,chips])a.pos.needsUpdate=true
}

let move=0,time=0,hit=null,view='scene',play=true,speed=1,yaw=0,el=0,zoom=1,drag,last=0,free=false
const length=()=>clips[move].duration,windowAt=()=>move===1?littleFuneral.interruptWindow:move===3?stoneRetreat.interruptWindow:[0,0]
function setView(m){view=m;document.querySelector('header').hidden=m==='foot';yaw=0;el=0;zoom=1;for(let id of ['scene','rear','iso','crypt','foot'])$(id).classList.toggle('on',view===id)}
function select(m,auto=true){move=m;time=0;hit=null;play=auto;setView('scene');for(let [i,id] of [[0,'crawl'],[1,'little'],[3,'stone']])$(id).classList.toggle('on',m===i);$('time').max=Math.round(length()*1000);draw()}
function pose(i,t){let a=acts[i];mixer.stopAllAction();a.reset().setEffectiveWeight(1).play();a.time=min(t,clips[i].duration-.00001);mixer.update(0)}
function approach(t){
 // Integrate the same smooth braking envelope baked into the pedal wave.
 let u=cl((t-1.04)/.66)
 return crawl.speed*(min(t,1.70)-1.37-.66*u*u*u*(1-.5*u))
}
function draw(){
 let t=time,rev=move===1,ret=move===3,failed=hit!==null&&t>=hit,rt=t-hit,d=length(),z=rev?approach(t):0
 if(!failed)pose(move,t)
 else{
 let stamp=rev?littleFuneral.reactionStart:stoneRetreat.reactionStart,after=stamp+rt
 if(rt>opening)after=mix(stamp+opening,d,cl((rt-opening)/(d-hit-opening)))
 let a=acts[move],b=acts[move+1],k=S(0,.135,rt)
 mixer.stopAllAction();a.reset().setEffectiveWeight(1-k).play();b.reset().setEffectiveWeight(k).play();a.time=hit;b.time=min(d-.0001,after);mixer.update(0)
 }
 snail.position.z=z;snail.updateMatrixWorld(true)
 let [start,end]=windowAt(),active=t>=start&&t<end&&!failed
 let a=rev?.851:ret?2.227:1.114,e=rev?.264:ret?.303:.186,h=rev?3.56:ret?3.33:3.09,target=V(0,rev?.885:ret?.94:.97,rev?.62:ret?-.22:z)
 if(view==='foot'){a=1.364;e=.112;target.set(0,.559,z+.02);h=1.96}
 if(view==='rear'){a=2.42;e=.236;target.set(0,.72,z-.66);h=2.48}
 if(view==='crypt'){a=.525;e=.109;target.set(0,1.022,z+.457);h=1.54}
 if(view==='iso'){a=ret?2.36:.785;e=.673;h=rev?4.29:3.83}
 if(view==='scene'&&ret&&failed){let k=S(.15,1.08,rt);a-=1.48*k;e-=.097*k;target.z+=.26*k}
 a+=yaw;e=min(1.4,max(.04,e+el))
 let scale=max(1,(view==='crypt'?1:view==='foot'?2.21:rev?1.42:1.21)/cam.aspect)
 cam.fov=360/PI*Math.atan(Math.tan(14*PI/180)*scale);cam.updateProjectionMatrix()
 let dist=h*zoom/(2*Math.tan(14*PI/180))
 cam.position.set(sin(a)*cos(e),sin(e),cos(a)*cos(e)).multiplyScalar(dist).add(target);cam.lookAt(target)
 effects(t,move,failed?hit:null,a);render()
 let status=failed?(rt<opening?[rev?'Revival stopped':'Guard broken',rev?'The door slams shut. The body stays down.':'The crypt springs open. Strike the exposed body.','Opening  ·  1.30 s']:['Recovering','The snail steadies its shell.','Recovery']):
 rev?t<start?['Approach','The snail crawls toward the fallen Seamstress.','Little Funeral']:active?['Strike the open door','Stop the pull before the echo rises.','Warning  ·  1.60 s']:['Echo raised','The echo leaves no body or loot.','Little Funeral']:
 ret?t<start?['Stone Retreat','Watch the feelers fold into the hood.','Defense']:active?['Strike the tail','Force the crypt open before the tail slips away.','Soft tail exposed']:t<3?['Sealed','The soft tail is out of reach.','Stone Retreat']:['Emerging','The snail extends its feelers.','Recovery']:
 ['Processional crawl','Follow the ripple from the tail to the feelers.','Locomotion']
 ;['label','tip','phase'].forEach((id,i)=>$(id).textContent=status[i])
 $('hit').hidden=!move;$('hit').textContent=rev?'Strike door':'Strike tail';$('hit').disabled=!active;$('hit').classList.toggle('active',active)
 $('pause').textContent=play?'Pause':'Play';$('clock').textContent=t.toFixed(2)+' / '+d.toFixed(2)+' s';$('time').value=Math.round(t*1000)
 let left=100*(failed?hit:start)/d,right=100*(failed?hit+1.3:end)/d,col=failed?'#edbf77':'#b28ad9'
 $('time').style.background='linear-gradient(to right,#595361 '+left+'%,'+col+' '+left+'% '+right+'%,#595361 '+right+'%)'
}
function strike(){let [a,b]=windowAt();if(time>=a&&time<b&&(hit==null||time<hit)){hit=time;play=true;draw()}}
function resize(){let w=screen.clientWidth,h=screen.clientHeight;ren.setSize(w,h,false);ren.getDrawingBufferSize(glass.res.value);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
function seek(t){time=min(length(),max(0,t));draw()}
function run(ms){let delta=(ms-last)*.001;last=ms;if(play){time+=min(delta,.1)*speed;if(time>length()){time%=length();hit=null}draw()}requestAnimationFrame(run)}
for(let id of ['scene','foot','crypt','rear','iso'])$(id).onclick=()=>{setView(id);draw()}
$('little').onclick=()=>select(1);$('stone').onclick=()=>select(3);$('crawl').onclick=()=>select(0)
$('time').oninput=e=>{play=false;seek(e.target.value/1000)}
$('pause').onclick=()=>{play=!play;draw()};$('restart').onclick=()=>{hit=null;play=true;seek(0)}
$('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('speed').textContent=speed+'×'}
$('hit').onclick=strike
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();$('pause').click()}if(e.code==='KeyF'&&!e.repeat)strike()}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,el]}
screen.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.008;el=drag[3]+(e.clientY-drag[1])*.006;draw()}
screen.onpointerup=screen.onpointercancel=()=>drag=null
screen.onwheel=e=>{e.preventDefault();zoom=min(1.6,max(.39,zoom*Math.exp(e.deltaY*.001)));draw()}
window.onresize=resize
$('load').hidden=true;resize();select(0);last=performance.now();requestAnimationFrame(run)
window.study={frame(t,a,e,k){time=t;yaw=a;el=e;zoom=k;draw()},select,seek,view:m=>{setView(m);draw()},angle:(a,e,k)=>{yaw=a;el=e;zoom=k;draw()},strike,resize,clips,freeze(){play=false},snail,world,ren,cam}
})().catch(e=>{document.getElementById('load').textContent=e.message;console.error(e.stack)})
