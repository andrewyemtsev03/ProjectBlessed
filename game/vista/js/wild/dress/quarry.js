/* THE FLOOR OF THE CARVERS' YARD AS IT WAS WORKED, by hand, in metres across and along the two grooves of the sledge: b: across them, + to the right as the player sees it; a: along them, + up the picture. gpu/wild/hewn.js paints it, carvers-yard.js sets on it what stands. No three in here.
   Blocks were taken out beside the grooves, so that they had to be rolled a few steps only: six to seven metres by three, as the dressed ones are, with a hand of rock left standing between two beds. Nothing of it lies higher or lower for whoever walks there */
const H=Math.SQRT1_2;export const AT=[-308,1856];
/* the grooves run from U(8.6,18) to U(-10.4,-15.5) (carvers-yard.js: U) */const L=Math.hypot(19,33.5),c=19/L,s=33.5/L;
/* from across and along to the player's right and up, and to the plan */
export const R=(b,a)=>[b*s+a*c,-b*c+a*s],plan=(b,a)=>{const [u,v]=R(b,a);return[AT[0]-(u+v)*H,AT[1]+(v-u)*H]};
/* along, as a way in the plan */export const AXIS=[-(c+s)*H,(s-c)*H];
/* which way along is, as a picture's angle: degrees to the right of straight up */export const LEAN=Math.atan2(c,s)*57.29578;
/* none painted: the kit's rock_track lies there (carvers-yard.js). A number is the middle of one, metres across */export const GROOVES=[];
/* THE BEDS: [b from, to, a from, to, how deep it is drawn, metres]. The great opening right of the grooves, in steps. What is left of them, the wedge holes and the drawn blocks are models of the kit (cut_bed, wedge_line, mason_marks) */
export const BEDS=[[4.5,7.9,-17.6,-11.0,.20],[4.5,7.9,-10.7,-4.2,.13],[4.5,7.9,-3.9,2.6,.07],[8.2,11.6,-14.4,-7.8,.27],[8.2,11.6,-7.5,-1.0,.17],[11.9,18.3,-11.0,-5.8,.31],[11.9,18.2,-14.4,-11.3,.16],[8.2,11.6,-.7,2.3,.06],/* round the block that still hangs in the floor, at the left rim */[-20.4,-16.8,-18.8,-12.4,.28]];
/* ROWS OF WEDGE HOLES, one every 30 cm: [b, a, b, a] */
export const ROWS=[[12.0,-15.4,17.4,-15.4]];
/* LINES CHISELLED: the long straight one they all go by */
export const LINES=[[3.75,-19,3.75,13]];
