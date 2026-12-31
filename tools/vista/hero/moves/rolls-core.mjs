// What rolls.mjs plays, the same offline and in the page. sweep(E,cases,o): E {F,A,h,THREE,step(dt),fresh(case),rest?()}
//  a case: {n, l, r, press:[what ..], hold?, roll?}   press: 'l' 'r' 'lr' one after the other, each while the one before is about to strike. hold: how long the last button stays down. roll 'away': from free, so long (s) after the last press
//  it rolls: early (in the wind-up), hit (asked for as it strikes, done as soon as the rules let him), late (just before it is over); 0, 90, -90 and 180 degrees from where he strikes
//  told: jump, how much the speed of a joint changes from one picture to the next (m/s, seen from his middle), over the first .30 s of the roll; turn, how far his chest turns in one picture (degrees); way, everything the rules know of that roll
export const sweep=async(E,cases,o={})=>{const {F,A,h,THREE:T,step}=E,H=A.hands,names=['Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand'],out=[],V=()=>new T.Vector3(),at=n=>V().setFromMatrixPosition(h.b[n].matrixWorld),q=new T.Quaternion();let sd=1;const R=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/2**32;
 for(const c of cases)for(const when of c.roll==='away'?['away']:c.press.length?(o.when||['early','hit','late']):['free'])for(const deg of o.degs||[0,90,-90,180])for(const uneven of o.uneven||[0,1]){
  await E.fresh(c);sd=7;let W=[0,0],lead=!!c.walk;F.auto=()=>{F.hp=100;F.safe=Math.max(F.safe,.0);F.aim.set(F.pos.x,F.pos.y+.9,F.pos.z+7);F.input.seen=true;return W};const dt=()=>uneven?(R()<.15?.026+R()*.007:.008+R()*.012):1/60;if(lead)W=[0,1];for(let i=0;i<24;i++)step(1/60);
  let k=0,sw=null,n=0,t=0,held=null,asked=null,began=null,was=null,wv=null,wq=null,wt=0,free=0,ask0=null;const press=p=>{F.cd=0;for(const b of p)H.press(b);if(k<c.press.length-1||!c.hold)for(const b of p)H.release(b);else held=[p,t]},J=[0,'',0],Tn=[0,0],series=[],way=[];const last=()=>k>=c.press.length;
  if(c.press.length){press(c.press[k]);k++}const go=()=>{W=[Math.sin(deg/57.29578),Math.cos(deg/57.29578)];F.cd=0;F.input.queue('dodge')};
  for(let i=0;i<360;i++){const d=dt();t+=d;const s=F.state==='slash'?F.sw:null;if(s&&s!==sw){sw=s;n++}if(held&&t-held[1]>=c.hold){for(const b of held[0])H.release(b);held=null}
   if(!last()&&s&&n===k&&F.st>(s.hit<9?s.hit*.6:.14)){press(c.press[k]);k++}
   if(asked===null){const on=last()&&s&&(n>=c.press.length||F.st<.02),hit=s?(s.hit<9?s.hit:c.hits||.25):0,charging=held&&t-held[1]>.02;
    if(when==='free'?t>.05:when==='away'?t>c.after:when==='early'?on&&F.st>=(charging?(c.hold||0)*.6:Math.min(.4*(s.wind||.1),.06)):when==='hit'?on&&!held&&F.st>=hit:on&&!held&&s.end<9&&F.st>=s.end-.045||last()&&!s&&F.state==='free'&&n>0){asked=t;ask0=[F.state,+F.st.toFixed(3)];go()}}
   else if(began===null&&F.state!=='dodge')go();
   step(d);if(began===null&&F.state==='dodge'){began=t;W=[Math.sin(deg/57.29578),Math.cos(deg/57.29578)]}
   const O=h.root.position,P=names.map(x=>at(x).sub(O)),v=was&&P.map((p,i)=>p.clone().sub(was[i]).divideScalar(d)),Q=h.b.Spine2.getWorldQuaternion(new T.Quaternion()),turn=wq?Q.angleTo(wq)*57.3:0;
   if(began!==null){const a=t-began;way.push([F.pos.x.toFixed(4),F.pos.z.toFixed(4),F.state,F.st.toFixed(4),F.safe.toFixed(3),F.cd.toFixed(3),F.face.toFixed(3)].join());if(a<=.30){if(v&&wv)v.forEach((x,i)=>{const j=x.distanceTo(wv[i]);if(j>J[0]){J[0]=j;J[1]=names[i];J[2]=a}});if(turn>Tn[0]){Tn[0]=turn;Tn[1]=a}}if(a>.9)break}else if(asked!==null&&t-asked>2.2)break;
   was=P;wv=v;wq=Q}
  for(const b of ['l','r'])H.release(b);let x=0;for(const ch of way.join(';'))x=(Math.imul(x,31)+ch.charCodeAt(0))|0;out.push({n:c.n,when,deg,uneven,from:sw?.clip||'-',st:ask0,rolled:began===null?null:+(began-asked).toFixed(3),jump:+J[0].toFixed(1),of:J[1],at:+J[2].toFixed(3),turn:+Tn[0].toFixed(0),way:x+':'+way.length});if(E.rest&&out.length%6===0)await E.rest()}
 return out};
