/* How big each sculpt of the town is, and how it stands: its own metres, foot at nought, x to the right of whoever looks at its front, its front along +z. Where each goes says js/place-town.js.
   A sculpt is given as it came: its front looks along its +x, its right side (seen by whoever looks at it) along its -z. y0: where its foot lies in those numbers. want: triangles, err: how far off, size: points of its pictures */
const up=(k,y0,ky=k)=>(x,y,z)=>[-z*k,(y-y0)*ky,x*k],metal={metal:1,size:2048,err:.0016,tint:[1,1,1]},house={size:4096,err:.0036,want:25000,tint:[1,1,1]};
export const PIECES={
 'lock-gear':{...metal,want:24000,to:up(1.66,-.471)},'lock-globe':{...metal,want:24000,to:up(1.95,-.490)},'lock-griffin':{...metal,want:30000,to:up(1.92,-.490)},'lock-spire':{...metal,want:24000,to:up(2.4,-.490)},'lock-veiled':{...metal,want:24000,to:up(1.92,-.490)},
 pedestal:{...metal,want:18000,to:up(2.5,-.490)},
 // flatter than it was sculpted
 hub:{...metal,want:16000,to:up(2.75,-.143,2.0)},
 // from the hub to the rim: along z, its middle at nought
 bar:{...metal,want:11000,to:(x,y,z)=>[x*7.2,(y+.051)*4.3,z*6.0]},
 winder:{...metal,want:30000,to:up(13.4,-.224)},
 // the post with the ball at x -1.5, the wall runs to x +1.5
 parapet:{size:2048,err:.0100,want:2000,tint:[1,1,1],to:(x,y,z)=>[-z*3.06,(y+.224)*3.45,x*3.06]},
 'house-timber':{...house,to:up(11.3,-.491)},'house-stone':{...house,to:up(10.4,-.490)},'house-gallery':{...house,to:up(12.2,-.490)},'house-guild':{...house,want:36000,to:up(12.24,-.243)},
 'stall-fruit':{size:2048,err:.0050,want:26000,tint:[1,1,1],to:up(3.7,-.399)},'stall-copper':{size:2048,err:.0050,want:26000,tint:[1,1,1],to:up(3.6,-.462)},
 // hang under the edge of the bridge: y 0 is the ridge of the roof, z 0 the wall towards the street, the face with the balconies looks out over the drop
 'hung-gable':{...house,want:19000,err:.0045,to:(x,y,z)=>[-z*12.6,(y-.40)*12.6,(x+.237)*12.0]},'hung-stone':{...house,want:19000,err:.0045,to:(x,y,z)=>[-z*11.1,(y-.40)*11.6,(x+.175)*14.2]},
 // it came turned by ten and a half degrees
 'gate-tower':{...house,want:36000,err:.0030,to:(x,y,z)=>{const c=.98325,s=.18224,X=x*c-z*s,Z=x*s+z*c;return[-(Z-.006)*14,(y+.491)*16.3,(X-.019)*14]}},
 well:{size:2048,err:.0030,want:20000,tint:[1,1,1],to:up(3.5,-.382)},
 // the foot of the post at nought, the lantern hangs towards +x
 lamp:{size:2048,err:.0040,want:6000,tint:[1,1,1],to:(x,y,z)=>[-(z-.12)*3.5,(y+.490)*3.5,x*3.5]},
 // its shafts along +z
 cart:{size:2048,err:.0060,want:13000,tint:[1,1,1],to:up(3.1,-.241)},goods:{size:2048,err:.0070,want:10000,tint:[1,1,1],to:up(2.5,-.242)},
 // the Rest Place's hearth, 1.8 m across
 hearth:{size:2048,err:.0060,want:13000,tint:[1,1,1],to:up(1.84,-.144)},
 // keel up on two trestles, along z
 boat:{size:2048,err:.0110,want:20000,tint:[1,1,1],to:(x,y,z)=>[x*4.1,(y+.229)*3.6,z*4.1]},
 // THE SMITHY: the hall on the footprint of the other three; the forge with the middle of its coals at nought, its bellows to the right; the anvil with a link half closed on it
 smithy:{...house,want:32000,to:up(12.24,-.210,14)},forge:{size:2048,err:.0050,want:15000,tint:[1,1,1],to:(x,y,z)=>[-(z-.145)*3.4,(y+.146)*3.4,x*4.1]},anvil:{size:2048,err:.0050,want:10000,tint:[1,1,1],to:up(2.2,-.254)},
 // THE LANTERN ARM. The sledge runs along +z
 'cairn-lamp':{size:2048,err:.0180,want:5000,tint:[1,1,1],to:up(1.64,-.491)},'stall-furs':{size:2048,err:.0120,want:24000,tint:[1,1,1],to:up(3.5,-.435)},'wood-stack':{size:2048,err:.0220,want:9000,tint:[1,1,1],to:up(2.55,-.202)},sledge:{size:2048,err:.0060,want:13000,tint:[1,1,1],to:up(2.86,-.145)},'snow-spruce':{size:2048,err:.0250,want:9000,tint:[1,1,1],to:up(7.2,-.487)},
 // THE CRANE HOUSE: the hall with its treadwheel, on the footprint of the other three. Its crane: the post at nought, the jib along +z
 'crane-house':{...house,want:34000,err:.0060,to:up(12.24,-.236,14)},crane:{size:2048,err:.0060,want:16000,tint:[1,1,1],to:(x,y,z)=>[-x*12,(y+.245)*14,(.211-z)*12]},
 // THE HARVEST ARM. The mill without its sails: the middle of the tower at nought, the end of its axle at y 9.2, z 3.6
 mill:{...house,want:22000,err:.0050,to:(x,y,z)=>[-z*11,(y+.491)*11,(x+.047)*11]},grain:{size:2048,err:.0080,want:11000,tint:[1,1,1],to:up(2.5,-.228)},'stall-bread':{size:2048,err:.0080,want:24000,tint:[1,1,1],to:up(3.7,-.414)},oven:{size:2048,err:.0060,want:13000,tint:[1,1,1],to:up(2.4,-.463)}};
