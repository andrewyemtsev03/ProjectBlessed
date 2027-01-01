// The twin blade in numbers, metres: +Y along the haft to blade A, the middle of the haft at the origin, the flat of the blades in the plane of X and Y. A's outer edge bulges to +X, B is A turned half round. 2.30 from tip to tip.
// What the clips keep clear of him (clips.mjs) and what the stand-in is made of (standin.mjs). A model that takes its place should lie the same way
export const LONG=1.15,ROOT=.60,HAFT=.019;
const S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// t from the guard to the point: outer edge, inner edge [x,y]
export const edge=t=>{const y=ROOT+(LONG-ROOT)*t,o=.135*Math.sin(Math.PI*Math.min(1,.18+t*.72))**.9-.165*t*t*t,w=.150*(1-t)**.62*(1-.25*S(.25,0,t));return[[o+.02,y-.03*(1-t)],[o+.02-w,y-.035*t*(1-t)*2]]};
export const points=()=>{const P=[];for(let y=-.56;y<=.561;y+=.06)P.push([0,y,0]);for(const s of [1,-1]){for(let i=0;i<=9;i++)for(const k of [0,.5,1]){const [a,b]=edge(i/9);P.push([s*(a[0]+(b[0]-a[0])*k),s*(a[1]+(b[1]-a[1])*k),0])}for(const x of [-.10,-.05,.05,.10])P.push([s*x,s*.55,0])}return P};
// the straight one (Vesper Halo; the numbers of its README): 198 mm across at the shoulders, half a metre from the middle, then narrower to the point
export const straight=()=>{const P=[];for(let y=-.50;y<=.501;y+=.05)P.push([0,y,0]);for(const s of [1,-1])for(let i=0;i<=12;i++){const y=.50+.65*i/12,w=y<.58?.099-(y-.50)*.5:.058*Math.min(1,(1.15-y)/.25);for(const k of [-1,-.5,0,.5,1])P.push([w*k,s*y,0])}return P};
