// The man on the big Broken Wheel, told from his wheel where nothing shines on either: his skin is ash and no longer as black as the oak behind it, and along his outline lies the little light that every night and every shadow has. On him and his wheel alone, no lamp: the ground beside him gets nothing of it.
// It is weighed by the exposure, so it looks the same faint thing in the dark shrine and in the shade of the court, and is nothing in the sun or where he burns himself.
// js/brokenwheel.js asks for it: paint(name) for a surface, tune() once a picture. Only the WebGPU version has it; the others draw him as the file has him
import {uniform,vec3,float,smoothstep,dot,abs,mix} from 'three/tsl';import {frame} from '../frame.js';import {form} from '../form.js';
// pale: how much lighter the skin itself is; grey: how far its brown goes; edge: along the outline; fill: over all of it, most from above
export const LIT={man:{pale:1.9,grey:.25,edge:.055,fill:.27}};
// The wheel itself: where no lamp stood before it, it was a black disc with holes in it. Oak as black as soot and iron that was all metal, with nothing but the night to mirror: now worn oak and pitted iron (form.js)
const WORN={wood:form({metal:0,lift:.80,pale:1.2,grey:-.7,rough:.72,mottle:.65,cav:.80,edge:.018,fill:.20}),iron:form({metal:.5,lift:.84,pale:.95,grey:.6,rough:.48,mottle:.60,cav:.65,edge:.12,fill:.13}),tyre:form({metal:.5,lift:.84,pale:.95,grey:.6,rough:.46,mottle:.60,cav:.65,edge:.13,fill:.13}),cleat:form({metal:.6,lift:.85,pale:1,grey:.4,rough:.5,mottle:.5,cav:.6,edge:.11,fill:.13})};
const E=uniform(1);
export const tune=()=>{E.value=1/Math.max(.05,frame.uExpo.value)};
export const paint=n=>{if(WORN[n])return WORN[n];const L=LIT[n];return L&&(({al,em,N,Vw,PN,n3})=>{const l=dot(al,vec3(.3,.5,.2));al.assign(mix(al,vec3(l,l.mul(.97),l.mul(.92)),L.grey).mul(L.pale).min(.62));
 const f=smoothstep(.40,.95,abs(dot(N,Vw)).oneMinus()),up=N.y.mul(.45).add(.55),grain=n3(PN.mul(5)).r.add(.45);em.addAssign(vec3(.86,.95,1.08).mul(f.mul(f).mul(grain).mul(L.edge).mul(up.add(.25))).add(al.mul(up).mul(float(L.fill)).mul(vec3(1,.98,.96))).mul(E))})};
// what the place does to him besides (gpu/court-iron.js: soot, scale) goes over it, and not in its stead
export const dress=(m,n)=>{const own=paint(n);if(!own||!m.again)return m;const again=m.again;m.again=more=>again(more.paint?{...more,paint:q=>{own(q);more.paint(q)}}:more);return again({paint:own})};
