/* Where the pieces of the Drowned Steps go and how they are stretched: for tools/vista/shore/props/thin.mjs, run with PLACE=steps (see there and the shore's fit.mjs for the words).
   PLACE=steps HERO_MODULES=<folder with node_modules> node --max-old-space-size=6000 tools/vista/shore/props/thin.mjs <raw folder> <name> */
// one flight of the great stair: fifteen steps of 17.5 cm, each 42 cm deep, nine metres wide. Foot of its lowest riser at z 0, it climbs toward -z; the floor before it at 0, its highest tread at 2.625
export const FLIGHT={steps:15,rise:.175,run:.42,width:9};
const F=FLIGHT,top=F.steps*F.rise,deep=(F.steps-1)*F.run;
export const PIECES={
 /* cut out of the sculpt of the temple's stair (tools/vista/shore, raw/stair), between its two flanks: fourteen treads and as much of its landing as makes a fifteenth */
 flight:{want:26000,err:.0011,size:3072,rough:1024,tint:[1,1,1],cut:(x,y,z)=>Math.abs(z)<.3835&&x>-.277&&y>-.179&&/* what is left of its flanks stood up like fins beside the lowest steps */!(Math.abs(z)>.366&&(y+.1789)*top/.3299>(Math.min(F.steps,Math.floor((.470-x)*deep/.696/F.run+.15)+1))*F.rise+.05),to:(x,y,z)=>[-z*F.width/2/.3835,(y+.1789)*top/.3299,x>-.226?(x-.470)*deep/.696:-deep-(-.226-x)*F.run/.051]},
 /* NOT HERE ANY MORE: the two carved walls (frieze.glb: haul, 7.6 m, and down, 7.0 m, both 3 m high; x to the right, y up from the foot of the plinth, the front along +z, its field at z 0) and the mouth of the Last Step (laststep.glb: its hole 6.6 x 4.2 m at the crest; x east, z south).
    They were pressed out of their paintings here once. Now tools/vista/green/steps.py and steps_mouth.py carve them and steps.mjs there packs them, to the same axes, places and sizes */
};
