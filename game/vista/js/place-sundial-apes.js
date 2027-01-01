// THE BOUGH APES' TRIAL GROUND, until the Carved Road has them: the pavement of the sundial with its hour, air and sand, and two tall tree ferns of the green kit that they climb and drop from. Only for ?enemy=apes (fight-foes.js).
// WHAT THEY NEED IN THE OPEN WORLD stands in js/roam-ape.js, on top
import {build as sundial} from './place-sundial.js';
const G='assets/world/green/',dry={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false};
// where the trunks stand, and how each is turned. js/roam-places.js (apes: trees) says the same places to the pack
const TREES=[['treefern-12',-3.4,-6.4,0,1],['treefern-12',4.8,-9.2,Math.PI,1]],LEAF=[['moss_grass',-3.9,-6.0,.4,.9],['moss_grass',-2.9,-6.9,2.1,.8],['moss_grass',-3.5,-7.1,4,.9],['cycad-2',-4.7,-7.6,.7,.8],['moss_grass',5.3,-9.6,.9,.9],['moss_grass',4.3,-9.7,2.6,.8],['moss_grass',4.9,-8.6,5,.8],['cycad-2',6.3,-10.2,2.1,.8]];
export async function build(o){const Q=o.assets,names=[...new Set([...TREES,...LEAF].map(q=>q[0]))],[P,...L]=await Promise.all([sundial(o),...names.map(n=>Q.glb(G+n+'/'+n+'.glb',{...dry,vary:.12,foliage:.6,rough:.8}))]),at=Object.fromEntries(names.map((n,i)=>[n,L[i]]));
 for(const [n,x,z,a,s] of[...TREES,...LEAF]){const g=at[n].clone();g.position.set(x,0,z);g.rotation.y=a;g.scale.setScalar(s);g.traverse(m=>{if(m.isMesh)m.name='apes '+n});g.updateMatrixWorld(true);P.root.add(g)}for(const [,x,z] of TREES)P.solids.push([x,z,.45]);
 const B=P.sunbox.near;B.max[1]=Math.max(B.max[1],12);return P}
