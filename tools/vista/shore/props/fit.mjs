/* Where the temple's sculpts go and how they are stretched to the plan. Local metres of the temple: X to the right of whoever looks at the gate, Y up from the sand before the lowest step, Z out of the gate toward him (minus the plan's u).
   A sculpt is given as it came: its front looks along its +x, its right side (his right, looking at it) along its -z. */
import {TEMPLE as T} from '../plan.mjs';
const top=T.steps*T.rise,deep=(T.steps-1)*T.run,land=deep+T.landing,side=(z,a0,a1,w0,w1)=>{const a=Math.abs(z),s=Math.sign(z);return-s*(a<=a0?a*w0/a0:w0+(a-a0)*(w1-w0)/(a1-a0))};
export const PIECES={
 // the lowest riser of the sculpt is higher than the others: it goes that much deeper into the sand. Fourteen treads of 5 hundredths, then the landing, that reaches under the gate
 stair:{want:90000,err:.0016,size:4096,tint:[1,1,1],to:(x,y,z)=>[side(z,.384,.468,T.width/2,T.width/2+T.flank),(y+.1789)*top/.3299,x>-.226?-(.470-x)*deep/.696:-deep-(-.226-x)*(T.landing+.35)/.2645]},
 gate:{want:170000,err:.0012,size:4096,tint:[1.16,1.17,1.16],to:(x,y,z)=>[-z*10.6,top-.04+(y+.381)*9.6,-land+(x>0?(x-.283)*10:-2.83+x*6.4)]},
 plinth:{want:60000,err:.0016,size:3072,tint:[1.06,1.06,1.05],to:(x,y,z)=>[T.plinth.at[0]-z*7.4,(y+.13)*6.2-.21,-T.plinth.at[1]+x*5.8]},
 statue:{want:130000,err:.0012,size:3072,tint:[.97,.98,1.06],to:(x,y,z)=>[T.plinth.at[0]-z*6.7,1.377-.02+(y+.230)*6.7,-T.plinth.at[1]+x*6.7]},
 // behind the jambs of the gate, its face nine tenths of a metre back; its rim is hidden by them. The print goes a hand and a half deep
 door:{want:50000,err:.0014,size:2048,tint:[.96,.97,1],to:(x,y,z)=>[-z*3.95-.05,top+.20+(y+.489)*4.38,-land-.93+(x-.135)*2.4]},
 // a boulder, 2.6 m wide, its foot at 0, its broken side before: it is used many times over, each turned and grown another way (plants.mjs, R)
 rock:{want:16000,err:.0025,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.65,(y+.166)*2.65,x*2.65]},
 // stands for itself: its foot at 0, the ring its fronds grow from at 1.80 m (js/shore-plants.js), the tip of the cone at 2.55
 trunk:{want:12000,err:.004,size:1024,tint:[.98,1,1.04],to:(x,y,z)=>[x*2.6,(y+.491)*2.6,z*2.6]}};
