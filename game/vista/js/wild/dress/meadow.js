/* THE FIRST MEADOW, from the Shore Gate to the Nine Arches: what lies on both sides of the Carved Road between metre 28 and 230, set by hand with the meadow's own kit (assets/world/green/, group 8 of its kit.json). carved-road.js takes it in; metres along the road and beside its middle, + right, - left, as there.
   As he walks it: kept land by the gate (a hay rack, a haycock, turf with drifts of tall grass), then four old field walls that come up to the road from both sides, each with more of it gone than the one before. Hogs have come through the first and lie behind it. One fallen drum of a waystone. In the cutting the slabs of an older road lead off into the grass, and two hollow stumps are the first sign of trees.
   The walls run across the picture, not along the road: what one sees of them is their mossy top */
/* ---- grasses ---- a drift, clump by clump, the first in its middle: a wild oat, waist high  b cocksfoot  c Yorkshire fog, knee high  d dry tussock  y yarrow  k knapweed  g agrimony  . nothing. wide: metres from one to the next. Nothing tall comes nearer to the slabs than two metres, they are mown there */
const GRASS={a:['meadow_grass',5.9],b:['meadow_grass_b',5.6],c:['meadow_grass_c',4.7],d:['meadow_grass_d',4.4],y:['herb_yarrow',4.7],k:['herb_knapweed',4.9],g:['herb_agrimony',4.9]},
 clump=(c,m,o,i)=>{const [kind,near]=GRASS[c],q=o<0?-1:1;return[kind,m,q*Math.max(Math.abs(o),near),{turn:(i*137+m*41+o*29)%360,s:[1,.86,1.12,.94,1.2,.82,1.05][(i*3+Math.round(Math.abs(m)*2))%7]}]},
 drift=(m,o,plan,wide=.74)=>[...plan].flatMap((c,i)=>{if(!GRASS[c])return[];const r=wide*Math.sqrt(i)*[1,1.12,.9,1.05,.96][i%5],a=i*2.39996+m;return[clump(c,m+Math.cos(a)*r*1.15,o+Math.sin(a)*r*.95,i)]});
/* ---- field walls ---- across the road at metre m: what stands at o beside it lies .23 o nearer to the gate, and so the wall runs level through the picture. A letter is a piece of three metres, from the road outward: W whole  > the end of it, broken away from the road  < broken toward the road  g only its lowest stones, one steps over it  . nothing */
const SKEW=.23,STEP=3/Math.hypot(1,SKEW),TURN=Math.atan(SKEW)*57.296,along=(m,o)=>[m-SKEW*o,o],FIRST=6.95,
 wall=(m,side,plan)=>[...plan].flatMap((c,i)=>{const o=side*(FIRST+i*STEP),[a,b]=along(m,o),/* +x of a piece looks to the left */left=-TURN,out=side<0?left:left+180;return c==='W'?[['field_wall',a,b,{turn:left+(i%2?180:0)}]]:c==='>'?[['field_wall_end',a,b,{turn:out}]]:c==='<'?[['field_wall_end',a,b,{turn:out+180}]]:c==='g'?[['field_wall_gap',a,b,{turn:left+(i%2?180:0)}]]:[]}),
 /* what grows at its foot: from o on, one each .8 metres, d metres before it (toward the gate: minus) or behind it */
 foot=(m,o,d,plan)=>[...plan].flatMap((c,i)=>GRASS[c]?[(([a,b])=>clump(c,a+d+[.1,-.12,.05,-.05][i%4],b,i))(along(m,o+(o<0?-1:1)*i*.8))]:[]),
 post=m=>[-1,1].map(s=>['road_wall_post',...along(m,s*5.02),{turn:0}]);
