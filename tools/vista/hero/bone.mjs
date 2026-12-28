// The Giant's Bone: both his arms are huge, of bone and sinew, and what he holds is as long as a wagon. His body stays a man's. How he bears it when it comes (bone_grow), how he stands under it (bone_idle), and the slow crushing blows.
// The poses are made for the GIANT's arm (its lengths and its fist from game/vista/assets/relics/bone, hold.giant), written onto the turns of his own bones: whoever hangs the giant's arm on those turns has the fist and the blade exactly where they are set here. His own thin arm would not reach them; it is not seen while the bone holds him.
// Every blow: the body goes first and winds itself up, the blade follows late, crosses in three or four pictures, and takes him with it.
//   A    the blade [azimuth (+ his left), height, 0, 1] in the world. Behind him and over his head it goes on past 90: [180,150] is the same as [0,30]
//   size how grown the arm is at a time of the clip (wear.js: grow)
import {grabbed} from './grabbed.mjs';
export const TIP=5.87,GRIP={r:[-.11983,.23106,-.03815]};
const g=(x,y,z)=>[x,y,z,1],a=(az,el)=>[az,el,0,1],f=(x,z,y=.135)=>[x,y,z,1],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)};
const ARMS={dw:1,LD:1,Re:[-.35,-.35,-.6],Le:[.35,-.35,-.6]};
// wide and low, the arms spread, the left foot in front; the blade is held out to his right, off the ground, the torch up on the left
const HOME={...ARMS,y:.72,x:.02,z:-.03,r:[13,-20,0],s:[20,-12,2],h:[-22,30,0],RH:g(-1.42,.93,-.22),A:a(-104,-3.5),LH:g(1.22,1.42,.38),Ld:[.52,.85,.08],LF:f(.44,.34),RF:f(-.44,-.38),lp:0,rp:0,lw:10,rw:-40};
const over=k=>({...k,A:a(k.A[0]+180,180-k.A[1])});
// where the sweep has thrown him: the blade far round on his left, he twisted after it, the right foot has had to come along
const SWEPT={y:.70,x:.10,z:.10,r:[16,46,-4],s:[20,40,-6],h:[-14,-42,0],RH:g(.98,1.08,1.02),A:a(128,3),LH:g(.55,1.35,-1.22),Ld:[.25,.85,-.45],LF:f(.42,.42),RF:f(-.26,.30),lp:0,rp:0,lw:26,rw:14,Re:[-.15,-.7,.7],Le:[.3,-.5,-.4]};
export const BONE={
 bone_idle:{len:3.4,loop:1,fade:.2,events:[],keys:[[0,HOME],
  [.95,{y:.70,s:[23,-13,2],h:[-25,31,0],RH:g(-1.42,.87,-.21),A:a(-104.5,-3.9),LH:g(1.22,1.36,.38)}],
  [1.75,{y:.724,s:[18,-12,2],h:[-20,30,0],RH:g(-1.42,.94,-.22),A:a(-104,-3.2),LH:g(1.22,1.43,.38)}],
  // it sinks, and he heaves it up again
  [2.25,{y:.685,x:.0,r:[15,-19,-2],s:[25,-10,0],h:[-28,27,0],RH:g(-1.42,.76,-.19),A:a(-103,-4.6),LH:g(1.22,1.40,.37)}],
  [2.62,{y:.735,x:.03,r:[12,-21,1],s:[17,-14,4],h:[-19,32,0],RH:g(-1.40,1.00,-.23),A:a(-104.5,-2.4),LH:g(1.23,1.45,.38)}],[3.4,'first']]},
 // the arms tear out of him, the weight comes at once and pulls him down between them; then his legs take it
 bone_grow:{len:1.2,fade:.08,size:t=>cl((t-.10)/.54),grown:.90,events:[[.22,'foot_down','right'],[.36,'foot_down','left'],[.60,'weight_down']],keys:[
  [0,{...ARMS,dw:1,LD:0,RH:[-.40,.95,.25,0],LH:[.45,1.25,.35,0],A:a(-16,-21),LF:f(.08,.30),RF:f(-.06,-.24)}],
  [.13,{y:.90,r:[-4,-4,0],s:[-8,0,0],h:[-18,0,0],RH:[-.52,1.12,.26,1],A:a(-34,-12),LH:[.50,1.22,.30,1],LD:1,Ld:[.3,.95,.1],RF:f(-.25,-.32,.21),rp:10}],
  [.22,{y:.84,z:-.04,r:[2,-8,0],s:[-12,-4,0],h:[-30,4,0],RH:g(-.62,1.16,.14),A:a(-58,-8),LH:g(.62,1.26,.20),RF:f(-.44,-.38),rp:0,rw:-40}],
  [.32,{y:.80,r:[10,-10,0],s:[6,-6,0],h:[-28,8,0],RH:g(-.66,1.02,.10),A:a(-74,-7),LH:g(.66,1.15,.24),Ld:[.6,.8,.1],LF:f(.26,.34,.21),lw:10}],
  [.42,{y:.70,z:.02,r:[24,-12,0],s:[28,-8,0],h:[-14,10,0],RH:g(-.90,.70,.14),A:a(-84,-6),LH:g(.88,.78,.32),Ld:[.85,.5,.12],LF:f(.44,.34)}],
  [.58,{y:.585,z:.06,r:[34,-12,2],s:[40,-6,0],h:[4,8,0],RH:g(-1.24,.40,.12),A:a(-92,-3.6),LH:g(1.22,.44,.42),Ld:[.93,.32,.15]}],
  [.68,{y:.575,r:[34,-13,2],s:[42,-7,0],h:[-8,12,0],RH:g(-1.27,.385,.08),A:a(-95,-3.4),LH:g(1.24,.42,.42)}],
  [.86,{y:.70,z:-.02,r:[18,-19,-1],s:[24,-12,2],h:[-32,28,0],RH:g(-1.40,.78,-.12),A:a(-102,-5.4),LH:g(1.25,1.02,.42),Ld:[.70,.70,.12]}],
  [1.0,{y:.755,z:-.04,r:[10,-22,1],s:[13,-14,4],h:[-22,34,0],RH:g(-1.40,1.06,-.26),A:a(-105,-1.6),LH:g(1.22,1.52,.36),Ld:[.48,.87,.08]}],[1.2,HOME]]},
 // the right hand, first: all the way round, breast-high
 bone_sweep_r:{button:'r',step:0,len:2.15,fade:.10,wind:.10,hit:.645,cut:.74,flow:1.0,again:.88,free:.50,power:.9,on:'body',l:[[0,.20],[.55,1.72],[1.92,2.15]],r:[[0,.69],[.88,1.28],[1.66,2.15]],keys:[[0,HOME],
  [.20,{y:.70,x:-.06,z:-.10,r:[16,-42,2],s:[20,-30,4],h:[-20,56,0],RH:g(-1.40,.92,-.55),A:a(-128,-2.5),LH:g(.82,1.34,1.14),Ld:[.35,.92,.15]}],
  [.42,{y:.665,x:-.12,z:-.16,r:[16,-58,4],s:[20,-46,6],h:[-18,74,0],RH:g(-1.16,1.02,-1.08),A:a(-166,-1),LH:g(.30,1.28,1.36),Ld:[.2,.95,.2],LF:f(.36,.36,.24),lp:-8}],
  [.49,{y:.655,x:-.08,z:-.08,r:[18,-36,3],s:[20,-46,5],h:[-20,62,0],RH:g(-1.28,1.02,-.86),A:a(-161,-1),LH:g(.46,1.30,1.36),LF:f(.42,.48,.20)}],
  [.55,{y:.64,x:0,z:.03,r:[20,-10,0],s:[20,-34,2],h:[-22,34,0],RH:g(-1.44,.98,-.08),A:a(-130,-1),LH:g(.98,1.32,.96),Ld:[.4,.9,-.1],LF:f(.42,.42),lp:0,lw:26}],
  [.60,{y:.64,x:.03,z:.10,r:[20,12,-1],s:[22,-10,-2],h:[-22,4,0],RH:g(-1.12,.96,.92),A:a(-74,-1),LH:g(1.24,1.34,.06)}],
  [.645,{y:.645,x:.05,z:.13,r:[20,26,-2],s:[22,8,-3],h:[-22,-16,0],RH:g(-.42,.97,1.42),A:a(-14,-1),LH:g(1.12,1.34,-.60),Ld:[.35,.9,-.25]}],
  [.69,{Re:[-.3,-.6,.5],y:.65,x:.07,z:.14,r:[19,37,-3],s:[22,24,-4],h:[-20,-30,0],RH:g(.42,1.0,1.42),A:a(47,0),LH:g(.80,1.34,-1.02),RF:f(-.44,-.38)}],
  [.75,{y:.665,r:[18,44,-4],s:[21,36,-6],h:[-16,-40,0],RH:g(.86,1.04,1.16),A:a(100,1.5),LH:g(.62,1.34,-1.16),RF:f(-.41,-.22,.19),rp:24,rw:-20}],
  [.82,{_:1,RF:f(-.29,.24,.185),rp:4}],
  [.88,SWEPT],
  [1.02,{y:.72,r:[14,50,-4],s:[18,42,-5],RH:g(.98,1.14,1.02),A:a(136,5)}],
  // and he has to bring it home, over in front of him
  [1.28,{y:.76,x:.05,z:-.02,r:[10,34,-2],s:[14,24,0],h:[-16,-24,0],RH:g(.72,1.24,1.28),A:a(82,24),Re:[-.5,-.6,.2],LH:g(1.00,1.30,-.70),Ld:[.4,.9,-.2],RF:f(-.26,.30),LF:f(.42,.42),lw:26}],
  [1.50,{y:.775,x:.02,z:-.05,r:[10,12,0],s:[14,6,2],h:[-18,0,0],RH:g(-.18,1.26,1.42),A:a(24,29),LH:g(1.18,1.34,-.20),RF:f(-.36,-.02,.22),rw:-14}],
  [1.61,{_:1,RF:f(-.43,-.32,.18)}],[1.66,{_:1,RF:f(-.44,-.38),rw:-40}],
  [1.72,{y:.75,x:.0,z:-.04,r:[12,-6,0],s:[18,-4,2],h:[-20,16,0],RH:g(-.98,1.16,1.02),A:a(-38,17),LH:g(1.24,1.36,.14),LF:f(.42,.42)}],
  [1.82,{_:1,LF:f(.43,.38,.18)}],
  [1.94,{y:.725,x:.01,z:-.03,r:[14,-17,0],s:[22,-10,2],h:[-23,27,0],RH:g(-1.38,.96,.20),A:a(-84,2),LH:g(1.23,1.40,.32),LF:f(.44,.34),lw:10}],[2.15,HOME]]},
 // and out of its swing, up over his head and down: the ground breaks
 bone_slam_r:{button:'r',step:1,len:1.85,fade:.07,wind:.06,hit:.685,cut:.69,flow:1.04,again:1.04,free:.54,power:1,on:'ground',low:-.16,l:[[.40,1.46],[1.80,1.85]],r:[[0,.18],[.685,1.26],[1.62,1.85]],keys:[[0,SWEPT],
  [.18,{y:.80,x:.08,z:.06,r:[4,34,-3],s:[4,28,-2],h:[-16,-34,0],Re:[-.8,-.2,.5],RH:g(.68,1.62,1.26),A:a(150,24),LH:g(.98,1.05,-.95),Ld:[.75,.55,-.35],LF:f(.40,.10,.22),RF:f(-.26,.30)}],
  [.36,{y:.89,x:.06,z:-.08,r:[-8,2,-4],s:[-14,-4,-6],h:[2,0,0],RH:g(-.66,2.42,.18),A:a(176,48),LH:g(1.32,1.02,-.10),Ld:[.85,.5,0],Re:[-1,.1,-.3],LF:f(.34,-.30,.17),lw:18,RF:f(-.26,.32,.17)}],
  [.40,{_:1,LF:f(.34,-.34)}],
  [.50,{LF:f(.34,-.34),y:.90,x:.06,z:-.10,r:[-13,-10,-4],s:[-20,-10,-6],h:[8,12,0],RH:g(-.72,2.38,-.18),A:a(180,36),LH:g(1.34,1.10,.10),RF:f(-.26,.36,.34),rp:-12}],
  [.57,{y:.86,z:.0,r:[0,-6,-3],s:[-10,-6,-5],h:[-2,8,0],RH:g(-.70,2.46,.46),A:a(180,64),LH:g(1.32,1.12,.10),RF:f(-.26,.48,.32),rp:-8}],
  [.63,{y:.76,z:.13,r:[17,-2,-1],s:[12,-3,-2],h:[-14,4,0],RH:g(-.52,1.86,1.40),A:a(180,121),LH:g(1.28,1.16,-.05),RF:f(-.27,.55,.21),rp:0}],
  [.685,{y:.60,x:.03,z:.20,r:[34,3,0],s:[34,0,0],h:[-28,-2,0],Re:[-1,-.1,.3],RH:g(-.38,.66,1.72),A:a(180,187.4),LH:g(1.22,1.18,-.42),Ld:[.7,.65,-.3],RF:f(-.27,.55)}],
  [.73,{y:.565,z:.21,r:[36,3,0],s:[38,0,0],h:[-30,-2,0],RH:g(-.38,.60,1.70),A:a(180,187.2)}],
  [.77,{y:.60,s:[33,0,0],RH:g(-.38,.67,1.69),A:a(180,186.4)}],
  [.89,{y:.585,z:.20,r:[35,2,0],s:[37,0,0],h:[-22,0,0],RH:g(-.38,.61,1.68),A:a(180,186.6),LH:g(1.24,.98,-.30)}],
  // he puts his back into it and tears it out
  [1.08,{y:.62,z:.10,r:[28,-6,0],s:[36,-6,0],h:[-30,8,0],RH:g(-.52,.72,1.56),A:a(174,185.4),LH:g(1.28,.92,.0),Ld:[.75,.65,-.05],Re:[-1,.1,-.2]}],
  [1.26,{y:.72,x:-.02,z:-.02,r:[16,-16,0],s:[20,-14,2],h:[-24,26,0],RH:g(-.98,1.02,1.14),A:a(142,181),LH:g(1.28,1.18,.25),RF:f(-.27,.55)}],
  [1.46,{y:.755,x:.0,z:-.04,r:[12,-20,0],s:[16,-14,3],h:[-22,30,0],RH:g(-1.34,1.08,.36),A:a(104,180),LH:g(1.24,1.38,.36),Ld:[.52,.85,.08],LF:f(.34,-.34),RF:f(-.36,.06,.22),rw:-26}],[1.56,{_:1,RF:f(-.43,-.32,.18)}],
  [1.62,{y:.75,RF:f(-.44,-.38),rw:-40,LF:f(.36,-.14,.19),lw:12,RH:g(-1.42,1.0,-.10),A:a(80,181.5),Re:[-.35,-.35,-.6],Le:[.35,-.35,-.6]}],[1.73,{_:1,LF:f(.43,.24,.19)}],[1.80,{_:1,LF:f(.44,.34),lw:10}],[1.85,over(HOME)]]},
};
// Forearm and elbow of so long an arm cannot be found from one picture to the next: it ends in a corner and has to whip out of it. So they are planned over the whole move: what each picture costs by itself (the bend of the wrist, the edge that should go first), and what it costs to get from one to the next.
// A move begins and ends with the arm as he stands (bone_idle), the slam with the arm the sweep leaves him
const planned=giant=>{const D=Math.PI/180,seen={},got={},key=(n,s)=>n+s;return{
 ask:(s,k,c,b,mem,pole,G,edge,n,i)=>{giant(s,k,c,b,{ask:cost=>{const T=[];for(let f=-120;f<=120;f+=15)for(let p=-75;p<=75;p+=15)T.push(cost(f*D,p*D));(seen[key(n,s)]??=[])[i]=T;}},pole,G,edge);return{wrist:0,miss:0}},
 solve(M){const F=17,P=11,at=(f,p)=>f*P+p,far=.16;for(const n in M)for(const s of ['Right','Left']){const T=seen[key(n,s)],N=T.length,first=n==='bone_idle'?null:n==='bone_grow'?null:n==='bone_slam_r'?got[key('bone_sweep_r',s)][Math.round(M.bone_sweep_r.again*M.bone_sweep_r.fps)]:got[key('bone_idle',s)][0],last=n==='bone_idle'?null:got[key('bone_idle',s)][0],pin=(x,q)=>q?2*(((x[0]-q[0])/15)**2+((x[1]-q[1])/15)**2):0,xy=j=>[(j/P|0)*15-120,j%P*15-75];
   if(M[n].loop){/* he only breathes: one place for all of it */let b=0,v=1e9;for(let j=0;j<F*P;j++){const c=T.reduce((a,t)=>a+t[j],0);if(c<v){v=c;b=j}}got[key(n,s)]=T.map(()=>xy(b));continue}
   let V=T[0].map((c,j)=>c+pin(xy(j),first));const back=[];for(let i=1;i<N;i++){const W=new Array(F*P),B=new Int16Array(F*P);for(let f=0;f<F;f++)for(let p=0;p<P;p++){let v=1e9,b=0;for(let a=Math.max(0,f-2);a<=Math.min(F-1,f+2);a++)for(let e=Math.max(0,p-2);e<=Math.min(P-1,p+2);e++){const c=V[at(a,e)]+far*2.25*((a-f)**2+(e-p)**2);if(c<v){v=c;b=at(a,e)}}W[at(f,p)]=v+T[i][at(f,p)];B[at(f,p)]=b;}V=W;back[i]=B;}
   let j=0,v=1e9;V.forEach((c,i)=>{const d=c+pin(xy(i),last);if(d<v){v=d;j=i}});const way=[];for(let i=N-1;i>=0;i--){way[i]=xy(j);if(i)j=back[i][j];}
   /* the steps of the grid are smoothed out */let w=way;if(first)w[0]=first;if(last)w[N-1]=last;for(let r=0;r<60;r++)w=w.map((x,i)=>i&&i<N-1?[0,1].map(k=>(w[i-1][k]+2*x[k]+w[i+1][k])/4):x);got[key(n,s)]=w;}},
 arm:(s,k,c,b,mem,pole,G,edge,n,i)=>giant(s,k,c,b,{fix:got[key(n,s)][i].map(v=>v*D)},pole,G,edge)}};
