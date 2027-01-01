/* THE GROUPS OF PLANTS the build sheet speaks of (stretches.json: groups, stands), as a gardener sets them. Each is laid by hand in two or three ways; which one a spot gets, and whether it is mirrored, follows from where it lies, so it never changes by itself. A spot can also say so: see `groups` in carved-road.js.
   Written as the player sees them: [kind, u, v, {how}], metres from the group's middle, u to the right in the picture, v up the picture (south-west, away from the eye). So what is low stands at small v, before what is high, and nothing hides what is behind it.
   Kinds and {how}: grow.js. Nothing leaves the circle the sheet keeps free for its group (stand_radius) */
import {dice} from './grow.js';
export const GROUPS={
 /* two old trees with fern at their feet; their crowns hang above the eye, in the picture are trunk, roots and shade */
 canopy:[
  [['jungle',-3.4,1.8,{s:1.12}],['jungle',3.9,3.6,{s:1}],['broad',-6.3,3.6,{h:2.1,r:1.1}],['broad',-.3,4.6,{h:1.9,r:1.1}],['broad',6.9,4.2,{h:1.8,r:1}],['broad',-6.7,.2,{h:1.1,r:.85}],['broad',1.0,2.4,{h:1.2,r:.85}],['broad',7.0,1.2,{h:1.2,r:.9}],['fern',-5.0,-1.3,{s:1.15}],['fern',-2.9,-1.9,{s:1.25}],['fern',-1.1,-.8,{s:1}],['fern',1.6,.2,{s:1.1}],['fern',3.5,.2,{s:1.2}],['fern',5.4,-.3,{s:1}],['fern',-.4,-3.3,{s:.8}],['fern',-4.4,-3.6,{s:.75}],['umbrella',-1.3,1.0,{s:1.15}],['umbrella',5.8,1.9,{s:1}]],
  [['jungle',-.6,3.2,{s:1.18}],['jungle',5.2,-.4,{s:.92}],['broad',-4.2,5.0,{h:2.2,r:1.2}],['broad',-4.9,2.1,{h:1.5,r:1}],['broad',2.6,5.4,{h:2,r:1.1}],['broad',6.9,3.2,{h:1.7,r:1}],['broad',2.3,1.4,{h:1.1,r:.8}],['broad',-6.9,3.4,{h:1.2,r:.9}],['fern',-2.9,.2,{s:1.25}],['fern',-1.1,-.3,{s:1.1}],['fern',.9,-.3,{s:1}],['fern',3.4,-2.6,{s:1.2}],['fern',5.3,-3.2,{s:1.05}],['fern',7.1,-2.1,{s:.95}],['fern',-5.3,-.3,{s:.9}],['fern',1.7,-2.3,{s:.75}],['umbrella',-3.3,-1.4,{s:.95}],['umbrella',2.9,-.6,{s:1}]],
  [['jungle',-4.8,-.6,{s:.98}],['jungle',2.1,2.6,{s:1.15}],['broad',-1.4,4.2,{h:2.1,r:1.15}],['broad',-6.6,2.3,{h:1.8,r:1}],['broad',5.5,4.3,{h:2.1,r:1.15}],['broad',6.3,1.5,{h:1.3,r:.9}],['broad',-1.6,1.4,{h:1.2,r:.85}],['broad',-3.9,5.6,{h:1.4,r:1}],['fern',-6.6,-2.3,{s:1.1}],['fern',-4.5,-3.4,{s:1.2}],['fern',-2.6,-2.3,{s:1}],['fern',.2,-.3,{s:1.2}],['fern',2.3,-.9,{s:1.1}],['fern',4.4,-.4,{s:1.2}],['fern',-.9,-2.9,{s:.75}],['fern',6.3,-1.1,{s:.8}],['umbrella',-2.2,-.4,{s:1.1}],['umbrella',3.9,1.0,{s:1}]]],
 /* tree ferns over fern */
 fernbank:[
  [['treefern',-2.3,1.6,{s:1.2}],['treefern',1.7,2.7,{s:1.05}],['treefern',3.1,-.1,{s:.9,h:2}],['fern',-4.3,1.0,{s:1}],['fern',-3.7,-.9,{s:1.2}],['fern',-1.7,-.8,{s:1.1}],['fern',.2,.3,{s:1.2}],['fern',1.3,-1.7,{s:.95}],['fern',-.5,-2.5,{s:.8}],['fern',4.8,1.4,{s:1}],['fern',3.9,-2.2,{s:.8}],['fern',-.2,4.1,{s:1.1}],['fern',-3.1,3.8,{s:1}],['umbrella',-2.7,-2.4,{s:.9}],['umbrella',.9,1.3,{s:1.15}],['umbrella',4.6,-.7,{s:.95}],['umbrella',-4.9,2.6,{s:1}]],
  [['treefern',.3,2.3,{s:1.25}],['treefern',-3.2,.7,{s:1}],['treefern',3.7,1.5,{s:.95,h:2.3}],['fern',-1.3,.1,{s:1.2}],['fern',-2.9,-1.6,{s:1}],['fern',-.3,-1.7,{s:1.05}],['fern',1.6,-.3,{s:1.2}],['fern',2.9,-1.6,{s:.9}],['fern',4.9,.1,{s:1}],['fern',-4.9,-.5,{s:.9}],['fern',-4.4,2.7,{s:1.1}],['fern',2.0,3.9,{s:1}],['fern',-1.7,-3.1,{s:.7}],['umbrella',-1.5,3.6,{s:1.1}],['umbrella',2.3,1.1,{s:1.05}],['umbrella',1.0,-2.9,{s:.8}],['umbrella',5.0,2.6,{s:1}]]],
 /* a dense screen */
 hedge:[
  [['treefern',-4.2,2.9,{s:1.1}],['treefern',.3,3.5,{s:1.2}],['treefern',4.5,2.6,{s:1}],['broad',-5.8,1.2,{h:2.2,r:1.2}],['broad',-4.0,.6,{h:1.9,r:1.1}],['broad',-2.1,1.1,{h:2.3,r:1.2}],['broad',-.1,.7,{h:1.9,r:1.1}],['broad',1.9,1.2,{h:2.2,r:1.2}],['broad',3.9,.6,{h:1.8,r:1.1}],['broad',5.8,1.1,{h:2.1,r:1.1}],['broad',-4.9,-1.0,{h:1.1,r:.9}],['broad',-2.5,-.9,{h:1.2,r:.9}],['broad',.5,-1.1,{h:1.1,r:.85}],['broad',3.0,-1.0,{h:1.2,r:.9}],['broad',5.1,-.9,{h:1,r:.85}]]],
 /* three cycads, sago, two stones: the ornament of a bright place */
 cycads:[
  [['cycad',-1.9,1.2,{s:1.15}],['cycad',1.7,1.9,{s:1}],['cycad',.9,-.9,{s:.85,h:.7}],['sago',-3.3,-.3,{s:1}],['sago',-1.3,-1.7,{s:.9}],['sago',2.9,-.2,{s:.95}],['sago',2.3,-2.3,{s:.7}],['sago',-.1,3.3,{s:1}],['rock',-2.9,-1.9,{s:.75}],['rock',3.5,1.4,{s:.95}]],
  [['cycad',.3,1.6,{s:1.2}],['cycad',-2.7,.3,{s:.9,h:.8}],['cycad',2.9,.4,{s:1}],['sago',-1.1,-1.1,{s:1}],['sago',1.3,-1.2,{s:.9}],['sago',-3.3,-1.7,{s:.7}],['sago',3.9,-1.3,{s:.8}],['sago',-1.9,2.8,{s:1}],['rock',.2,-2.5,{s:.7}],['rock',2.0,2.9,{s:1}]]],
 wet:[
  [['reeds',-1.7,1.1,{s:1.5,r:1}],['reeds',.9,1.9,{s:1.6,r:1.1}],['reeds',2.9,.6,{s:1.3,r:.8}],['reeds',-3.3,-.3,{s:1.2,r:.7}],['reeds',.4,-.6,{s:1.2,r:.7}],['umbrella',-1.7,-1.2,{s:1}],['umbrella',2.1,-1.3,{s:.9}],['umbrella',-3.1,2.1,{s:1.1}],['fern',3.7,-.9,{s:.9}],['fern',.3,-2.3,{s:.8}],['fern',-.5,3.3,{s:1}]]],
 /* nothing higher than a hip */
 lowfern:[
  [['fern',-1.5,.9,{s:.85}],['fern',.5,1.3,{s:.9}],['fern',2.3,.4,{s:.8}],['fern',-2.9,-.3,{s:.75}],['fern',-.7,-.7,{s:.8}],['fern',1.3,-1.0,{s:.75}],['fern',-1.7,-2.0,{s:.65}],['umbrella',-.5,2.4,{s:.75}],['umbrella',3.5,1.5,{s:.7}],['sago',3.1,-1.3,{s:.75}]],
  [['fern',0,.3,{s:.95}],['fern',-1.9,1.3,{s:.8}],['fern',1.8,1.5,{s:.85}],['fern',1.5,-.8,{s:.8}],['fern',-1.4,-.9,{s:.75}],['fern',3.4,.3,{s:.7}],['fern',-3.3,0,{s:.7}],['umbrella',.1,2.3,{s:.8}],['umbrella',-2.7,-1.7,{s:.65}],['sago',.5,-2.2,{s:.7}]]]};
const H=Math.SQRT1_2;
/* the lines of a group set at x z of the plan, in the same form as those of a dressed stretch. how: like 0, 1, 2 which of its ways, turn 1 or -1 not mirrored or mirrored, s how large, without: kinds left out */
export function group(kind,x,z,how={}){const W=GROUPS[kind];if(!W)return[];const R=dice(Math.round(x)*7919+Math.round(z)*104729),L=W[how.like??Math.floor(R()*W.length)],q=how.turn??(R()<.5?-1:1),k=how.s??1;return L.filter(t=>!how.without?.includes(t[0])).map(([id,u,v,o])=>{const a=u*q*k+(R()-.5)*.5,b=v*k+(R()-.5)*.5;return[id,'at',x-(a+b)*H,z+(b-a)*H,{...o,s:(o.s??1)*k*(.94+R()*.12)}]})}