/* ---- trodden ground ---- a sheet of it, and the same spot torn open in the painted ground under it, so that no grass comes through: [metre, beside, turn, long?, size, lifted]. A sheet is flat: where the ground bends under it only the painted earth (false) */
const BARE=[/* before the rack and the haycock */[34.5,-8.0,10,0,.9],[42.5,-8.6,60,0,.85,false],/* through the first wall, and on to where they lie */[52.9,10.9,84,0,.92,false],[58.3,9.9,97,0,.95],[61.6,9.6,90,1,.9,false],/* half under the wallow's end */[70.8,9.5,80,0,.8,false],
 /* the cart's way through the second wall */[104.9,-12.6,92,0,.9],[109.2,-12.7,86,0,.9],[101.6,-12.2,80,1,.9,false],/* and out to the right */[99.6,11.6,95,0,.9],[104.0,12.0,84,0,.9],/* the third */[147.6,-13.0,80,0,.8],[139.2,10.4,100,1,.9,false],[142.6,10.2,84,0,.8,false]],
 sheet=([m,o,turn,long,s=1,y=0])=>[long?'earth_trodden_b':'earth_trodden',m,o,{turn,s,y}],under=([m,o,turn,long,s=1])=>{const a=turn/57.296,l=(long?1.5:1.0)*s;return{line:[[m-Math.sin(a)*l,o+Math.cos(a)*l],[m+Math.sin(a)*l,o-Math.cos(a)*l]],half:(long?.55:1.02)*s}};
