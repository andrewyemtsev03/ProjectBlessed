/* Where the corners of each sculpt of the First Green's kit go. Metres, Y up, the ground at 0, the middle of its foot at nought; its carved side looks along +z, x is to the right of whoever looks at it.
   A sculpt is given as it came: its front along its +x, its right side along its -z. Tripo sees a block in perspective and leaves it turned and a little askew: `quad` lays the four corners it really has (measured in the sculpt: x,z) onto a true rectangle, so that the edge stones stand in a row without a step.
   want triangles, err how far the thin shape may be off, size of the pictures, tint of the colour (linear), free: see thin.mjs */
const solve=(A,b)=>{const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<n;j++)if(j!==i){const k=M[j][i]/M[i][i];for(let c=i;c<=n;c++)M[j][c]-=k*M[i][c]}}return M.map((r,i)=>r[n]/r[i])};
/* corners in the sculpt: right front, left front, left back, right back (x,z) | L long, W deep | low, high: y of its foot and, at its right and left end, of its top | H high, sink: how deep it goes into the ground */
const quad=({at,L,W,low,top:[t0,t1],H,sink=.04})=>{const to=[[L/2,W/2],[-L/2,W/2],[-L/2,-W/2],[L/2,-W/2]],A=[],b=[];at.forEach(([x,z],i)=>{const [X,Z]=to[i];A.push([x,z,1,0,0,0,-X*x,-X*z]);b.push(X);A.push([0,0,0,x,z,1,-Z*x,-Z*z]);b.push(Z)});const h=solve(A,b);return(x,y,z)=>{const w=h[6]*x+h[7]*z+1,X=(h[0]*x+h[1]*z+h[2])/w,Z=(h[3]*x+h[4]*z+h[5])/w,top=t0+(t1-t0)*(.5-X/L);return[X,-sink+(y-low)/(top-low)*(H+sink),Z]}};
const EDGE={want:12000,err:.0042,size:2048,tint:[1,1,1]},L=2.42,W=.58,H=.90;
export const PIECES={
 'edge-fern':{...EDGE,to:quad({at:[[.236,-.448],[.135,.485],[-.236,.438],[-.133,-.487]],L,W,low:-.174,top:[.166,.174],H})},
 'edge-wave':{...EDGE,to:quad({at:[[.156,-.461],[.057,.483],[-.155,.461],[-.041,-.483]],L,W,low:-.155,top:[.143,.156],H})},
 'edge-walkers':{...EDGE,to:quad({at:[[.240,-.435],[.088,.483],[-.238,.427],[-.076,-.488]],L,W,low:-.184,top:[.153,.189],H})},
 // its low end is on the right; the two fallen pieces lie before it
 'edge-broken':{...EDGE,want:14000,to:quad({at:[[.034,-.485],[.170,.438],[-.119,.479],[-.221,-.446]],L,W,low:-.160,top:[.157,.157],H})},
 'edge-post':{...EDGE,want:9000,err:.0046,size:2048,to:(x,y,z)=>[-z*1.86,-.04+(y+.491)*1.39/.982,x*1.78]},
 // not a model of its own: the stem plants.mjs takes apart. 2.9 m high
 'fern-trunk':{want:7000,err:.03,flags:['Prune'],size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.956,(y+.491)*2.956,x*2.956]}};
