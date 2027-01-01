/* Where the corners of each sculpt of the First Green's kit go. Metres, Y up, the ground at 0, the middle of its foot at nought; its carved side looks along +z, x is to the right of whoever looks at it.
   A sculpt is given as it came: its front along its +x, its right side along its -z. Tripo sees a block in perspective and leaves it turned and a little askew: `quad` lays the four corners it really has (measured in the sculpt: x,z) onto a true rectangle, so that the edge stones stand in a row without a step.
   want triangles, err how far the thin shape may be off, size of the pictures, tint of the colour (linear), free: see thin.mjs */
const solve=(A,b)=>{const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<n;j++)if(j!==i){const k=M[j][i]/M[i][i];for(let c=i;c<=n;c++)M[j][c]-=k*M[i][c]}}return M.map((r,i)=>r[n]/r[i])};
/* corners in the sculpt: right front, left front, left back, right back (x,z) | L long, W deep | low, high: y of its foot and, at its right and left end, of its top | H high, sink: how deep it goes into the ground */
const quad=({at,L,W,low,top:[t0,t1],H,sink=.04})=>{const to=[[L/2,W/2],[-L/2,W/2],[-L/2,-W/2],[L/2,-W/2]],A=[],b=[];at.forEach(([x,z],i)=>{const [X,Z]=to[i];A.push([x,z,1,0,0,0,-X*x,-X*z]);b.push(X);A.push([0,0,0,x,z,1,-Z*x,-Z*z]);b.push(Z)});const h=solve(A,b);return(x,y,z)=>{const w=h[6]*x+h[7]*z+1,X=(h[0]*x+h[1]*z+h[2])/w,Z=(h[3]*x+h[4]*z+h[5])/w,top=t0+(t1-t0)*(.5-X/L);return[X,-sink+(y-low)/(top-low)*(H+sink),Z]}};
const EDGE={want:12000,err:.0042,size:2048,tint:[1,1,1]},L=2.42,W=.58,H=.90;
// --- the watchers. seat: sculpt to place; its shoulders are made a tenth broader than they came, for they are what one sees of it
const WATCH={want:30000,err:.0022,size:3072,tint:[1,1,1]},seat=(x,y,z)=>{const b=y<.33?Math.exp(-(((y-.17)/.12)**2)):0;return[-z*9.9*(1+.10*b),(y+.49)*9.18-.03,x*10.6]};
// where the neck is broken through (height in the sculpt)
const neck=(x,z)=>.316+.05*(x+.12)+.009*Math.sin(31*x+2)*Math.cos(40*z)+.005*Math.sin(90*z+50*x);
// the fallen one lies with its head towards -x. Each piece: how far it has gone along x, z, and how far it has turned (degrees)
const LAIN=go=>{const mid={chest:-4.3,belt:.3,legs:4.6},parts={};for(const [k,[dx,dz,a]] of Object.entries(go)){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);parts[k]=(x,y,z)=>{const X=-z*14.3-mid[k],Z=x*17.2;return[mid[k]+dx+X*c+Z*s,(y+.10)*14.6-.14,dz-X*s+Z*c]}}return{parts,of:(x,y,z)=>z>.1285?'chest':z>-.1575?'belt':'legs'}};
// its moss taken off: what is greener and yellower than stone becomes stone
const bare=(q,i)=>{const r=q[i],g=q[i+1],b=q[i+2],h=Math.max(r,g,1),m=Math.min(1,Math.max(0,((Math.min(r,g)-b)/h-.30)/.16)),l=(r+g+b)/3*(1+.45*m);q[i]+=(Math.min(255,l*1.05)-r)*Math.max(m,.35);q[i+1]+=(Math.min(255,l)-g)*Math.max(m,.35);q[i+2]+=(Math.min(255,l*.90)-b)*Math.max(m,.35)};
const SLAB=quad({at:[[.156,-.150],[.112,.176],[-.164,.150],[-.111,-.176]],L:1.0,W:.6,low:-.49,top:[.49,.49],H:2.4,sink:.08});
// --- the bridge. Along x, its pier at -x. The sculpt's lines run together to the right: the top of the parapet, the two ledges that hold the waves and the foot of the arch are all laid level
const SPAN=(x,y,z)=>{const f=(.49-z)/.98,top=.2171+.0327*f,ledge=.1405+.0134*f,foot=-.1036-.0158*f,corn=.1946+.0138*f,w=Math.min(1,Math.max(0,(y-.10)/.08)),yy=y+.186*(x-.15)*w;let Y=y<ledge?2.51+(y-foot)/(ledge-foot)*3.30:yy<corn?5.81+(yy-ledge)/(corn-ledge)*.64:6.45+(yy-corn)/(top-corn)*.40;if(Y>6.45&&x>.105)Y=6.45+(Y-6.45)*1.6;return[-5.35+(.4804-z)*11.03,Y,x>.112?3-(.153-x)*11.03:x/.112*2.548]},px=p=>.49-p*.98/2048,inWaves=(x,y,z)=>{const Y=SPAN(x,y,z)[1];return x>.125&&Y>5.87&&Y<6.43},PIER=-4.1175,COURSE=1.767;
/* the low wall round the watch floor: edge stones in a ring of fifteen places, lower than on the road, their carved face inward. Some are gone */
const ring=i=>{const a=(i+.5)*Math.PI/15,c=Math.cos(a),s=Math.sin(a);return(x,y,z)=>[c*11.70-x*s-z*c,y*.72,s*11.70+x*c-z*s]},round=(name,at)=>{const q=PIECES[name].to,f=ring(at[0]);return{...EDGE,want:name.endsWith('broken')?2300:1700,err:.03,size:1024,to:(x,y,z)=>f(...q(x,y,z)),copies:at.slice(1).map(i=>{const g=ring(i),a=(at[0]+.5)*Math.PI/15,c=Math.cos(a),s=Math.sin(a);return{one:true,to:(x,y,z)=>{const u=x-c*11.70,v=z-s*11.70;return g(-u*s+v*c,y/.72,-u*c-v*s)}}})}};
// --- the carvers' works
// the doorway: its passage narrows to the back in the sculpt; here it is 4.0 m wide and 3.5 high all the way, 6.4 m long. Front and back keep their true depth, the middle is pressed together
const DOOR=(x,y,z)=>{const w=.1235+.064*x,h=-.008+.10*x,a=Math.abs(z),X=Math.sign(z)*(a<w?a/w*2:2+(a-w)/(.491-w)*4),d=Math.abs(x),Z=Math.sign(x)*(d<.24?d*6.9:1.656+(d-.24)*11),Y=y<-.262?(y+.262)*11:y<h?(y+.262)/(h+.262)*3.5:3.5+(y-h)/(.277-h)*3.8;return[-X,Y,Z]};
// the paving: 4 m square. Its tipped slabs lie deep in the sculpt: what is under the joints is pressed together, only the outer edge goes down into the earth. Single slabs out of it: their outline in the joints, seen from above, in thousandths of the sculpt (right, down)
const PAVE=(x,y,z,deep)=>{const s=deep??(Math.max(Math.abs(y),Math.abs(z))>.462?4:.15);return[z*4.08,.07+(x>.05?(x-.05)*3.2:x>.03?(x-.05)*1.25:-.025+(x-.03)*s),-y*4.08]},SINGLE={paving_slab_a:[[305,420],[372,350],[420,390],[600,440],[705,500],[705,625],[550,672],[420,655],[345,530]],paving_slab_b:[[622,290],[700,262],[840,275],[948,350],[968,570],[905,575],[800,530],[725,525],[640,440]],paving_slab_c:[[355,800],[425,680],[480,658],[545,688],[600,770],[635,850],[640,945],[500,968],[395,905]],paving_slab_d:[[200,40],[250,8],[345,30],[355,150],[290,170],[235,110]]};
const inside=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[d,e]=q[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c},middle=q=>[0,1].map(k=>(Math.min(...q.map(p=>p[k]))+Math.max(...q.map(p=>p[k])))/2);
// which of the four stones a point of their sculpt belongs to
const STONE={a:(x,z)=>x<-.17&&z<.1&&(z>-.148||x<-.19&&z>-.23),b:(x,z)=>z<-.14&&x<.2&&!(x<-.19&&z>-.23),c:(x,z)=>z>.16&&x<.25,d:(x,z)=>x>.25&&z>-.15&&z<.27};
const WOOD={size:2048,tint:[1,1,1]};
// the ploughed slabs, five metres long; x of the sculpt is how high: .050 the floor of the groove, .085 the slabs
// the earth in the hole, which came out as red as a flower pot
const SOIL=(q,i)=>{const r=q[i],b=q[i+2],k=Math.min(1,Math.max(0,(r/(b+1)-1.35)/.3));q[i]*=1-.42*k;q[i+1]*=1-.34*k;q[i+2]*=1-.22*k};
const KING=[.90,.86,.89],wob=(a,q)=>(Math.sin(a*3+q)+Math.sin(a*5+q*2.1)*.8+Math.sin(a*11+q*.7)*.5)/2.3,bend=([X,Y,Z],R)=>[Math.sin(X/R)*(R+Z),Y,Math.cos(X/R)*(R+Z)-R],SCAR=(x,y,z)=>{const s=z*40,w=.088+.016*Math.sin(s*.9)+.012*Math.sin(s*2.3+1)+.008*Math.sin(s*5.1),e=Math.max(Math.abs(y-.008)-w,(Math.abs(z)-.40)*.45);return[-z*5.1,x<.002?-.05:Math.max(-.05,.110+(x-.050)*(x>.050?1.15:.45)*Math.max(0,1-Math.max(0,e)*14)-Math.max(0,e)*1.7),-(y-.008)*5.1]};
const GROOVE=(x,y,z)=>{const e=Math.max(Math.abs(z)-.462,(Math.abs(y)-.272)*1);return[-z*5.1,x<.002?-.05:.14+(x-.050)*(x>.050?1.45:.45)-Math.max(0,e)*2.4,-y*5.1]};
export const PIECES={
 'road_wall':{...EDGE,to:quad({at:[[.236,-.448],[.135,.485],[-.236,.438],[-.133,-.487]],L,W,low:-.174,top:[.166,.174],H})},
 'road_wall_wave':{...EDGE,to:quad({at:[[.156,-.461],[.057,.483],[-.155,.461],[-.041,-.483]],L,W,low:-.155,top:[.143,.156],H})},
 'road_wall_walkers':{...EDGE,to:quad({at:[[.240,-.435],[.088,.483],[-.238,.427],[-.076,-.488]],L,W,low:-.184,top:[.153,.189],H})},
 // its low end is on the right; the two fallen pieces lie before it
 'road_wall_broken':{...EDGE,want:14000,to:quad({at:[[.034,-.485],[.170,.438],[-.119,.479],[-.221,-.446]],L,W,low:-.160,top:[.157,.157],H})},
 'road_wall_low_post':{...EDGE,want:9000,err:.0046,size:2048,to:(x,y,z)=>[-z*1.86,-.04+(y+.491)*1.39/.982,x*1.78]},
 // --- the watchers and their works
 guardian:{...WATCH,to:seat},
 // the same one, its head broken off at the neck. What is left is 7.4 m high
 guardian_headless:{...WATCH,raw:'guardian',want:27000,to:seat,drop:(x,y,z)=>y>neck(x,z),snap:(x,y,z)=>y>neck(x,z)-.003?[x,neck(x,z),z]:[x,y,z],cap:{y:(X,Z)=>(neck(Z/10.6,-X/9.9)+.49)*9.18-.03,dip:.10,tile:1.3}},
 // on its back in three pieces, as it fell across the road: the chest on one side, the knees on the other, the piece with the belt rolled aside behind the knees
 guardian_fallen:{...WATCH,...LAIN({chest:[-.45,0,-5],belt:[4.75,-4.0,52],legs:[.45,0,4]})},
 // the one the sea has: all in one line, no moss, rubbed smooth
 guardian_fallen_worn:{...WATCH,raw:'guardian_fallen',...LAIN({chest:[-.12,.05,-2],belt:[0,-.14,4],legs:[.16,.10,-3]}),paint:bare,rub:(q,i)=>{q[i+1]*=.84},soft:.62},
 waystone:{want:9000,err:.004,size:2048,tint:[1,1,1],to:SLAB},
 waystone_left:{raw:'waystone',want:9000,err:.004,size:2048,tint:[1,1,1],to:(x,y,z)=>{const p=SLAB(x,y,z);return[-p[0],p[1],p[2]]}},
 road_wall_post:{want:12000,err:.004,size:2048,tint:[.86,.92,.97],to:(x,y,z)=>[-z*2.58,-.05+(y+.49)*2.55/.98,x*2.58]},
 // laid on its back: its hinge towards -z, its fan towards +z. 8 m wide; its depth is pressed together, for it is walked on
 watch_floor_shell:{want:14000,err:.0035,size:2048,tint:[1,1,1],to:(x,y,z)=>[z*8/.981,-.10+(x+.044)/.088*.26,y*8/.98]},
 /* one arch and the pier at its left end, 10.70 m from pier to pier. Only the front half of the sculpt is taken (it has the band of waves) and mirrored to the back; the impost and the pilaster under the arch's left foot (group 1) are mirrored to its right foot, where the next pier will stand; the deck is laid new (floor.py). The first wave of the band is taken out and another put in its place (group 2), one that goes on from where the last span's band ends */
 bridge_span:{want:15000,err:.0035,size:2048,tint:[1,1,1],to:SPAN,drop:(x,y,z)=>x<0||x<.1175&&y>.19-.02*z||inWaves(x,y,z)&&z>px(202),snap:(x,y,z)=>[x<.004?0:x,y,z],group:(x,y,z)=>y<-.1036&&z<.257&&z>0?1:inWaves(x,y,z)&&z<px(378)&&z>px(588)?2:0,copies:[{of:1,flip:true,to:(x,y,z)=>[2.465-x,y,z]},{of:2,to:(x,y,z)=>[-5.352+(x+3.460)*.894,y,z]},{flip:true,to:(x,y,z)=>[x,y,-z]}],sheets:[{name:'deck',want:1500,err:.006,at:(x,y,z)=>[z,6.68+y,-x]}]},
 // two courses of that pier, 3.53 m, to draw it out downward: one under the other
 bridge_span_pier:{raw:'bridge_span',want:3200,err:.004,size:2048,tint:[1,1,1],to:(x,y,z)=>{const p=SPAN(x,y,z);return[p[0]-PIER,(y+.236)/.1324*COURSE,p[2]]},drop:(x,y,z)=>x<0||y>-.1036||y<-.236||z<.15,snap:(x,y,z)=>[x<.004?0:x,y>-.1066?-.1036:y<-.233?-.236:y,z],group:(x,y,z)=>z<.257?1:0,copies:[{of:1,flip:true,to:(x,y,z)=>[-x,y,z]},{flip:true,to:(x,y,z)=>[x,y,-z]},{to:(x,y,z)=>[-x,y+COURSE,-z]}]},
 // --- the carvers' works
 rock_door:{want:30000,err:.0026,size:3072,tint:[1,1,1],to:DOOR},
 // along x, its horns and the loops for the ropes at +x
 sledge:{...WOOD,want:13000,err:.0022,to:(x,y,z)=>[x*11.22,(y+.053)*14.1-.02,z*15.2]},
 // five metres high with its poles, platforms at 2.05 and 3.75; the ladder on the side of +z
 scaffold:{...WOOD,want:18000,err:.008,to:(x,y,z)=>[-z*5.1,(y+.49)*5.1-.06,(x+.08)*4.1]},
 half_guardian:{want:24000,err:.0026,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*8.16,(y+.324)*9.25-.18,x*8.0]},
 half_guardian_back:{want:17000,err:.0026,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*8.16,(y+.221)*10.4-.15,x*9.4]},
 // a dressed block: its top at .9, one corner left rough
 block:{want:6000,err:.0030,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*6.12,(y+.119)*5.9-.04,x*7.3]},
 // --- the great trees: only their wood, as it was cut; limbs and crown come from trees.mjs
 fig:{want:42000,err:.0022,size:4096,tint:[.92,.94,1],flags:['Prune'],to:(x,y,z)=>[-z*16.6,(y+.229)*18.4-.14,x*16.6]},
 great_fig:{want:74000,err:.0016,size:4096,tint:[.92,.94,1],flags:['Prune'],to:(x,y,z)=>[-z*55,(y+.2791)*55-.10,x*55]},
 // its cage of roots is drawn in to 4 m and pressed down to 2.2 m, the stem above it stands free
 mangrove:{want:21000,err:.0030,size:3072,tint:[1,1,1],flags:['Prune'],to:(x,y,z)=>{const t=Math.min(1,Math.max(0,(y+.17)/.16)),w=6.5+(8.6-6.5)*t;return[-(z-.03)*w,y<-.10?-.12+(y+.49)/.39*2.45:2.33+(y+.10)*9.6,x*w*(1+.18*t)]}},
 // one root, sawn off: its sawn end at -x; its fingers, which stood one over the other, are laid out flat
 fig_root:{want:7000,err:.0026,size:2048,tint:[.92,.94,1],to:(x,y,z)=>{const X=-z*6.3,t=Math.min(1,Math.max(0,(X+.4)/2)),s=t*t*(3-2*t);return[X,(y+.055)*6.0*(1-.66*s)-.03+.02*s,x*6*(1+.4*s)+(y+.01)*13*s]}},
 // the inn on the platform of the Lone Fig: roof, counter, table. Its counter and its lamps look along +z
 fig_inn:{want:32000,err:.0026,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*9.4,(y+.238)*9.4-.03,x*7.2]},
 // --- the temple road. Laid on its back, the tops of its slabs about at nought
 paving_moss:{raw:'paving',want:15000,err:.0026,size:3072,tint:[.92,.93,.96],drop:(x,y,z)=>x<(Math.max(Math.abs(y),Math.abs(z))>.462?-.02:-.088),to:(x,y,z)=>PAVE(x,y,z)},
 ...Object.fromEntries(Object.entries(SINGLE).map(([k,q])=>[k,{raw:'paving',want:2600,err:.004,size:2048,tint:[.92,.93,.96],drop:(x,y,z)=>x<-.02||!inside(q,z*1000+490,490-y*1000),to:(x,y,z)=>{const p=PAVE(x,y,z,4),m=middle(q);return[p[0]-(m[0]-490)/1000*4.08,p[1],p[2]-(m[1]-490)/1000*4.08]}}])),
 // --- the camp and the shore. Nothing but work. camp_kit is three sculpts in one file, set side by side (camp.mjs joins them)
 'camp-fire':{want:14000,err:.008,size:2048,tint:[1,1,1],raw:'camp_fire',to:(x,y,z)=>[-1.42-z*1.78,-.03+(y+.092)*2.1,-.1+x*1.78]},
 'camp-tools':{want:10000,err:.0024,size:2048,tint:[1,1,1],raw:'camp_tools',to:(x,y,z)=>{const a=.10,X=-z*2.45,Z=x*2.45;return[.95+X*Math.cos(a)+Z*Math.sin(a),(y+.039)*2.45-.015,.82-X*Math.sin(a)+Z*Math.cos(a)]}},
 'camp-baskets':{want:16000,err:.012,flags:['Prune'],size:2048,tint:[1,1,1],raw:'camp_baskets',to:(x,y,z)=>[.92-z*1.75,(y+.177)*1.75-.02,-.86+x*1.75]},
 // ridge along x, one long side to +z
 leaf_roof:{want:56000,err:.007,flags:['Prune'],size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*5.1,(y+.291)*5.56-.04,x*4.97]},
 // along x. Its rollers lie across, on the ground
 raft:{...WOOD,want:26000,err:.0024,size:3072,to:(x,y,z)=>[x*9.18,(y+.165)*7.6-.08,z*7.05]},
 // along x, its broken end at +x; sunk a little, for the sand has it
 raft_hull:{...WOOD,want:20000,err:.0024,size:3072,to:(x,y,z)=>[x*8.16,(y+.077)*13.2-.14,z*11.0]},
 // the brook's four stones out of one sculpt: the water stands at nought, the top, laid level, is .22 over it. [lowest and highest x, z of the stone | its top as it lies askew: along x, along z, height | how much broader]
 ...Object.fromEntries(Object.entries({a:[-.446,-.186,-.226,.062,.0947,.1199,.0895,1],b:[-.194,.14,-.49,-.148,.1897,.1209,.1126,1],c:[-.062,.222,.169,.49,.1255,.0631,.0893,1],d:[.272,.446,-.137,.25,.078,.0529,.0826,1.4]}).map(([k,[x0,x1,z0,z1,u,v,h,b]])=>{const X=(x0+x1)/2,Z=(z0+z1)/2,e=.02;return['step_stone'+(k==='a'?'':'_'+k),{raw:'stepping_stones',want:2400,err:.004,size:1024,tint:[1,1,1],drop:(x,y,z)=>!STONE[k](x,z),to:(x,y,z)=>[-(z-Z)*4,.22+(y-h-u*(x-X)-v*(z-Z))*4,(x-X)*4*b]}]})),
 // --- two houses, seen with their roofs on: what counts lies open in front of them, on the side of +z
 // the middle of its dome at nought; the floor of its court, .20 high, from the door to z 7.6. Sunk .17 into the ground
 warm_room:{want:26000,err:.0026,size:4096,tint:[1,1,1],to:(x,y,z)=>[-z*12,(y+.287)*11.6-.17,(x+.15)*12]},
 // pressed together from front to back, its floor laid level, the foot of the ladder drawn out so that it leans
 stilt_house:{want:52000,err:.007,size:4096,tint:[1,1,1],flags:['Prune'],to:(x,y,z)=>{const Y=(y-.017*x+.254)*11.9-.10;/* all feet reach the ground */return[-z*12.6,Y<1.2?1.2-(1.2-Y)*1.25:Y,(x<.375?x*8.6:3.225+(x-.375)*15.5)+.5]}},
 // --- the first meadow, outside the Shore Gate
 // a dry-stone wall, 3.00 from piece to piece, .95 high. Tripo laid two rows of cope stones a metre and a half thick: the better half is kept and stands with its own back
 field_wall:{want:5200,err:.006,size:2048,tint:[.94,.95,.97],drop:(x,y,z)=>x<.10,snap:(x,y,z)=>[x<.104?.10:x,y,z],copies:[{flip:true,to:(x,y,z)=>[x,y,-z]}],to:(x,y,z)=>[-z*3.13,(y+.119)*4.0-.03,(x-.10)*2.4]},
 // whole on the left (-x), down to its lowest course on the right; its stones have rolled to the front
 field_wall_end:{want:10500,err:.005,size:2048,tint:[.94,.95,.97],to:(x,y,z)=>[-z*3.13,(y+.130)*3.7-.03,(x+.057)*4]},
 field_wall_gap:{want:8000,err:.005,size:2048,tint:[.94,.95,.97],to:(x,y,z)=>[-z*3.06,(y+.06)*3.2-.04,x*3.06]},
 // three slabs out of one sculpt, each round its own middle
 ...Object.fromEntries(Object.entries({'':[-.237,.127,.182,.49],_b:[-.148,.058,-.254,.151],_c:[-.004,.238,-.49,-.273]}).map(([n,[x0,x1,z0,z1]])=>['old_slab'+n,{raw:'old_slabs',want:3000,err:.004,size:1024,tint:[.60,.60,.57],matt:.5,drop:(x,y,z)=>!(z>z0-.01&&z<z1+.01),to:(x,y,z)=>[-(z-(z0+z1)/2)*4.6,(y+.102)*4.6-.25,(x-(x0+x1)/2)*4.6]}])),
 // one stone of a waystone, lying along x
 old_drum:{want:9000,err:.004,size:2048,tint:[.92,.90,.93],to:(x,y,z)=>[x*1.53,(y+.368)*1.53-.13,z*1.53]},
 // a low dish, its edge pressed under the ground
 // --- the Quarry King's court. Painted straight from above: the sculpts of the groove and of the sunk place stand upright, their good face at +x; only that face is kept. They lie ON the watch floor, whose carving stands up to .10 (few points .13): the lowest stone that is to be seen is therefore at .11, the rim goes down through it
 king_groove:{want:9000,err:.0024,size:2048,tint:KING,drop:x=>x<-.02,to:GROOVE},
 // the same, bent round a middle eight metres to its far side (-z)
 king_groove_bend:{raw:'king_groove',want:9000,err:.0024,size:2048,tint:KING,drop:x=>x<-.02,to:(x,y,z)=>bend(GROOVE(x,y,z),8)},
 king_sunk:{want:12000,err:.0026,size:2048,tint:KING,drop:x=>x<-.015,to:(x,y,z)=>{const r=Math.hypot(y,z);return[-z*4.5,x<-.002?-.05:.16+(x-.012)*(x>.012?2.1:.5)-Math.max(0,r-.455)*2.2,-y*4.5]}},
 king_hole:{paint:SOIL,want:12000,err:.0026,size:2048,tint:KING,matt:.5,drop:(x,y)=>y<-.044,to:(x,y,z)=>{const r=Math.hypot(x,z);return[-z*3.9,.17+(y+.033)*(r<.24?1.6:1.5)-Math.max(0,r-.455)*2.4,x*3.9]}},
 // the slab that was in it; its four hair-thin roots under the edge stay in the ground
 // the same three without the slabs round them, for the carved floor: only the wound, its rim uneven and going down through the carving, which runs up to it
 king_scar:{raw:'king_groove',want:5000,err:.0022,size:2048,tint:KING,drop:(x,y,z)=>x<-.02||y<-.13||y>.145,to:SCAR},
 king_scar_bend:{raw:'king_groove',want:5000,err:.0022,size:2048,tint:KING,drop:(x,y,z)=>x<-.02||y<-.13||y>.145,to:(x,y,z)=>bend(SCAR(x,y,z),8)},
 king_scar_hit:{raw:'king_sunk',want:8000,err:.0024,size:2048,tint:KING,drop:(x,y,z)=>x<-.015||Math.hypot(y,z)>.42,to:(x,y,z)=>{const r=Math.hypot(y,z),e=r-.245-.075*wob(Math.atan2(y,z),5)*1.2;return[-z*4.5,x<-.002?-.05:.112+(x-.012)*(x>.012?1.7:.5)-Math.max(0,e)*1.1,-y*4.5]}},
 king_scar_hole:{raw:'king_hole',paint:SOIL,want:8000,err:.0024,size:2048,tint:KING,matt:.5,drop:(x,y,z)=>y<-.044||Math.hypot(x,z)>.40,to:(x,y,z)=>{const r=Math.hypot(x,z),e=r-.235-.05*wob(Math.atan2(x,z),3);return[-z*3.9,.112+(y+.033)*1.35-Math.max(0,e)*1.3,x*3.9]}},
 king_slab:{want:4500,err:.0028,size:1024,tint:KING,matt:.5,to:(x,y,z)=>[-z*1.75,(y+.055)*1.55,x*1.75]},
 king_heap:{want:20000,err:.0026,size:2048,tint:[.88,.84,.77],to:(x,y,z)=>[-z*4.3,(y+.085)*5.2-.02,x*4.3]},
 king_trunk:{want:17000,err:.0026,size:2048,tint:[.74,.76,.78],paint:(q,i)=>{const g=(q[i]*.3+q[i+1]*.6+q[i+2]*.1)*.42;for(let k=0;k<3;k++)q[i+k]=q[i+k]*.58+g},to:(x,y,z)=>[x*6.2,(y+.073)*6.2-.06,z*6.2]},
 hog_wallow:{want:9000,err:.003,size:2048,matt:.72,tint:[.50,.46,.42],to:(x,y,z)=>{const e=(x/.31)**2+(z/.49)**2;return[-z*4.3,(y+.033)*2.6+.035-Math.max(0,e-.60)*.5,x*4.3]}},
 // these go to <raw>/<name>/thin.glb; meadow.mjs adds the shoots and the loose hay
 old_stump:{want:14000,err:.004,size:2048,tint:[.92,.92,.95],to:(x,y,z)=>[-z*2.25,(y+.197)*2.6-.06,x*2.25]},
 hay_heap:{want:14000,err:.008,flags:['Prune'],size:2048,tint:[1.12,1.05,.92],to:(x,y,z)=>[-z*3.27,(y+.259)*4.0-.05,x*3.27]},
 // pushed over along its own length, one end sunk
 hay_rack:{want:20000,err:.009,flags:['Prune'],size:2048,tint:[1.12,1.05,.88],to:(x,y,z)=>{const Y=(y+.251)*3.7-.06;return[-z*3.2+.13*Y-.10,Y+z*.10,x*3.7]}},
 // not a model of its own: the stem plants.mjs takes apart. 2.9 m high
 'fern-trunk':{want:7000,err:.03,flags:['Prune'],size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.956,(y+.491)*2.956,x*2.956]}};
PIECES['rim-wave']=round('road_wall_wave',[0,2,3,7,8,11,12,14]);PIECES['rim-broken']=round('road_wall_broken',[1,5,10]);PIECES['rim-wave'].raw='road_wall_wave';PIECES['rim-broken'].raw='road_wall_broken';
