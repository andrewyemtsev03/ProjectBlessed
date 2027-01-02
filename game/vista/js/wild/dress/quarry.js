/* THE FLOOR OF THE CARVERS' YARD AS IT WAS WORKED, by hand, in metres across and along the two grooves of the sledge: b: across them, + to the right as the player sees it; a: along them, + up the picture. gpu/wild/hewn.js paints it, carvers-yard.js sets on it what stands. No three in here.
   Blocks were taken out beside the grooves, so that they had to be rolled a few steps only: six to seven metres by three, as the dressed ones are, with a hand of rock left standing between two beds. Nothing of it lies higher or lower for whoever walks there */
const H=Math.SQRT1_2;export const AT=[-308,1856];
/* the grooves run from U(8.6,18) to U(-10.4,-15.5) (carvers-yard.js: U) */const L=Math.hypot(19,33.5),c=19/L,s=33.5/L;
/* from across and along to the player's right and up, and to the plan */
export const R=(b,a)=>[b*s+a*c,-b*c+a*s],plan=(b,a)=>{const [u,v]=R(b,a);return[AT[0]-(u+v)*H,AT[1]+(v-u)*H]};
/* along, as a way in the plan */export const AXIS=[-(c+s)*H,(s-c)*H];
/* which way along is, as a picture's angle: degrees to the right of straight up */export const LEAN=Math.atan2(c,s)*57.29578;
/* as far apart as the beams of his sledge (js/foreman.js) */export const GROOVES=[-.96,.96];
/* THE BEDS: [b from, to, a from, to, how deep it is drawn, metres]. Right of the grooves the great opening, in steps; left of them two beds begun later */
export const BEDS=[[4.5,7.9,-17.6,-11.0,.20],[4.5,7.9,-10.7,-4.2,.13],[4.5,7.9,-3.9,2.6,.07],[8.2,11.6,-14.4,-7.8,.27],[8.2,11.6,-7.5,-1.0,.17],[11.9,18.3,-11.0,-5.8,.31],[11.9,18.2,-14.4,-11.3,.16],[8.2,11.6,-.7,2.3,.06],
 [-12.9,-9.5,.6,7.0,.16],[-9.2,-5.8,1.8,8.2,.10],[-9.4,-6.0,-7.6,-1.2,.07]];
/* ROWS OF WEDGE HOLES, one every 30 cm: [b, a, b, a] */
export const ROWS=[[4.5,3.9,11.6,3.9],[12.2,-3.9,17.6,-3.9],[-5.3,2.0,-5.3,8.0],[-13.5,-.1,-9.6,-.1],[12.0,-15.4,17.4,-15.4],[-10.0,-7.6,-10.0,-1.6]];
/* LINES CHISELLED where the next ones are to be cut: two blocks beyond the beds on the right, one on the left, and the long straight one they all go by */
export const LINES=[[5.0,5.0,11.4,5.0],[11.4,5.0,11.4,8.3],[11.4,8.3,5.0,8.3],[5.0,8.3,5.0,5.0],[5.0,8.3,5.0,11.6],[5.0,11.6,11.4,11.6],[11.4,11.6,11.4,8.3],[-9.0,8.6,-12.9,8.6],[-12.9,8.6,-12.9,14.6],[-9.0,8.6,-9.0,14.6],[3.75,-19,3.75,13]];
