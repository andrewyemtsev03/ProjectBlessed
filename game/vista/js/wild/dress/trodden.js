/* WHO TROD THE PLAIN OF THE LONE FIG (lone-fig.js hands this over as its `trod`): where the herd walks, where it drinks, where it lies, and where nothing ever goes. A picture of its own, four points to the metre, painted by js/wild/worker.js (trodden) and asked by gpu/wild/ground.js (earth, mud, the prints of hooves) and wgsl/wild-grass-cull.wgsl (bitten short, or left tall). All in metres of the plan; the eye looks from the south-east: up the picture is (-x, +z)
   The herd knows five things: the fig's shade at noon, the black pools, its wallow, its lying ground, and the flat stone in the west which it walks round in a wide bow, because of who lies on it. Every trunk below is one of its habits; on it run several paths a foot wide, which part, cross and come together again. */
const TAU=Math.PI*2;
/* a line through points, a corner every 0.8 m */const fine=L=>{const o=[];for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/.8));for(let k=0;k<n;k++){const t=k/n,f=e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t);o.push([f(0),f(1)])}}o.push(L.at(-1));return o};
/* the paths of one trunk. n: how many, wide: how far apart they run, in the middle and at its two ends, seed */
const braid=(L,n,wide,[w0,w1]=[.4,1.6],seed=1)=>{const P=fine(L),N=P.length-1,o=[];for(let k=0;k<n;k++){const h=(k*.618+seed*.377)%1,q=(k+.5)/n*2-1,S=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=i*.8,e=i/N,w=wide*(e<.2?w0+(1-w0)*e/.2:e>.8?1+(w1-1)*(e-.8)/.2:1),d=w*(q*.62+.62*Math.sin(s*(.13+.07*h)+h*9+k*2.1)+.20*Math.sin(s*.41+h*17))+.16*Math.sin(s*.93+h*31)+.09*Math.sin(s*1.9+k*5);return[p[0]+(b[1]-a[1])/l*d,p[1]-(b[0]-a[0])/l*d]}),half=[.27,.17,.21,.13,.19,.12][k%6];
  /* the main one goes all the way; the others give out in the grass and begin again */if(k===0){o.push({L:S,half});continue}let i=Math.floor(N*.10*h);while(i<N){const m=Math.floor(N*(.28+.45*((h*7+i*.013)%1)))+6;o.push({L:S.slice(i,i+m),half});i+=m+4+Math.floor(9*((h*3+i*.029)%1))}}return o};
/* THE HERD'S HABITS: [the trunk, how many paths, how wide they spread, at its ends] */
export const TRUNKS=[
 /* out of the fig's shade and down */[[[-1977,764],[-1994,772],[-2012,786],[-2027,801],[-2045,818],[-2054,836],[-2061,856],[-2081,874],[-2104,887]],5,2.1,[.3,2.4]],
 /* to the wide pool, the one they like best */[[[-2126,885],[-2135,878],[-2143,871.5]],5,1.9,[1.2,2.6]],
 /* to the pool under the slope */[[[-2115,896],[-2108,904],[-2103,911]],4,1.5,[1.4,2.2]],
 /* to the little round one */[[[-2119,880],[-2123,864],[-2127,850],[-2130,840]],3,1.2,[1.6,2]],
 [[[-2057,842],[-2062,844.5]],2,1,[1,2]],
 [[[-2074,846],[-2092,848],[-2110,843],[-2125,838]],3,1.5,[2,1.6]],
 [[[-2130,895],[-2146,900],[-2162,906],[-2173,910]],4,1.5,[1.6,2.4]],
 [[[-2160,861],[-2176,856],[-2192,851],[-2206,847]],4,1.7,[2.2,2.4]],
 [[[-2186,914],[-2206,917],[-2228,914],[-2246,909],[-2256,907]],3,1.5,[2,2]],
 [[[-2226,841],[-2246,838],[-2266,843],[-2281,849]],3,1.5,[2,1.8]],
 /* west, and then round the stone in two bows */[[[-2129,888],[-2152,883],[-2176,884],[-2200,881],[-2214,877],[-2226,862],[-2236,850],[-2246,840]],4,1.8,[1.8,1.4]],
 [[[-2206,881],[-2222,889],[-2238,897],[-2253,902]],3,1.5,[.6,2.2]],
 [[[-2061,856],[-2064,872],[-2074,892],[-2088,908],[-2094,913]],3,1.6,[.6,2.4]],
 [[[-2106,923],[-2128,926],[-2152,922],[-2173,917]],2,1.4,[2,2]],
 [[[-2112,842],[-2130,826],[-2152,816],[-2180,812],[-2206,822],[-2216,836]],2,1.6,[1,2]],
 [[[-2031,808],[-2018,792],[-2002,778],[-1988,768]],2,1.3,[2,1]],
 [[[-2160,868],[-2168,886],[-2176,904]],2,1.3,[2.2,2]],
 [[[-2292,853],[-2302,868],[-2296,886],[-2276,900],[-2268,903]],2,1.5,[2,2]],
 /* up the slope to the small pools by the inn path, and the steps their feet have cut along the hill above and below it */
 [[[-1903,838],[-1888,852],[-1874,861]],2,1.1,[1.6,1.8]],[[[-1868,867],[-1858,880],[-1853,888]],2,1.1,[1.8,1.8]],[[[-1849,894],[-1838,905],[-1822,920],[-1806,940],[-1793,955]],2,1.2,[1.8,1.8]],[[[-1905,835],[-1925,826],[-1946,812]],3,1.5,[2,1]],[[[-1872,838],[-1858,846],[-1842,862],[-1826,880]],2,1.3,[1.8,1]]];
