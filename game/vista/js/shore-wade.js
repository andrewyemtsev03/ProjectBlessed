/* WADING SLOWS HIM: a rule of the Lost Shore, and its numbers stand here and nowhere else.
   slow   by so much of his pace, once the water reaches his knee. 0: the sea does not hold him at all
   foam   so many metres deep nothing is felt yet: wet sand, foam, the thin end of a wave
   knee   as deep as his knee. Between the two it grows with the depth, and beyond it goes on the same way; the deepest place where he still finds ground is .59 m (js/shore-ground.js: W), that is 18 percent
   edge   over the last so many metres before it gets too deep for him the sea takes away more and more of his way outward, and in the end all of it: along the edge and back he goes as he likes. 0: he runs against a border nobody sees
   It takes from every step he makes himself, walking, sprinting and while he strikes. A roll and a lunge reach as far as on dry sand: what saves him is not made shorter without the owner's word. No animal is held by it.
   gpu/shore.js lays it over the fight as soon as that can be played, whichever way he came here (?place=shore, ?roam=shore) */
export const WADE={slow:.15,foam:.10,knee:.50,edge:1.2};
// what is left of his pace in water so deep
export const pace=(d,R=WADE)=>1-R.slow*Math.max(0,d-R.foam)/(R.knee-R.foam);
/* depth(x,z) of the water, room(x,z) metres he can still walk there, both of the place */export const wade=(F,depth,room)=>{const go=F.hero1.bind(F),{slow,edge}=WADE,E=.3;F.hero1=(dt,ix,iz)=>{const {x,z}=F.pos,d=depth(x,z),k=F.wades=slow?pace(d):1;if(edge&&d>.25){const w=room(x,z);if(w<edge){/* inland, away from the deep */const gx=room(x+E,z)-room(x-E,z),gz=room(x,z+E)-room(x,z-E),l=Math.hypot(gx,gz);if(l>.05){const hold=Math.max(0,-(ix*gx+iz*gz)/l)*(1-Math.max(0,w)/edge);ix+=gx/l*hold;iz+=gz/l*hold}}}go(dt,ix*k,iz*k)}};
