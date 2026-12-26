// Loads what js/assets.js loads, with less waiting: pictures go to the graphics card the moment they are unpacked instead of all at once with the first frame, the hero is fetched along with the shrine,
// and what this renderer has no use for (the baked light and the sky of the WebGL version) is not fetched at all.
import {Assets} from '../js/assets.js';
export class Stock extends Assets{
 constructor(view,small,max,renderer){super(view,small,max);this.up=renderer;this.wait=[];const url=f=>new URL('../assets/'+f,import.meta.url).href;
  /* the same names under which js/hero.js will ask for them */this.once('ghero',()=>this.g.loadAsync(url('hero/hero.glb')).then(g=>this.fit(g)));this.once('gassets/shrine/props/torch.glb',()=>this.g.loadAsync(url('shrine/props/torch.glb')).then(g=>this.fit(g)));}
 async bounce(){return null}
 async sky(){return null}
 send(t){if(!t?.image||this.wait.includes(t))return;this.wait.push(t);if(this.wait.length===1)this.pump();}
 pump(){setTimeout(()=>{const t0=performance.now();while(this.wait.length&&performance.now()-t0<14){try{this.up.initTexture(this.wait[0])}catch(e){console.error(e)}this.wait.shift();}if(this.wait.length)this.pump();})}
 async tex(url,srgb){const t=await super.tex(url,srgb);if(url!=='tex/blue.png')this.send(t);return t}
 async fit(g){await super.fit(g);g.scene.traverse(m=>{if(m.isMesh)for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])this.send(m.material[k])});return g}
}