export const bone=(THREE,node,names,S,hold,idle)=>{const M=Object.fromEntries(Object.entries(BONE).map(([n,m])=>[n,{events:[],...m,az:1,long:G=>1.118+(TIP-1.118)*ss((G-.5)/.5),low:m.low??.04,fps:m.loop?60:120,size:m.size||(()=>1)}])),out={},plan=planned(hold.giant),said=console.log;
 // twice: once to learn what every moment asks of the arms, then with the turns that serve the whole move best
 console.log=()=>{};grabbed(THREE,node,names,S,plan.ask,idle,M);console.log=said;plan.solve(M);const made=grabbed(THREE,node,names,S,plan.arm,idle,M);
 for(const [n,m] of Object.entries(BONE)){const c=made[n];if(m.hit===undefined){out[n]={...c,torch:0,extra:{hand:'both',whole:true,...(m.size?{part:false,grown:m.grown,grow:[.10,.64]}:{})}};continue}
  out[n]={...c,torch:0,own:[{t:m.hit,name:'strike_hits',side:'right'},...[['left',m.l],['right',m.r]].flatMap(([side,q])=>q.filter(([t])=>t>0).map(([t])=>({t,name:'foot_down',side}))),{t:m.hit,name:'impact',side:'right',strength:m.power,hold:.09,on:m.on}].sort((a,b)=>a.t-b.t),timing:{wind:m.wind,hit:m.hit,cut:m.cut,dodge:m.flow,free:m.free,chain:m.again,end:m.len},
   extra:{hand:'r',whole:true,grown:'longsword',button:m.button,step:m.step,plant:{l:m.l,r:m.r},flow_from:m.flow,again_from:m.again,impact:{t:m.hit,hold:.09,strength:m.power,on:m.on}}}}
 return out};
