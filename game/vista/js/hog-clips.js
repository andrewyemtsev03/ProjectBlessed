// WHAT THE TUSK HOG DOES, as tables of keys: one for each clip. No three.js, no bones: js/hog-pose.js puts them on the body and lays feet, weight and breath over them.
// A table names only what it moves; everything else goes to its rest (P0). [[when 0..1, value], ...] or one number. s is 1 or -1: the side (play(name,{side})); + is its left
/* THE CHANNELS. Metres: hy hips higher, cy chest higher, fw the trunk forward over the feet, sx to its left, sp feet farther apart, pw fore feet set ahead (braced).
 Degrees: nk the neck dips, hd the head dips (both as they stand in the WORLD, whatever the trunk does), ny neck and head to its left, hr the head's left side up, yw the trunk to its left, bd it bends to its left, ro it rolls (left side up), ar the back humps, jaw, ta the tail lifts, ty the tail to its left, er the ears lie back
 0..1: lk it looks at what it watches, scan it looks about, fh fore legs off the ground, hh hind legs, lie it rests on its trunk, cr the crest stands up, sk it trembles, lp limp, paw the pawing foot is the clip's (pa up 0..1, pz metres ahead) */
export const P0={hy:0,cy:0,fw:0,sx:0,sp:0,pw:0,nk:0,hd:0,ny:0,hr:0,yw:0,bd:0,ro:0,ar:0,jaw:1,ta:0,ty:0,er:0,lk:1,scan:0,fh:0,hh:0,lie:0,cr:0,sk:0,lp:0,paw:0,pa:0,pz:0};
export const NAMES=Object.keys(P0),DEG=new Set(['nk','hd','ny','hr','yw','bd','ro','ar','jaw','ta','ty','er']);
// with what weight each wish is followed: [quick rad/s, still 0..1]. The trunk is heavy, jaw and ears are light
export const WEIGHT={hy:[13,.62],cy:[13,.58],fw:[10,.7],sx:[10,.6],sp:[9,1],pw:[11,.9],nk:[13,.62],hd:[16,.6],ny:[11,.66],hr:[15,.5],yw:[10,.7],bd:[11,.62],ro:[11,.72],ar:[13,.66],jaw:[26,.7],ta:[9,.6],ty:[10,.4],er:[17,.6],lk:[8,1],scan:[5,1],fh:[13,1],hh:[13,1],lie:[9,1],cr:[7,.9],sk:[12,1],lp:[12,1],paw:[22,1],pa:[34,.9],pz:[34,.9]};
// how hard a blow is held to its table, rad/s
export const HARD={toss_wind:20,toss:58,toss_rest:16,charge_wind:17,charge:20,charge_rest:17,crash:42,reel:30,flinch:26,die:16,land:24,thrown:26};
/* seconds, and what the rules may want to know of a clip: loop; next: what follows by itself when it is over (else it holds its last picture); at: {name: 0..1} what is told and when */
export const CLIPS={
 idle:{len:4,loop:1},root:{len:3.4,loop:1,at:{snuff:.10,shove:.38,shove2:.60,chew:.84}},watch:{len:4,loop:1},rest:{len:5,loop:1},shake:{len:1.1,next:'idle',at:{shakes:.1}},
 notice:{len:.7,at:{squeal:.26}},snort:{len:.5,at:{snort:.2}},
 walk:{len:1,loop:1},trot:{len:1,loop:1},run:{len:1,loop:1},circle:{len:1,loop:1},ready:{len:2.6,loop:1},
 /* the wind-up: it drops its head, tears the ground twice behind it with one fore foot, and for the last third of a second is wound up and still */
 charge_wind:{len:1.1,next:'charge',at:{scrape:.24,scrape2:.52,lock:.70}},charge:{len:.9},charge_rest:{len:.95,next:'idle',at:{skid:.04}},
 toss_wind:{len:.55,next:'toss',at:{lock:.62}},toss:{len:.13,next:'toss_rest',at:{hooks:.3}},toss_rest:{len:.8,next:'idle'},
 crash:{len:.5,next:'dazed',at:{knock:.02}},dazed:{len:2.4,loop:1},
 flinch:{len:.4,next:'idle'},reel:{len:.5,next:'idle'},thrown:{len:.6,loop:1},land:{len:.9,at:{}},up:{len:.55,next:'idle'},die:{len:1.3,at:{body_down:.36}},held:{len:1,loop:1}};

