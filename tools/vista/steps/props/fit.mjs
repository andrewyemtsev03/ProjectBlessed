/* Where the pieces of the Drowned Steps go and how they are stretched: for tools/vista/shore/props/thin.mjs, run with PLACE=steps (see there and the shore's fit.mjs for the words).
   PLACE=steps HERO_MODULES=<folder with node_modules> node --max-old-space-size=6000 tools/vista/shore/props/thin.mjs <raw folder> <name> */
// one flight of the great stair: fifteen steps of 17.5 cm, each 42 cm deep, nine metres wide. Foot of its lowest riser at z 0, it climbs toward -z; the floor before it at 0, its highest tread at 2.625
export const FLIGHT={steps:15,rise:.175,run:.42,width:9};
const F=FLIGHT,top=F.steps*F.rise,deep=(F.steps-1)*F.run;
export const PIECES={
 /* cut out of the sculpt of the temple's stair (tools/vista/shore, raw/stair), between its two flanks: fourteen treads and as much of its landing as makes a fifteenth */
 flight:{want:26000,err:.0011,size:3072,rough:1024,tint:[1,1,1],cut:(x,y,z)=>Math.abs(z)<.3835&&x>-.277&&y>-.179&&/* what is left of its flanks stood up like fins beside the lowest steps */!(Math.abs(z)>.366&&(y+.1789)*top/.3299>(Math.min(F.steps,Math.floor((.470-x)*deep/.696/F.run+.15)+1))*F.rise+.05),to:(x,y,z)=>[-z*F.width/2/.3835,(y+.1789)*top/.3299,x>-.226?(x-.470)*deep/.696:-deep-(-.226-x)*F.run/.051]},
 // the two carved walls, drawn and carved out of their paintings (frieze.py): seven metres and a half of men who haul a stone, seven metres of those who carry their lamps down the stair and under the waves
 frieze:{want:34000,err:.0010,size:2048,rough:1024,tint:[1,1,1],of:(x,y,z)=>x>50?'down':'haul',parts:{haul:(x,y,z)=>[x,y,z],down:(x,y,z)=>[x-100,y,z]}},
 // the mouth of the Last Step: a ring of black glass, ten metres by seven and a half, its hole 6.6 x 4.2 m at the crest, a shaft of three metres under it. A hand outside its crest it is bent down, half a metre on the way out: so it goes under the sand all round in one clean line, and none of its flutes cuts through it farther out
 laststep:{want:15000,err:.0009,size:2048,rough:1024,tint:[1,1,1],to:(x,y,z)=>{const t=Math.min(1,Math.max(0,(Math.hypot(x/3.3,z/2.1)-1.04)/.42));return[x,y-.5*t*t*(3-2*t),z]}},
};