/* THE POOLS' SHORES: where their paths come down to it they have trodden the bank to mud, on the other side the grass hangs into the water: [which pool, how much of its round, how many metres of mud, how deep they stand in it, turned on by so much of a round] */
export const DRINK=[[1,.36,2.2,.8],[2,.42,3.0,.95],[3,.40,3.4,1],[4,.40,2.4,.9],[5,.46,4.6,1],[6,.42,3.0,.95],[7,.44,3.8,.95],[8,.42,3.0,.9],[9,.42,2.4,.85],[0,.4,1.4,.6],[10,.35,1.2,.6],[11,.35,1.1,.6],[12,.4,1.9,.75],[13,.4,1.4,.7],[14,.4,1.6,.7]];
/* LYING AND ROLLING: middle, half as long, half as wide, turned, how deep */
export const LAIRS=[[-2119,885.4,3.6,2.5,.5,1],[-2123.6,894,3.1,2.2,1.7,.95],[-2112,892.4,2.6,1.9,.2,.55],[-2126.5,888,2.2,1.7,1.1,.45],[-2108,898,2.4,1.5,.8,.6],[-2116,899,1.8,1.3,.3,.4],[-2064,861,2.5,1.8,.9,.9],[-2193,886.5,2.4,1.7,.3,.8],[-1996,777,2.8,1.9,.6,.5],[-2172,859,1.9,1.4,1.3,.5],[-2231,842,2.1,1.5,.2,.6],[-2147,903,1.8,1.3,.9,.45]];
/* WHERE NOTHING GOES: grass that was never bitten, straw by now, between the trunks: middle, half as long, half as wide, turned. Widest round the stone */
export const TALL=[[-2013,772,8,4,.9],[-1999,794,7,4.5,.9],[-2033,790,9,5,.8],[-2022,822,8,6,.7],[-2060,822,8,5.5,.3],[-2040,846,8,6,1],[-2078,834,7,4.5,.1],[-2044,868,9,6,1.3],[-2074,862,5,3.2,.6],[-2056,892,9,7,1.1],[-2078,912,7,4,.9],[-2088,896,5,3,.8],[-2092,862,6,5,.4],[-2110,856,4.5,4,1.4],[-2108,872,6,3,1],[-2098,830,8,5,.1],[-2146,846,6,3.6,.2],[-2142,824,8,4,.3],[-2165,828,9,7,0],[-2136,864,3.6,3,1.4],[-2150,892,5,2.8,.1],[-2146,912,8,3.6,.1],[-2124,912,6,4,.2],[-2120,936,11,5,.1],[-2156,935,12,6,0],[-2190,931,11,6,0],[-2198,900,10,5.5,.1],[-2184,870,8,5,.2],[-2192,838,7,5,.2],[-2203,862,6,5,.7],[-2168,896,3.4,3,1],[-2216,906,7,3.2,.1],[-2224,930,11,7,0],[-2258,928,11,7,0],[-2222,816,10,6,.2],[-2250,824,11,6,.1],[-2280,832,9,5,.3],[-2244,888,6,3.2,.4],[-2256,886,8,3.5,.1],[-2266,870,7,8,.2],[-2254,856,8,4,.1],[-2238,867,3.2,5.5,.3],[-2282,872,7,7,.2],[-2302,842,7,6,.4],[-2312,884,8,9,0],[-2284,914,9,6,.3],[-2090,944,10,5,.1],
 /* by the inn path */[-1776,982,5,3,1.2],[-1768,962,6,3.4,.9],[-1800,950,4,2.4,.9],[-1806,922,7,4,.9],[-1828,912,5,3,.9],[-1818,892,7,3.6,.9],[-1850,904,7,3.4,.8],[-1842,874,6,3,.8],[-1866,880,5,2.6,.8],[-1884,866,6,3,.8],[-1864,848,5,2.4,.8],[-1898,850,5,3,.8],[-1888,824,7,3.4,.8],[-1912,842,5,2.6,.8]];
