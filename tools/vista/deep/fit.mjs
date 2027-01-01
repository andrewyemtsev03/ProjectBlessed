/* Where the corners of each sculpt of the two dungeons go. Metres, Y up, the ground at 0, the middle of its foot at nought; its front along +z, toward the eye; x to the right of whoever looks at it. A sculpt is given as it came: front along its +x, its right side along its -z.
   want triangles, err how far the thin shape may be off, size of the pictures, tint (linear), matt the least roughness: see thin.mjs */
/* THE CUT WALL. Four sculpts, one outline: their ledges lie at 1.85, 3.5, 5.25 and 7 m, their faces at z 2.2, 1.65, 1.05 and .45, so that any stands beside any. y: where the ledges of the sculpt are; x: where its faces are, from the top one to the lowest. What lies more than 1.3 m behind the top face is never seen and is left out */
const line=(at,to)=>v=>{let i=1;while(i<at.length-1&&v>at[i])i++;return to[i-1]+(v-at[i-1])*(to[i]-to[i-1])/(at[i]-at[i-1])},LEDGE=[-.06,1.85,3.5,5.25,7.0],FACE=[.45,1.05,1.65,2.2],wall=(y,x,q={})=>{const Y=line(y,LEDGE),X=line(x,FACE);return{want:15000,err:.0035,size:3072,tint:[.96,.96,.97],drop:(a,b,c)=>X(a)<-.85,to:(a,b,c)=>[-c*8.24,Y(b),X(a)],...q}};
// THE CARRIERS go down to the right, as he does: sculpted walking to the left, so they are turned over. fall: as steep as the Dry Stair, 16 m on 30
const FALL=16/30,KERB=.1281;
export const PIECES={
 cut_wall:wall([-.477,-.235,-.010,.215,.455],[-.13,.015,.22,.34],{raw:'deep_wall'}),
 cut_wall_b:wall([-.422,-.085,.070,.225,.405],[-.20,-.10,.0,.235],{raw:'deep_wall_b'}),
 cut_wall_slit:wall([-.455,-.230,-.025,.195,.445],[-.095,.015,.12,.235],{raw:'deep_wall_slit'}),
 cut_wall_end:wall([-.436,-.185,.018,.208,.425],[-.01,.115,.24,.364],{raw:'deep_wall_end',want:17000}),
 road_kerb:{raw:'deep_kerb',want:2600,err:.0035,size:1024,tint:[1.04,1.03,1.02],drop:(x,y,z)=>z<-.26,to:(x,y,z)=>[-(z-KERB)*4.18,(y+.0617)*4.55-.06,x*3.45]},
 road_kerb_end:{raw:'deep_kerb',want:1400,err:.0035,size:1024,tint:[1.04,1.03,1.02],drop:(x,y,z)=>z>-.26,to:(x,y,z)=>[-(z+.3897)*4.1,(y+.0617)*4.55-.06,x*3.45]},
 // the floor of the gap at the height of the road; three steps down and out, toward the eye
 road_kerb_steps:{raw:'deep_steps',want:5200,err:.0035,size:2048,tint:[1.04,1.03,1.02],to:(x,y,z)=>[-z*3.1,(y-.053)*7,(x+.095)*3.2]},
 wall_walkers:{raw:'deep_walkers',want:12000,err:.0028,size:2048,tint:[1.02,1.02,1.02],drop:(x,y,z)=>x<-.004,to:(x,y,z)=>{const X=z*6.16;return[X,(y+.1075)*5.1-FALL*X,(x+.004)*4]}},
 wall_walkers_back:{raw:'deep_walkers_back',want:12000,err:.0028,size:2048,tint:[1.02,1.02,1.02],to:(x,y,z)=>{const X=z*6.16;return[X,(y+.1049)*5.1-FALL*X,(x+.044)*4.5]}},
 windlass:{raw:'deep_windlass',want:11000,err:.003,size:2048,tint:[.95,.95,.95],to:(x,y,z)=>[-z*4.08,(y+.207)*3.05-.05,x*4.08]},
 rope_drum:{raw:'deep_drum',want:15000,err:.006,flags:['Prune'],size:2048,tint:[.95,.95,.95],to:(x,y,z)=>[-z*3.3,(y+.225)*4.6-.05,x*4.6]},
 // lying a little askew, its far side higher, so that the eye sees into it
 shell_window:{raw:'deep_shell',want:24000,err:.0045,size:3072,tint:[.98,1,.99],to:(x,y,z)=>{const Z=x*5.1;return[-z*5.1,(y+.049)*7.6-.06-(Z-2.5)*.085,Z]}}};
