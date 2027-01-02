/* The keys and the lines of help of deep-grey.html. It hears the keys first, before the fight does (E is a relic's there, V a view's) */
import {FOES} from '../fight-foes.js';import {TRIAL} from './place.js';
for(const f of Object.values(FOES))if(f.gpu)f.place=f.gpu;globalThis.DEEP=TRIAL;
const $=s=>document.querySelector(s),SAY=[null,
 ['The wave','Go down the pipe, up the screen. The wind blows in your face; when it stops, the sea is six seconds away. Here in the Swallow it is spent and only wets your boots. Further down it hits for 14 and carries you back: be on a rib. A pale vein in the floor leads to each: its broad end is where it is dry.','<b>4</b> let the wind stop now &nbsp; <b>5</b> torch in the hand, or not &nbsp; <b>6</b> start at the other end'],
 ['The sinking floor','Walk onto the disc. <b>E</b> at the lever takes off the brake. It falls 10 m in 16 s and five Rope men swing over; then the brake bites and the rest goes slowly. Watch the face under your feet: the weight that has risen beyond the edge draws its shadow over it, from one closed eye to the other.','<b>E</b> at a lever: down, up, or call it'],
 ['The turn, and walking back','Follow the finger to the right and then the road: the view turns with you. Then walk back toward the camera: after two seconds the picture runs 3 m ahead of you.','<b>O</b> a held key keeps its way while the view turns']];
const OUT='Now you go out again, toward the camera. The sea comes from behind: the wind stops, and the walls up the screen turn blue before you see it.',tell=()=>{const n=TRIAL.n,[a,b0,c]=SAY[n],b=n===1&&BREATH.out?OUT:b0,e=TRIAL.eye,at=k=>k?'on':'off';$('#now').innerHTML=`<b>${n}. ${a}.</b> ${b}`;$('#deep-keys').innerHTML=`<b>1</b> <b>2</b> <b>3</b> the trials &nbsp; ${c}${n===3?` (${at(e?.hold)})`:''} &nbsp; <b>V</b> help of the camera: ${at(e?.help)} &nbsp; <b>H</b> hide these lines`};
TRIAL.on=tell;tell();
/* at a lever */let at='';setInterval(()=>{const F=TRIAL.F,l=TRIAL.ready&&TRIAL.n===2&&!F.fallen&&!TRIAL.lift.moves&&TRIAL.lift.lever(F.pos),s=l?l.on==='disc'?'take off the brake':(l.on==='in'?0:1)===TRIAL.lift.to?'':'call the floor':'';if(s!==at){at=s;$('#lever').innerHTML=s?'<b>E</b> '+s:''}},150);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!TRIAL.ready)return;const k=e.code,F=TRIAL.F,stop=()=>e.stopImmediatePropagation();const d=/^Digit([1-6])$/.exec(k);
 if(d){stop();if(e.repeat)return;if(d[1]==='4'){if(TRIAL.n===1){const q=TRIAL.wave;q.begin(DEEPs(F),.05)}}else if(d[1]==='5')TRIAL.torch();else if(d[1]==='6'){if(TRIAL.n===1){BREATH.out=!BREATH.out;TRIAL.go(1)}}else TRIAL.go(+d[1])}
 else if(k==='KeyE'&&TRIAL.n===2&&!F.fallen&&TRIAL.lift.lever(F.pos)){stop();if(!e.repeat)TRIAL.lift.pull(F.pos)}
 else if(k==='KeyV'){stop();if(!e.repeat){TRIAL.eye.help=!TRIAL.eye.help;tell()}}
 else if(k==='KeyO'){stop();if(!e.repeat){TRIAL.eye.hold=!TRIAL.eye.hold;tell()}}},true);
import {BREATH} from './ground.js';const DEEPs=F=>BREATH.near(F.pos.x,F.pos.z)?.s??0;