/* WHAT BELONGS TO ONE ANIMAL ONLY: the cat's way from its stone to the kill, without a hoof on it, and the place on which it turns round before it lies down */
export const CAT=[[[-2246.4,867],[-2240.5,871],[-2234,878],[-2224.5,884.5],[-2216,892.5]],[[-2250,864.6],[-2256,858],[-2262,850]]];
/* an egg with an uneven edge */export const blob=(x,z,a,b,f,n=26)=>{const C=Math.cos(f),S=Math.sin(f);return Array.from({length:n},(_,i)=>{const k=i/n*TAU,w=1+.16*Math.sin(k*2+x)+.13*Math.sin(k*3+z*1.7)+.07*Math.sin(k*5+x*.7),A=Math.cos(k)*a*w,B=Math.sin(k)*b*w;return[x+A*C+B*S,z-A*S+B*C]})};
/* round(pool, metres outside its edge, how many corners) is lone-fig.js's own */
export const trod=(POOLS,round,/* pools whose muddy side is laid by hand (black_rim_*): turf runs up to those, only the mouth of the track is bare */laid=new Set())=>{const paths=TRUNKS.flatMap(([L,n,w,e],i)=>braid(L,n,w,e,i+1)),ends=TRUNKS.flatMap(([L,n])=>[[...L[0],n],[...L.at(-1),n]]),/* the side they come from */side=q=>{const R=round(q,1,60);let x=0,z=0;for(const [X,Z,n] of ends){let d=1e9,k=0;R.forEach((p,i)=>{const l=Math.hypot(p[0]-X,p[1]-Z);if(l<d){d=l;k=i}});if(d<7){x+=n*Math.cos(k/60*TAU);z+=n*Math.sin(k/60*TAU)}}return Math.atan2(z,x)/TAU},arc=(q,w,a,b)=>{const R=round(q,w,60);return Array.from({length:Math.max(2,Math.round((b-a)*60))},(_,i)=>R[(Math.round(a*60)+i+600)%60])};
 const D=DRINK.map(([n,s,w,k,o=0])=>{const m=side(POOLS[n])+o;return[n,m-s/2,m+s/2,w,k]});
 return{D,box:[-2336,736,-1752,1000],to:5,paths,cat:CAT.map(L=>({L:fine(L),half:.11})),
  /* how the herd spreads out before a pool: bare earth, then mud, the deepest at the water */apron:D.map(d=>laid.has(d[0])?[d[0],(d[1]+d[2])/2-.03,(d[1]+d[2])/2+.03,d[3]*.62,d[4]]:d).map(([n,a,b,w,k])=>({L:arc(POOLS[n],w*.55,a-.04,b+.04),half:w*.72,bare:.62})),mud:D.filter(d=>!laid.has(d[0])).flatMap(([n,a,b,w,k])=>[{L:arc(POOLS[n],w*.30,a,b),half:w*.42,churn:k*.72},{L:arc(POOLS[n],.15,a+.03,b-.03),half:w*.24,churn:k}]),
  lairs:LAIRS.map(([x,z,a,b,f,k])=>({out:blob(x,z,a+1.1,b+.9,f),in:blob(x,z,a*.72,b*.70,f),k})),/* k: how high, 255 is .7 m; round the cat's stone it may hide no cat: under half a metre */tall:TALL.map(([x,z,a,b,f])=>Object.assign(blob(x,z,a*1.28+.4,b*1.22+.5,f),{k:Math.hypot(x+2250,z-870)<26?140:255})),
  /* round the water and the lying ground all is bitten down */short:[...POOLS.map(q=>round(q,q[2]>4.5?4.2:2.4,30)),blob(-2119,889,12,9,.4),blob(-2249,870,5.4,5,.3)]}};
