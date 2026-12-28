// The face of either head of the two-headed serpent: which numbers move it, and six states made of them. Plain numbers, no three.js. What a number does to flesh and bone is wgsl/serpent-face.wgsl; js/serpent.js says when.
//   One object a head goes along to the skin:  skin.pose(spine, {..., face: [ice, fire]})  with any of the names below. What is left out is at rest; without a face the skin makes do with jaw, lid, throat and slit as before.
//   import {rest,mixed,STATES} from './serpent-face.js';   const f = rest();   f.brow = .6;   mixed(f, STATES.hunting, .3)  goes three tenths of the way there
// She is an animal: nothing here smiles, frowns or pleads. A viper has no brows to speak with; its brow scales sink over the eye, and that is all they do.
/* name: [least, at rest, most]. At rest is the approved head, to the last scale */
export const FACE={
 lid:[-1,0,1],/* upper lid: torn wide open, at rest, shut */
 under:[-1,0,1],/* lower lid, the same */
 brow:[0,0,1],/* the scales over the eye sink down and forward across it */
 squeeze:[0,0,1],/* all the flesh round the eye bunches up: a flinch */
 pupil:[0,.42,1],/* the slit: a thread before fire, nearly round in the dark */
 gape:[0,0,1],/* wider than the sculpted mouth (jaw 1): the lower jaw drops half as far again and more, the snout goes up */
 lip:[0,0,1],/* the upper lip drawn up and back off the teeth, the lower one rolled down */
 spread:[0,0,1],/* the bones of the jaw swing out: the back of the head grows broad and flat. The one that shows from afar */
 skew:[-1,0,1],/* one half of the lower jaw walks before the other */
 nostril:[-1,0,1],/* pinched .. flared */
 muscle:[0,0,1],/* the muscles that shut the jaw stand out hard behind the eye */
 throat:[0,0,1],/* the skin under the jaw fills and hangs */
 swallow:[0,0,1],/* a lump on its way: 0 none, then from the gullet down some eight metres of neck, 1 gone */
 tongue:[0,0,1],/* how far out. It goes through the notch of the lip, the mouth may be shut */
 side:[-1,0,1],/* where it tastes: to her left .. right */
 rise:[-1,0,1],/* and down .. up */
 fork:[0,.35,1],/* how far its two tips stand apart */
 slack:[0,0,1]/* no life in it: jaw to one side, skin hangs, lids half down */};
export const NAMES=Object.keys(FACE),rest=()=>Object.fromEntries(NAMES.map(n=>[n,FACE[n][1]]));
export const mixed=(f,to,k)=>{for(const n of NAMES){const a=f[n]??FACE[n][1],b=to[n]??FACE[n][1];f[n]=a+(b-a)*k}return f};