export const WALLOW={m:67,o:9.6,turn:84};
/* they lie level */export const level=[{at:[-109.3,126.8],r:2.7,y:45.51,soft:4.5}];
export const torn=[...BARE.map(under),{line:[[65.6,9.5],[68.4,9.7]],half:1.45}];
export const things=[
 /* ---- 28 to 58: kept land by the gate ---- */
 ['hay_rack',37.4,-8.3,{turn:12}],['hay_heap',45.0,-10.4,{face:128}],
 ...BARE.filter(b=>b[5]!==false).map(sheet),
 ...drift(39.5,-9.6,'abaabca'),...drift(39.4,-6.2,'cbc',.7),...drift(47.4,-11.4,'aabab'),...drift(43.6,-13.8,'bac'),
 ...drift(30.6,-6.9,'bcabcyc'),...drift(31.5,-12.4,'aabacb'),...drift(35.2,-14.5,'aabbaca'),...drift(40.4,-5.4,'cyyc',.6),...drift(44.4,-6.6,'bkckcac'),...drift(48.9,-7.6,'aabacbcc'),...drift(50.6,-5.1,'cdc'),...drift(51.8,-11.8,'kbckck'),...drift(55.3,-6.1,'bcyyc'),...drift(41.5,-17,'aabbaab'),...drift(51.5,-16.3,'aababca'),
 ...drift(30.2,6.6,'bcbgc'),...drift(33.4,5.4,'cyyd',.6),...drift(37.6,7.0,'abacbc'),...drift(41.2,5.3,'cdc'),...drift(45.0,6.8,'bbcacgb'),...drift(48.4,5.2,'yycd',.6),...drift(51.6,6.8,'abcbc'),...drift(38.6,12.4,'bbabc'),...drift(46.6,16.4,'aabbab'),...drift(54.4,14.9,'bgcb'),
 /* ---- 58: the first wall, whole to the left; to the right the hogs have pushed through it ---- */
 ...post(58),...wall(58,-1,'WWWWWWWW'),...wall(58,1,'>g<WWWW'),
 ...foot(58,-6.6,-.95,'abacbaab.abbaabab'),...foot(58,-6.3,1.0,'cbyybcab.bbgabbab'),...foot(58,12.8,-.95,'bacbaabgb'),...foot(58,13.4,1.0,'bbacbbab'),...drift(56.3,7.1,'bcd',.5),...drift(59.6,7.2,'dcb',.5),
 /* ---- 58 to 104: the open meadow, the wallow, the drum ---- */
 ['hog_wallow',WALLOW.m,WALLOW.o,{turn:WALLOW.turn}],...[[64.0,7.9],[65.8,7.2],[68.6,7.1],[71.6,7.4],[63.9,11.6],[66.2,12.3],[69.4,12.1],[72.6,11.4],[60.3,11.8]].map(([m,o],i)=>clump('dbdcbbdbd'[i],m,o,i)),...drift(66.0,14.6,'bbabcba'),...drift(74.8,11.2,'abbcba'),...drift(75.2,6.9,'cbyyc'),
 ['old_drum',71.6,-7.6,{turn:28}],['old_slab_c',70.1,-6.5,{turn:70}],...drift(73.2,-8.4,'baabc',.62),...drift(69.4,-7.5,'dcd',.6),
 ...drift(62.6,-7.2,'bcabcc'),...drift(65.4,-11.4,'kabkckbk'),...drift(66.6,-5.4,'cyyd',.6),...drift(68.8,-15.2,'aabaabba'),...drift(77.0,-5.9,'cbcyyc'),...drift(76.6,-12.8,'aabacbka'),...drift(82.0,-7.8,'bkckbca'),...drift(81.4,-15.4,'aabbaaba'),...drift(86.4,-5.5,'cdcy'),...drift(61.6,-16.2,'babaab'),
 ['hay_heap',88.6,-10.4,{face:146,s:.94}],...drift(91.2,-11.2,'abab'),...drift(85.8,-8.2,'dcbdc',.7),...drift(94.6,-5.9,'bcacbyc'),...drift(97.4,-11.2,'aabkabc'),...drift(91.6,-17,'aabbaca'),
 ...drift(81.6,6.6,'abcbcgc'),...drift(84.2,11.2,'aabbaba'),...drift(87.6,5.4,'cyycd',.6),...drift(92.2,7.0,'bbcacb'),...drift(95.0,13.4,'aabbabb'),...drift(97.8,5.9,'ckkcb',.66),...drift(79.6,14.8,'babba'),
 /* ---- 104: the second: a cart's way through it on the left, two pieces gone on the right ---- */
 ...post(104),...wall(104,-1,'W>g<WW>'),...wall(104,1,'>gg<W>'),
 ...foot(104,-6.4,-.95,'bacba'),...foot(104,-6.4,1.0,'cabyyb'),...foot(104,-16.0,-.95,'abaabbga'),...foot(104,-15.6,1.0,'bbababb'),...foot(104,16.2,-.95,'babbab'),...foot(104,15.8,1.0,'abbgba'),...drift(100.9,7.3,'dcb',.55),...drift(104.6,7.5,'cbd',.55),
 /* ---- 104 to 143: down into the cutting ---- */
 ...drift(108.4,-5.7,'cbcyc'),...drift(111.6,5.9,'bcabcc'),...drift(114.8,-7.4,'abacbab'),...drift(113.6,-12.2,'aabbaa'),...drift(117.4,6.2,'yycbd',.66),...drift(119.6,11.0,'aabbcba'),...drift(122.6,-6.4,'bcbkkc'),...drift(125.2,-12.0,'aabacab'),...drift(126.8,6.6,'abcbgc'),...drift(131.6,-6.9,'bacbd'),...drift(133.2,10.6,'aabbaab'),...drift(134.4,5.6,'cdcy',.6),...drift(138.4,-9.6,'aababcb'),
 /* ---- 143: the third, more gap than wall ---- */
 ...post(143).slice(1),...wall(143,-1,'>.g<W'),...wall(143,1,'g>.g<'),
 ...foot(143,-6.6,-.95,'bacb'),...foot(143,-16.2,-.95,'abbaab'),...foot(143,-16.2,1.0,'babab'),...foot(143,18.4,-.95,'babab'),...foot(143,9.6,1.0,'bagb'),...drift(144.0,-10.4,'dbcd',.7),
 /* ---- 143 to 230: an older road goes off into the grass; the first stumps ---- */
 ...[['old_slab',157.6,6.5,18],['old_slab_b',160.0,7.5,64],['old_slab',162.9,8.2,104],['old_slab_c',165.2,9.9,30],['old_slab_b',167.4,9.4,150]].map(([k,m,o,turn])=>[k,m,o,{turn}]),...[[158.7,6.9],[161.5,8.1],[161.2,6.8],[164.1,8.3],[166.3,9.2],[158.9,8.2],[168.6,10.2],[165.9,10.9]].map(([m,o],i)=>clump('dcddcdcd'[i],m,o,i)),
 ...drift(149.6,-6.6,'bcacb'),...drift(152.8,-11.0,'aabbaab'),...drift(154.6,6.3,'cbyyc'),...drift(163.0,12.4,'aababba'),...drift(167.8,-6.6,'abcbkkc'),...drift(172.4,-11.2,'aabbaab'),...drift(173.0,7.2,'bcbacb'),...drift(177.6,-6.0,'cdcyy',.64),...drift(179.8,11.4,'aabbabga'),...drift(184.2,-7.8,'bacbab'),
 /* the cutting, nearer to the road: company for who walks down it */
 ...[[108.8,6.2,'cbyc'],[115.6,5.6,'bccb'],[120.8,-5.9,'cdcb'],[124.0,6.4,'bkckc'],[129.4,-6.3,'abcbyc'],[130.2,8.4,'aabcb'],[136.8,7.4,'bacbgc'],[137.6,-6.2,'cbdcy'],[140.4,5.6,'cyyd'],[146.4,6.4,'bcabc'],[147.2,-5.7,'cbcd'],[151.8,7.8,'abbacb'],[152.4,-7.4,'bacbkc'],[157.0,-5.8,'cyycb'],[158.2,10.4,'aabbab'],[161.0,-7.0,'abcbc'],[164.0,5.6,'cdyc'],[168.8,6.4,'bcacb'],[171.0,-5.6,'cdcb'],[172.0,10.0,'aabba'],[176.4,8.6,'abbcgc'],[181.6,6.0,'ckkcb'],[181.0,-6.4,'bacbc'],[185.6,10.6,'aabbab'],[187.2,-5.8,'cbyyc'],[194.0,6.0,'bcdc'],[197.4,-6.4,'abcbc'],[199.2,9.8,'abbab'],[205.2,-5.8,'cbdc'],[206.4,6.0,'cyyc'],[213.4,-6.0,'bacbc'],[216.8,8.8,'aabb'],[224.2,6.4,'bcbc'],[227.0,-6.0,'cbc']].flatMap(([m,o,p])=>drift(m,o,p)),
 ['old_stump',190.2,8.6,{face:128}],...drift(192.6,9.8,'abab'),...drift(188.0,7.2,'cgcd',.7),...drift(193.0,-7.0,'bcabc'),...drift(197.6,6.2,'cbcyc'),
 ...wall(206,-1,'..>g'),...wall(206,1,'.g'),...foot(206,-12.6,-.95,'abgba'),
 ...drift(201.8,-9.2,'aabbaab'),...drift(203.6,9.4,'abbab'),...drift(209.4,-6.2,'bcbd'),...drift(214.0,9.4,'aabgb'),...drift(209.8,7.3,'dcb',.6),...drift(216.6,-9.2,'aababba'),...drift(219.6,6.2,'bcbcd'),
 ['old_stump',211.6,8.4,{face:146,s:.9}],...drift(222.6,-9.0,'bagbab')];
/* single clumps out in the open turf, and dry tussocks: the only ones here that a rule sets */
const NOT=[{spot:[67,9.6,3.6]},{spot:[37.4,-8.3,2.6]},{spot:[45,-10.4,2.6]},{spot:[88.6,-10.4,2.5]}];
export const spread=[{band:[29,112,4.9,17],every:2.1,share:.34,kind:['meadow_grass_c','meadow_grass_c','meadow_grass_d','meadow_grass_b'],s:[.62,.95],not:NOT,seed:3},{band:[29,112,-18,-4.9],every:2.1,share:.34,kind:['meadow_grass_c','meadow_grass_c','meadow_grass_d','meadow_grass_b'],s:[.62,.95],not:NOT,seed:5},{band:[112,230,5,15],every:2.4,share:.34,kind:['meadow_grass_c','meadow_grass_b','meadow_grass_d'],s:[.62,.95],not:NOT,seed:7},{band:[112,230,-15,-5],every:2.4,share:.34,kind:['meadow_grass_c','meadow_grass_b','meadow_grass_d'],s:[.62,.95],not:NOT,seed:9}];