const READY={hy:-.02,cy:-.045,nk:14,hd:6,er:20,cr:.8,jaw:3,sp:.03,lk:1,ta:18};
const LOW={hy:-.01,cy:-.10,nk:26,hd:20,er:42,cr:1,jaw:4,ta:34};
export const T={
 /* several ways to stand; which one changes each time round */
 idle:[()=>({nk:4,hd:3,scan:.7,jaw:1}),s=>({hy:-.012,sx:.02*s,ro:2*s,nk:16,hd:10,ny:9*s,scan:.5,bd:5*s,ty:12*s}),s=>({cy:.008,nk:-7,hd:-3,ny:-8*s,hr:4*s,scan:.9,ty:-10*s})],
 watch:[()=>({cy:.014,nk:-16,hd:-5,scan:1,er:-10,jaw:0,cr:.25}),s=>({cy:.01,nk:-12,hd:-2,ny:10*s,hr:5*s,bd:5*s,scan:1,er:-10,jaw:0,cr:.2})],
 /* the snout in the earth: it ploughs, shoves with neck and shoulder, chews */
 root:[s=>({cy:[[0,-.05],[.30,-.06],[.38,-.085],[.46,-.055],[.60,-.085],[.70,-.05],[1,-.05]],hy:.01,fw:[[0,0],[.28,-.02],[.39,.05],[.48,0],[.60,.06],[.72,.01],[1,0]],nk:[[0,40],[.28,42],[.40,35],[.48,42],[.61,34],[.72,38],[.86,30],[1,40]],hd:[[0,38],[.28,44],[.39,20],[.48,42],[.60,16],[.70,32],[.86,26],[1,38]],ny:[[0,0],[.28,-6*s],[.40,8*s],[.60,-9*s],[.8,-4*s],[1,0]],hr:[[0,0],[.3,-4*s],[.39,11*s],[.50,-3*s],[.60,-12*s],[.72,0]],jaw:[[0,2],[.10,6],[.16,2],[.70,3],[.76,13],[.80,3],[.85,13],[.90,3],[.95,11],[1,2]],bd:[[0,0],[.4,6*s],[.6,-6*s],[1,0]],er:8,lk:0,scan:0,ty:[[0,0],[.35,22*s],[.5,-16*s],[.7,10*s],[1,0]],ta:10}),
  /* only smelling along the ground */s=>({cy:-.04,nk:[[0,36],[.3,40],[.6,35],[1,36]],hd:[[0,32],[.12,38],[.24,31],[.36,38],[.5,30],[.62,37],[.76,31],[1,32]],ny:[[0,-10*s],[.35,12*s],[.7,16*s],[1,-10*s]],hr:[[0,0],[.5,5*s],[1,0]],jaw:1,er:4,lk:0,ty:[[0,0],[.2,18*s],[.4,-14*s],[.8,8*s],[1,0]]})],
 /* on its belly, legs under it, chin low */
 rest:[s=>({lie:1,hy:-.6,cy:-.6,fh:1,hh:1,nk:20,hd:10,ny:16*s,bd:12*s,ro:7*s,er:14,lk:0,jaw:0,scan:.12}),s=>({lie:1,hy:-.6,cy:-.6,fh:1,hh:1,nk:26,hd:18,ny:-8*s,hr:6*s,bd:-8*s,ro:-9*s,er:18,lk:0,jaw:0,scan:.08})],
 shake:s=>({cy:-.03,nk:8,hd:6,hr:[[0,0],[.14,24*s],[.26,-26*s],[.38,24*s],[.50,-20*s],[.64,13*s],[.80,-6*s],[1,0]],ro:[[0,0],[.20,-5*s],[.34,6*s],[.48,-6*s],[.62,5*s],[.80,0]],er:[[0,0],[.2,30],[.7,20],[1,0]],sp:.05,cr:.6,ty:[[.3,0],[.45,30*s],[.6,-30*s],[.8,16*s],[1,0]],lk:0}),
 /* up comes the head, the ears forward, and out of an open mouth it squeals, the whole front of it lifted */
 notice:[s=>({cy:[[0,-.02],[.16,-.045],[.34,.05],[.62,.035],[1,.0]],hy:[[0,0],[.34,-.045],[1,-.02]],fw:[[0,0],[.16,-.04],[.36,.03],[1,0]],nk:[[0,6],[.15,18],[.34,-34],[.64,-26],[1,2]],hd:[[0,3],[.14,14],[.34,-26],[.60,-20],[1,3]],hr:[[0,0],[.34,6*s],[.48,-5*s],[.60,5*s],[1,0]],jaw:[[0,1],[.20,6],[.30,27],[.58,23],[.72,5],[1,3]],er:[[0,0],[.3,-14],[.6,18],[1,18]],cr:[[0,0],[.4,1],[1,1]],ta:[[0,0],[.35,50],[1,24]],sk:[[.26,0],[.34,.6],[.6,.4],[.7,0]],sp:.04}),
  s=>({cy:[[0,-.02],[.30,.03],[1,-.03]],yw:[[0,0],[.3,8*s],[1,2*s]],nk:[[0,6],[.28,-24],[.6,-18],[1,8]],hd:[[0,3],[.28,-10],[1,4]],hr:[[0,0],[.3,12*s],[1,2*s]],jaw:[[0,1],[.28,12],[.42,3],[.52,14],[.66,3],[1,3]],er:[[0,0],[.3,-14],[1,16]],cr:1,ta:[[0,0],[.35,40],[1,22]],sp:.05})],
 snort:()=>({nk:[[0,6],[.3,18],[1,10]],hd:[[0,3],[.25,18],[.4,-4],[1,4]],jaw:[[.2,0],[.3,8],[.6,2]],cr:.8,er:20}),
 walk:()=>({nk:12,hd:8,scan:.5,jaw:1,cy:-.01}),trot:()=>({nk:6,hd:5,er:8,cr:.4,jaw:2,cy:-.02,hy:-.02,ta:20}),run:()=>({nk:9,hd:9,er:30,cr:.8,jaw:5,cy:-.05,hy:-.045,ta:38}),
 circle:()=>({...READY,cy:-.05,hy:-.03}),
 ready:[()=>READY,s=>({...READY,nk:20,hd:14,ny:-7*s,hr:6*s,yw:6*s,cy:-.06}),s=>({...READY,nk:5,hd:0,ny:6*s,bd:-6*s,jaw:[[0,3],[.3,9],[.36,2],[.45,9],[.52,2],[1,3]]})],

 charge_wind:s=>({hy:[[0,-.02],[.16,-.01],[.60,-.03],[.74,-.095],[1,-.11]],cy:[[0,-.04],[.14,-.02],[.34,-.10],[.60,-.10],[.76,-.14],[1,-.15]],fw:[[0,0],[.24,-.035],[.52,-.045],[.76,-.13],[1,-.155]],nk:[[0,14],[.14,2],[.30,30],[.60,32],[.76,36],[1,37]],hd:[[0,6],[.14,-4],[.30,24],[.60,26],[.76,31],[1,33]],hr:[[0,0],[.22,9*s],[.38,-7*s],[.52,8*s],[.68,0]],ny:[[0,0],[.24,-7*s],[.52,-6*s],[.72,0]],yw:[[0,0],[.3,-4*s],[.72,0]],
  /* the foot goes up and forward, and rakes back */paw:[[0,0],[.06,1],[.66,1],[.74,0]],pa:[[0,0],[.14,1],[.20,.55],[.25,.02],[.32,.10],[.42,1],[.48,.55],[.53,.02],[.60,.12],[.72,0]],pz:[[0,0],[.15,.17],[.20,.15],[.31,-.25],[.43,.18],[.48,.16],[.60,-.26],[.72,0]],
  jaw:[[0,3],[.3,9],[.5,5],[.8,10],[1,11]],er:[[0,20],[.5,50],[1,55]],cr:1,ta:[[0,18],[.7,46],[1,52]],ar:[[.6,0],[.8,9],[1,11]],sk:[[.66,0],[.78,.8],[1,1]],sp:.05,lk:1}),
 charge:()=>({...LOW,hy:-.045,cy:[[0,-.13],[.2,-.09],[1,-.09]],nk:[[0,37],[.2,30],[1,30]],hd:[[0,33],[.2,27],[1,27]],jaw:8,er:60,ta:55,lk:.15}),
 /* it cannot stop: it sits down on its hocks, all four braced, and comes round */
 charge_rest:s=>({hy:[[0,-.05],[.14,-.17],[.42,-.13],[.75,-.03],[1,-.02]],cy:[[0,-.09],[.14,.0],[.45,-.03],[1,-.04]],fw:[[0,0],[.14,-.13],[.45,-.06],[1,0]],pw:[[0,0],[.10,.16],[.42,.10],[.7,0]],nk:[[0,30],[.16,-4],[.5,8],[1,12]],hd:[[0,27],[.16,-10],[.5,4],[1,6]],ny:[[.3,0],[.55,18*s],[1,0]],hr:[[0,0],[.45,0],[.56,16*s],[.66,-16*s],[.76,10*s],[.9,0]],jaw:[[0,8],[.3,12],[1,3]],er:[[0,60],[.5,20],[1,20]],cr:.9,ta:30,ar:[[0,0],[.15,16],[.5,0]],sp:[[0,0],[.15,.08],[.7,.02]],lk:[[0,.1],[.6,1]]}),

 /* the tusks go down beside his knee, and up */
 toss_wind:s=>({hy:[[0,-.02],[.6,-.03],[1,-.05]],cy:[[0,-.04],[.6,-.14],[1,-.15]],fw:[[0,0],[.62,-.06],[1,-.07]],nk:[[0,14],[.6,40],[1,42]],hd:[[0,6],[.6,34],[1,38]],ny:[[0,0],[.6,-26*s],[1,-30*s]],hr:[[0,0],[.6,-26*s],[1,-30*s]],bd:[[0,0],[.6,-12*s],[1,-14*s]],yw:[[0,0],[.6,-5*s],[1,-6*s]],jaw:[[0,3],[.6,13],[1,15]],er:50,cr:1,ta:34,sk:[[.5,0],[.7,.6],[1,.8]],lk:.35}),
 toss:s=>({hy:-.07,cy:[[0,-.15],[1,.10]],fw:[[0,-.07],[1,.17]],nk:[[0,42],[1,-44]],hd:[[0,38],[1,-52]],ny:[[0,-30*s],[1,24*s]],hr:[[0,-30*s],[1,30*s]],bd:[[0,-14*s],[1,14*s]],yw:8*s,jaw:10,er:50,cr:1,ta:50,fh:[[0,0],[1,.55]],lk:0}),
 toss_rest:s=>({hy:[[0,-.07],[.3,-.05],[1,-.02]],cy:[[0,.11],[.16,.06],[.34,-.09],[.6,-.05],[1,-.04]],fw:[[0,.17],[.3,.10],[1,0]],nk:[[0,-44],[.14,-34],[.38,24],[.7,12],[1,14]],hd:[[0,-52],[.14,-38],[.40,16],[1,6]],ny:[[0,24*s],[.4,4*s],[1,0]],hr:[[0,30*s],[.2,18*s],[.42,-14*s],[.56,10*s],[.72,0]],bd:[[0,14*s],[.5,0]],jaw:[[0,10],[.3,4],[1,3]],fh:[[0,.55],[.12,.3],[.26,0]],er:30,cr:.9,ta:26,lk:[[0,0],[.6,1]]}),

 /* run into something that does not give: the head is stopped, the rump comes on and up, and it sits down */
 crash:s=>({hy:[[0,.03],[.22,.11],[.55,-.10],[1,-.18]],cy:[[0,-.10],[.20,-.17],[.55,-.05],[1,-.05]],fw:[[0,.10],[.22,.06],[.6,-.10],[1,-.10]],nk:[[0,20],[.18,-20],[.5,18],[1,24]],hd:[[0,30],[.16,-30],[.5,14],[1,26]],ny:[[0,0],[.18,20*s],[.6,-16*s],[1,-10*s]],hr:[[0,0],[.18,26*s],[.6,-16*s],[1,-10*s]],ro:[[0,0],[.3,8*s],[1,-5*s]],bd:[[0,0],[.2,16*s],[.6,-8*s],[1,0]],ar:[[0,0],[.2,24],[.6,4],[1,0]],jaw:[[0,8],[.12,26],[.5,10],[1,12]],er:[[0,40],[.2,-20],[.5,40],[1,30]],ta:[[0,50],[.25,70],[1,0]],hh:[[0,0],[.10,.7],[.34,.5],[.50,0]],sp:.09,pw:.10,lk:0}),
 /* it stands, and does not know where: legs apart, the head hanging and going round, the ears loose */
 dazed:s=>({hy:[[0,-.13],[.3,-.08],[.6,-.12],[1,-.13]],cy:[[0,-.05],[.35,-.085],[.7,-.05],[1,-.05]],sx:[[0,0],[.25,.045*s],[.55,-.04*s],[.8,.03*s],[1,0]],nk:[[0,26],[.25,32],[.5,22],[.75,32],[1,26]],hd:[[0,26],[.25,16],[.5,28],[.75,18],[1,26]],ny:[[0,-10*s],[.25,16*s],[.5,8*s],[.75,-18*s],[1,-10*s]],hr:[[0,-10*s],[.2,10*s],[.45,16*s],[.7,-6*s],[1,-10*s]],ro:[[0,-4*s],[.3,5*s],[.6,-4*s],[.8,3*s],[1,-4*s]],jaw:[[0,12],[.5,8],[1,12]],er:[[0,30],[.5,16],[1,30]],sp:.11,pw:.06,lk:0}),

 flinch:s=>({cy:[[0,-.03],[.2,.05],[.5,-.05],[1,-.04]],hy:[[0,-.02],[.2,-.07],[1,-.02]],fw:[[0,0],[.2,-.08],[1,0]],nk:[[0,12],[.2,-22],[.6,4],[1,12]],hd:[[0,6],[.2,-18],[1,6]],ny:[[0,0],[.22,22*s],[1,0]],hr:[[0,0],[.2,12*s],[1,0]],jaw:[[0,3],[.15,20],[.5,8],[1,3]],er:45,cr:1,ta:40,bd:[[0,0],[.2,8*s],[1,0]],lk:[[0,.2],[.6,1]]}),
 /* cut, and it lives: the ribs fold round the blow, the head is thrown to it, the legs cross and catch it */
 reel:[s=>({sx:[[0,0],[.18,-.10*s],[.5,-.05*s],[1,0]],hy:[[0,-.02],[.2,-.09],[.5,-.04],[1,-.02]],cy:[[0,-.04],[.2,-.13],[.5,-.05],[1,-.04]],ro:[[0,0],[.16,13*s],[.42,-6*s],[1,0]],bd:[[0,0],[.15,-22*s],[.42,12*s],[1,0]],ny:[[0,0],[.14,-24*s],[.42,26*s],[1,0]],hr:[[0,0],[.14,26*s],[.4,-14*s],[1,0]],nk:[[0,12],[.15,-14],[.45,18],[1,14]],hd:[[0,6],[.14,-22],[.42,10],[1,6]],jaw:[[0,3],[.10,27],[.45,14],[1,4]],er:[[0,20],[.2,60],[1,20]],ta:[[0,18],[.2,60],[1,20]],cr:1,sp:.06,lk:[[0,0],[.7,1]]}),
  /* from before it: it is stopped and sits back */s=>({hy:[[0,-.02],[.22,-.15],[.55,-.06],[1,-.02]],cy:[[0,-.04],[.18,.06],[.5,-.08],[1,-.04]],fw:[[0,0],[.2,-.14],[1,0]],nk:[[0,12],[.15,-36],[.5,20],[1,14]],hd:[[0,6],[.14,-36],[.45,16],[1,6]],hr:[[0,0],[.15,14*s],[.45,-16*s],[.62,12*s],[1,0]],jaw:[[0,3],[.10,28],[.5,10],[1,4]],ar:[[0,0],[.2,14],[1,0]],er:[[0,20],[.2,60],[1,20]],ta:30,cr:1,pw:[[0,0],[.2,.08],[1,0]],sp:.06,lk:[[0,0],[.7,1]]})],

 /* in the air and dead weight: what it does there is the throw's affair (hog-pose.js: tumbles) */
 thrown:s=>({lp:1,fh:1,hh:1,nk:0,hd:-10,ny:14*s,bd:16*s,jaw:20,er:0,ta:30,lk:0,ar:8}),
 land:s=>({lp:1,lie:1,ro:92*s,hy:-.9,cy:-.9,fh:1,hh:1,nk:[[0,0],[.3,12],[1,4]],hd:[[0,-10],[.3,10],[1,-2]],ny:[[0,10*s],[.25,-10*s],[1,0]],jaw:[[0,20],[.2,26],[1,12]],bd:[[0,10*s],[.3,-8*s],[1,-4*s]],er:10,ta:[[0,30],[.4,0]],lk:0}),
 /* it gets its forelegs under it, and heaves */
 up:s=>({hy:[[0,-.5],[.45,-.30],[.8,-.05],[1,-.02]],cy:[[0,-.45],[.30,-.20],[.7,-.03],[1,-.03]],lie:[[0,1],[.4,.3],[.55,0]],ro:[[0,60*s],[.35,16*s],[.7,0]],fh:[[0,1],[.25,.2],[.4,0]],hh:[[0,1],[.45,.5],[.6,0]],nk:[[0,0],[.3,-20],[.7,14],[1,12]],hd:[[0,0],[.4,-8],[1,6]],jaw:8,er:30,cr:.6,sp:.05,lk:[[0,0],[1,1]]}),
 /* where it stands: the forelegs go from under it, the snout ploughs the ground, and it rolls over on its side; a few kicks, and the last breath goes out of it */
 die:[s=>({lp:[[0,0],[.3,.5],[.6,1]],lie:[[0,0],[.16,.4],[.3,1]],fh:[[0,.2],[.14,.9],[.25,1]],hh:[[0,0],[.22,.5],[.36,1]],cy:[[0,-.06],[.16,-.34],[.30,-.9],[1,-.9]],hy:[[0,-.02],[.16,-.05],[.36,-.9],[1,-.9]],fw:[[0,.04],[.3,.12],[1,.12]],ro:[[0,0],[.16,8*s],[.36,70*s],[.46,96*s],[.56,90*s],[1,91*s]],nk:[[0,14],[.18,24],[.36,-8],[.5,8],[1,4]],hd:[[0,10],[.18,-12],[.4,14],[.55,-2],[1,0]],ny:[[0,0],[.2,10*s],[.45,-10*s],[.6,0],[1,0]],hr:0,jaw:[[0,6],[.15,24],[.4,16],[1,11]],er:[[0,40],[.5,10]],ta:[[0,50],[.4,10],[1,0]],bd:[[0,0],[.3,12*s],[.5,-6*s],[1,-3*s]],lk:0}),
  /* or the hindquarters first */s=>({lp:[[0,0],[.3,.5],[.6,1]],lie:[[0,0],[.16,.4],[.3,1]],fh:[[0,0],[.24,.6],[.36,1]],hh:[[0,.2],[.12,.9],[.24,1]],hy:[[0,-.06],[.18,-.5],[.3,-.9],[1,-.9]],cy:[[0,.02],[.18,.03],[.38,-.9],[1,-.9]],fw:[[0,0],[.3,-.10],[1,-.10]],ro:[[0,0],[.2,-10*s],[.40,-76*s],[.5,-95*s],[.6,-89*s],[1,-90*s]],nk:[[0,4],[.18,-26],[.40,14],[.55,0],[1,2]],hd:[[0,0],[.18,-24],[.42,16],[1,2]],ny:[[0,0],[.2,-16*s],[.45,12*s],[1,0]],jaw:[[0,6],[.12,28],[.4,16],[1,12]],er:[[0,40],[.5,10]],ta:[[0,50],[.4,0]],bd:[[0,0],[.3,-14*s],[.55,4*s],[1,2*s]],lk:0})],
 held:s=>({fh:.7,hh:.6,cy:.02,nk:[[0,-20],[.25,-34],[.5,-14],[.75,-36],[1,-20]],hd:[[0,-20],[.5,6],[1,-20]],ny:[[0,20*s],[.25,-26*s],[.5,24*s],[.75,-20*s],[1,20*s]],hr:[[0,-14*s],[.3,20*s],[.7,-20*s],[1,-14*s]],bd:[[0,10*s],[.5,-12*s],[1,10*s]],jaw:[[0,24],[.5,16],[1,24]],er:50,cr:1,ta:50,lk:0})};
// speeds m/s and seconds a stride they are made for, the part of it a foot stands, when each comes down (left fore, right fore, left hind, right hind), how high it lifts
export const GAITS={walk:{v:1.3,T:.92,duty:.64,at:[.25,.75,0,.5],h:.07},trot:{v:3.0,T:.50,duty:.46,at:[.5,0,0,.5],h:.10},gallop:{v:7.2,T:.37,duty:.29,at:[.47,.60,0,.13],h:.15}};
