/* THE WAVES OF THE LOST SHORE IN NUMBERS. Every wave is worked out from the time alone: gpu/wgsl/shore-sea.wgsl draws them, and whoever is no shader asks here. What stands here is that shader's own (EVERY, COMES, STAYS, lag, die, runs, reach, bends, uneven, tongues, wave, laps: wgsl/shore-waves.wgsl) and has to stay the same as there: tools/vista/shore/level.mjs lays both side by side.
   surface(land,noise)   gives level(x,z,t): how high the surface of the water stands there at the world's time t, in the world: sea, river or pool, with the back of each wave and the thin sheet that runs up the beach. Where no water is just now: how high still water would stand (below the sand), so level - ground is the depth, and minus where it is dry
                         land: js/shore-land.js. noise: the picture of noise every shader reads (gpu/frame.js: tNoise)
                         What is not in it: the small waves of the wind (they have no height in the picture either) and those that run out from whoever moves (gpu/shore-wake.js), which only the card knows
   wave(x,t,when), size(n,x)   which wave came last, and how big it is there: js/shore-heard.js */
export const EVERY=6.8,COMES=1.75,STAYS=5.6;
const sin=Math.sin,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* the card counts in whole numbers of 32 bits */export const die=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h&0xffffff)/16777215};
export const lag=a=>2.3*sin(a*.053+1.3)+.65*sin(a*.151+.4)+.22*sin(a*.41+2),runs=(n,a)=>1.25+1.1*die(n,1)+.5*sin(a*.31+n*1.9);
const reach=(n,a)=>runs(n,a)+.3*sin(a*.83+n*3.7)+.12*sin(a*1.9+n*5.3),bends=(n,a)=>.38*sin(a*.23+n*2.4)+.18*sin(a*.57+n*4.1),uneven=(n,u)=>.27*sin(u*.83+n*1.9+1.4*sin(u*.29+n))+.12*sin(u*2.1+n*4.7+.8*sin(u*.71))+.05*sin(u*4.9+n*2.3+.7*sin(u*1.7));
const tongues=(u,r)=>{const c=Math.floor(u);let m=0;for(let i=-1;i<2;i++){const k=c+i,h=die(k,r),p=(u-k-.5-(die(k,r+1)-.5)*.7)/(.74+.5*h),q=Math.max(1-p*p,0);m=Math.max(m,q*(1.55-.55*q)*(.55+.55*h))}return m};
/* the number of the wave that has last come so far along its way at x; when: seconds after it reaches the sea's edge (minus: before) */export const wave=(x,t,when=0)=>Math.floor((t+40-lag(x)-when)/EVERY);
/* how big it is there, 0 to 1: by how far it runs up */export const size=(n,x)=>cl((runs(n,x)-.75)/2.1);
/* metres inland, as far as a wave cares */export const inland=(H,S)=>{const h=H-.04;return Math.max(S,h/(h>0?.105:.05))};
/* between two big waves the sea laps at its edge. Metres inland */const laps=(a,T)=>.13*sin(T*1.43+a*1.27)+.09*sin(T*2.17-a*2.61+1)+.05*sin(a*5.3+T*.6+2*sin(a*1.1));
export function surface(land,noise){const {pick}=land,d=noise?.image?.data,N=noise?.image?.width||1,w=N-1;
 const rag=(x,z)=>{if(!d)return 0;const u=x*.19*N-.5,v=z*.19*N-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,at=(a,b)=>d[((b&w)*N+(a&w))*4];return((at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g)/255-.5};
 return(x,z,t)=>{const H=pick('H',x,z),L=pick('L',x,z),still=Math.max(L,0);if(L>.12)return still;/* toward the river the waves go out little by little */const open=ss(.12,.05,L);const S=inland(H,pick('S',x,z));if(S>=7)return still;
  const time=t+40-lag(x),n0=Math.floor(time/EVERY),r=rag(x,z)*.25,along=x+.42*sin(z*.83+x*.31+1)+.16*sin(x*.7-z*1.9),far=ss(.8,-2.2,S),near=ss(-6.5,.4,S),low=.23*ss(-30,-7,S)*ss(1,-2.4,S);let high=0,sheet=0,over=false;
  for(let i=-1;i<4;i++){const n=n0+i,m=n*8,s=time-n*EVERY;/* still so far out, or come and gone */if(s>=STAYS+.01||s<-3.5&&!low)continue;let S1=S+r+bends(n,x)+(far&&uneven(n,along)*far);if(s>-3.5&&near)S1+=(.46-.60*tongues(along/2.6+n*.37,m)-.19*tongues(along/.74+n*1.7,m+2)-.055*tongues(along/.21,m+4))*near;
   const R=reach(n,x),U=R+1,u=Math.min(s/STAYS,1),X=s<=0?-1+COMES*s:-1+U*4*u*(1-u),ahead=S1-X;if(s<1.5&&low){const g=ahead>0?.5:1.75;high+=low*(.7+.6*die(m,3))*Math.exp(-ahead*ahead/(g*g))}
   if(s>0&&S1>-3.6&&S1<(u<.5?X:R)&&(S1<-1||s<(.5+.5*Math.sqrt(Math.max(1-(S1+1)/U,0)))*STAYS)){const back=Math.max(-ahead,0);over=true;sheet=Math.max(sheet,Math.min(back*.03+.012+.022*Math.exp(-back/.22),.15)*ss(-3.6,-.9,S1))}}
  if(!over&&S>-1&&S<laps(x,t)+r)sheet=Math.min((laps(x,t)+r-S)*.05+.004,.014)*ss(1.1,.5,Math.abs(S));
  sheet*=open;high*=open;return(S<0||sheet>0||H<still-.004?Math.max(still,H+sheet):still)+high}}
