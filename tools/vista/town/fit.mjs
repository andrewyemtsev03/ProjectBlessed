/* How big each sculpt of the town is, and how it stands: its own metres, foot at nought, x to the right of whoever looks at its front, its front along +z. Where each goes says js/place-town.js.
   A sculpt is given as it came: its front looks along its +x, its right side (seen by whoever looks at it) along its -z. y0: where its foot lies in those numbers. want: triangles, err: how far off, size: points of its pictures */
const up=(k,y0,ky=k)=>(x,y,z)=>[-z*k,(y-y0)*ky,x*k],metal={metal:1,size:2048,err:.0016,tint:[1,1,1]},house={size:4096,err:.0022,want:34000,tint:[1,1,1]};
export const PIECES={
 'lock-gear':{...metal,want:24000,to:up(1.66,-.471)},'lock-globe':{...metal,want:24000,to:up(1.95,-.490)},'lock-griffin':{...metal,want:30000,to:up(1.92,-.490)},'lock-spire':{...metal,want:24000,to:up(2.4,-.490)},'lock-veiled':{...metal,want:24000,to:up(1.92,-.490)},
 pedestal:{...metal,want:18000,to:up(2.5,-.490)},
 // flatter than it was sculpted
 hub:{...metal,want:16000,to:up(2.75,-.143,2.0)},
 // from the hub to the rim: along z, its middle at nought
 bar:{...metal,want:11000,to:(x,y,z)=>[x*7.2,(y+.051)*4.3,z*6.0]},
 winder:{...metal,want:30000,to:up(13.4,-.224)},
 // the post with the ball at x -1.5, the wall runs to x +1.5
 parapet:{size:2048,err:.0030,want:5200,tint:[1,1,1],to:(x,y,z)=>[-z*3.06,(y+.224)*3.45,x*3.06]},
 'house-timber':{...house,to:up(11.3,-.491)},'house-stone':{...house,to:up(10.4,-.490)},'house-gallery':{...house,to:up(12.2,-.490)},'house-guild':{...house,want:42000,to:up(12.24,-.243)},'house-low':{...house,want:24000,err:.0045,to:up(6.3,-.367)},
 'stall-fruit':{size:2048,err:.0050,want:26000,tint:[1,1,1],to:up(3.7,-.399)},'stall-copper':{size:2048,err:.0050,want:26000,tint:[1,1,1],to:up(3.6,-.462)}};
