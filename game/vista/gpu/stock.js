// Loads what js/assets.js loads, with less waiting: pictures go to the graphics card the moment they are unpacked instead of all at once with the first frame, the hero is fetched along with the shrine,
// and what this renderer has no use for (the baked light and the sky of the WebGL version) is not fetched at all.
// On the card every picture lies packed, in a quarter of the room (press.js). What is waited for here (tex, fit, glb, set) is there and packed when the waiting is over.
import {Assets} from '../js/assets.js';import {Press} from './press.js';
const KEEP=96;// of a picture that came inside a model only so much stays behind in the computer's own memory: exactly what stone.js looks at for its mean colours
export class Stock extends Assets{
 constructor(view,small,max,renderer){super(view,small,max);this.up=renderer;this.wait=[];this.sent=new WeakMap();this.press=new Press(renderer.backend.device,{parts:small?1:2});if(new URLSearchParams(location.search).get('press')==='0')this.press.on=false;const ahead=(f,key='g'+f)=>this.once(key,()=>this.g.loadAsync(new URL('../'+f,import.meta.url).href).then(g=>this.fit(g)));
  /* kept under the names js/hero.js will ask for: 'g' and the path, as in js/assets.js, only the hero has a name of its own */ahead('assets/hero/hero.glb','ghero');ahead('assets/shrine/props/torch.glb');}
 async bounce(){return null}
 async sky(){return null}
 // over: nobody needs the big picture any more once it is up
 send(t,over){if(!t?.image)return;let p=this.sent.get(t);if(!p){p=new Promise(ok=>this.wait.push([t,over,ok]));this.sent.set(t,p);if(this.wait.length===1)this.pump()}return p}
 async pump(){await this.press.ready;const go=()=>{const t0=performance.now();while(this.wait.length&&performance.now()-t0<14){const [t,over,ok]=this.wait[0];try{this.up.initTexture(t);const q=this.up.backend.get(t),g=this.press.pack(q.texture);if(g!==q.texture){q.texture=g;q.format=g.format;if(q.textureDescriptorGPU)q.textureDescriptorGPU.format=g.format;if(over)this.shrink(t);this.settle(t)}}catch(e){console.error(e)}this.wait.shift();ok()}if(this.wait.length)setTimeout(go);else this.press.rest()};setTimeout(go)}
 shrink(t){const i=t.image;if(!(i instanceof ImageBitmap)||Math.max(i.width,i.height)<=KEEP*4)return;const c=new OffscreenCanvas(KEEP,KEEP);c.getContext('2d',{willReadFrequently:true}).drawImage(i,0,0,KEEP,KEEP);t.source.data=c;i.close()}
 // whoever sets needsUpdate later means its tiling or its filter, and gets that; three would send the picture once more, and into a packed one that cannot be done
 settle(t){const d=this.up._textures.get(t),left=t.image;let v=t.version;Object.defineProperty(t,'version',{configurable:true,get:()=>v,set:n=>{if(t.image!==left)console.warn('This picture lies packed on the card and keeps what it shows: '+(t.name||'no name')+' (gpu/stock.js)');v=n;d.version=n}})}
 async tex(url,srgb){const t=await super.tex(url,srgb);if(url!=='tex/blue.png')await this.send(t);return t}
 async fit(g){await super.fit(g);const s=new Set();g.scene.traverse(m=>{if(m.isMesh)for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])if(m.material[k]?.image)s.add(m.material[k])});await Promise.all([...s].map(t=>this.send(t,true)));return g}
}
