/* THE GROUND OF THE SUNDIAL, in plain numbers: how high it lies at any spot, in metres. Nothing of the renderer in here. js/place-sundial.js makes sand and walk mesh of it, js/sundial-ruins.js sets its stones on it, the fight may ask it too.
   ground(x,z)   flat 0 to 13 m from the middle (the pavement), then an apron of sand that climbs into dunes. Nowhere within REACH steeper than 22 degrees, and nearly level where the way leads out, toward +z
   sand(x,z)     the same as it is seen: at the rim of the pavement the sand laps over the stone in uneven tongues, a few centimetres
   verge(x,z,vx,vz)   place.verge: what is left of a speed there. No fence: far out the dunes turn whoever walks on, slowly at first, along them and back */
const cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
export const FLOOR=13,PAVE=13.7;// flat to here; the stones go on a little under the sand
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
/* how high the bowl stands round the pavement, by the bearing: 0 is the way out (+z), 90 to the right (+x), 180 the back. The hand lies at 227 */
const RIM=[[0,.16],[22,.35],[52,1.45],[88,2.05],[126,1.55],[160,.95],[196,1.05],[226,1.85],[262,1.75],[300,1.5],[336,.5],[360,.16]];
const rim=a=>{let i=0;while(a>RIM[i+1][0])i++;const [p,h]=RIM[i],[q,g]=RIM[i+1];return mix(h,g,ss(p,q,a))};
/* a field of dunes: the wind comes from the left and behind, long backs and short lee sides, crests that bend */
const dune=(x,z,L,s,e=.045)=>{const w=noise(x/L*.42+s,z/L*.42-s)*2.0+noise(x/L*1.1-s,z/L*1.1)*.20,u=(x*.86+z*.34)/L+w,f=u-Math.floor(u),up=f<.72?f/.72:(1-f)/.28,k=.25+.75*noise(x/L*.5+s*3,z/L*.3+7);/* round in the valley, an edge on the crest */const q=up>1-e?1-e/2-(1-up)*(1-up)/(2*e):up;return q*(.35+.65*q)*k};
export const REACH={free:24,last:28,out:35,end:40};
export function ground(x,z){const r=Math.hypot(x,z);if(r<=FLOOR)return 0;let a=Math.atan2(x,z)*360/TAU;if(a<0)a+=360;const h=rim(a),front=Math.pow(cl(z/r),3)*ss(9,3,Math.abs(x)-Math.max(0,z-20)*.12);
 // the bowl: up to a crest that bends round the pavement some twenty metres out, an edge that takes the light, then down behind it
 /* round a circle through the noise, so that nothing jumps where the bearing begins again */const nx=x/r,nz=z/r,c=20.9+(noise(nx*1.5+7,nz*1.5+3)-.5)*4.4+(noise(nx*5+4,nz*5)-.5)*1.2,q=(r-FLOOR)/(c-FLOOR);let y=h*(q<1?q*q*(1.55-.55*q):Math.max(.34,1-(r-c)*.17+Math.max(0,r-c-2)*.05));const n=ss(15,24,r);y+=n*(noise(x*.115+4,z*.115)-.5)*.7*(1-front*.75)+ss(14,18,r)*(noise(x*.31,z*.31+9)-.5)*.10;
 const far=ss(25,62,r)*(1-front*(1-ss(52,95,r))),south=ss(-.2,.7,z/r);y+=far*(dune(x,z,27,2.3,mix(.045,.24,ss(38,72,r)))*mix(5.2,2.2,south)-1.2)*(1-ss(85,135,r))+ss(60,150,r)*(dune(x,z,58,5.1,.34)*mix(12,6,south)-3);return y}
export function sand(x,z){const r=Math.hypot(x,z);const lap=(noise(x/r*6+31,z/r*6+9)-.5)*1.7+(noise(x*.9,z*.9)-.5)*.9+(noise(x*2.7,z*2.7)-.5)*.3;/* over the rim by up to a metre, or back from it */return ground(x,z)+mix(-.09,0,ss(13.9,15,r))+.10*ss(-1.15,.55,r-13.0+lap)*ss(15.4,13.6,r)}
export function verge(x,z,vx,vz){const r=Math.hypot(x,z),k0=Math.pow(cl(z/Math.max(r,1e-6)),2.2),free=mix(REACH.free,REACH.out,k0),last=mix(REACH.last,REACH.end,k0);if(r<=free)return[vx,vz];const a=x/r,b=z/r,out=vx*a+vz*b;if(out<=0)return[vx,vz];const k=ss(free,last,r),side=vz*a-vx*b,s=side+(side<0?-1:1)*out*k*.55,o=out*(1-k);/* and never makes him quicker */const c=Math.min(1,Math.hypot(vx,vz)/(Math.hypot(o,s)||1));return[(a*o-b*s)*c,(b*o+a*s)*c]}
