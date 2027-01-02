// THE RING OF GREY STONES, until the Fern Steps' own is there for it: the Night Hunter's glade (place-sundial-glade.js) with boulders in a wide ring, and one place in it that is empty: there it lies, and is the green one. Ten in the morning. Only for ?enemy=sloth (fight-foes.js). What it needs in the open world stands in roam-sloth.js
import {build as glade} from './place-sundial-glade.js';
const G='assets/world/green/',dry={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false};
/* x, z, turned, how large. Eight heaps about nine metres from its bed; towards the eye they are low */
const RING=[['falls_boulders',-7.9,-10.6,.5,.95],['falls_boulders',-2.9,-14.2,2.0,.9],['falls_boulders',3.9,-14.4,4.4,1.0],['falls_boulders',8.6,-10.4,5.6,.92],['falls_boulders',-10.2,-4.4,1.3,.85],['falls_boulders',10.6,-3.6,3.1,.85],['falls_boulders',-10.4,2.2,4.0,.7],['falls_boulders',10.2,3.0,.9,.7]],SOLID={falls_boulders:2.1};
export async function build(o){const names=[...new Set(RING.map(q=>q[0]))],[P,...L]=await Promise.all([glade(o),...names.map(n=>o.assets.glb(G+n+'/'+n+'.glb',{...dry,vary:.2}))]),at=Object.fromEntries(names.map((n,i)=>[n,L[i]]));
 for(const [n,x,z,a,s] of RING){const g=at[n].clone();g.position.set(x,0,z);g.rotation.y=a;g.scale.setScalar(s);g.traverse(m=>{if(m.isMesh)m.name='ring '+n});g.updateMatrixWorld(true);P.root.add(g);P.solids.push([x,z,SOLID[n]*s])}return P}
