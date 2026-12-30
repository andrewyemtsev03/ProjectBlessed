// One link of the Widow's chain, as plain numbers: an oval of round iron, a little thicker where the next one hangs. Long way along Y, metres. Used by the page (many of them) and by tools/vista/weapons/widowhook/model.mjs
export const LINK={pitch:.088,long:.126,wide:.070,bar:.0125};
export function linkShape(n=20,m=8){const {long,wide,bar}=LINK,P=[],U=[],N=[],I=[],r=wide/2-bar,s=long/2-bar-r;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),y=Math.sin(a),/* two half rounds and two straights */cx=r*Math.sign(x)*Math.abs(x)**.9,cy=r*y+s*Math.tanh(y*3.2)/Math.tanh(3.2);
  /* the way outwards */const e=1e-3,q=t=>{const X=Math.cos(t),Y=Math.sin(t);return[r*Math.sign(X)*Math.abs(X)**.9,r*Y+s*Math.tanh(Y*3.2)/Math.tanh(3.2)]},[x0,y0]=q(a-e),[x1,y1]=q(a+e);let ox=y1-y0,oy=x0-x1;const l=Math.hypot(ox,oy)||1;ox/=l;oy/=l;const b=bar*(1+.12*Math.abs(y)**3);
  for(let j=0;j<=m;j++){const t=j/m*Math.PI*2,c=Math.cos(t),d=Math.sin(t);P.push(cx+ox*c*b,cy+oy*c*b,d*b);N.push(ox*c,oy*c,d);U.push(((i/n+.25)%1.0001),.755+.24*j/m)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;I.push(a,c,b,b,c,d)}
 /* the picture runs once round it */for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)U[(i*(m+1)+j)*2]=i/n+.25;return{P,N,U,I}}
