// How his new cloth and iron take the weather, for the preview only. When this goes into the game, the three lines of WEAR belong into the table of materials in js/hero.js (constructor, "meshes"), and this file goes.
import {fromGLTF as wear} from '../../../gpu/material.js';
// cloth: wool gives back a little of its own red and no white shine. hang: on the cape snow only holds where it can lie, not on every fold the wind lifts. detail: the fine weave js/hero.js gives hero_cloth already ({...wv,scale:K*7})
const WOOL={doubleSided:true,porous:.45,film:.2,vary:.16,cloth:.35,foliage:0,bump:1.15};
const WEAR={hero_weave:{...WOOL,snow:.20},hero_cape:{...WOOL,snow:.20,hang:true},hero_forged:{snow:.16,porous:0,film:0,vary:.12,bump:1.1}};
let weave=null;
export const fromGLTF=(m,o={})=>{if(o.detail?.map)weave=o.detail.map;const w=WEAR[m.name];return wear(m,w?{...o,...w,...(w.cloth&&weave?{detail:{map:weave,strength:.30,scale:o.scale*7}}:{})}:o)};
