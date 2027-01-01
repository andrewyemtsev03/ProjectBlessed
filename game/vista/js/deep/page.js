/* The keys and the lines of help of deep-grey.html. It hears the keys first, before the fight does (E is a relic's there, V a view's) */
import {FOES} from '../fight-foes.js';import {TRIAL} from './place.js';
for(const f of Object.values(FOES))if(f.gpu)f.place=f.gpu;globalThis.DEEP=TRIAL;
const $=s=>document.querySelector(s),SAY=[null,
 ['The wave','A wind blows out of the pipe, toward you. When it stops, the sea is six seconds away: get up on one of the pale ribs. On the floor it hits for 14 and carries you off.','<b>4</b> let the wind stop now'],
 ['The sinking floor','Walk onto the disc. <b>E</b> at the lever takes off the brake. It sinks 15 m in 30 s, five Rope men swing over, and the guardian rises on the other end of the ropes.','<b>E</b> at a lever: down, up, or call it'],
 ['The turn, and walking back','Follow the finger to the right and then the road: the view turns with you. Then walk back toward the camera: after two seconds the picture runs 3 m ahead of you.','<b>O</b> a held key keeps its way while the view turns']];
const tell=()=>{const n=TRIAL.n,[a,b,c]=SAY[n],e=TRIAL.eye,at=k=>k?'on':'off';$('#now').innerHTML=`<b>${n}. ${a}.</b> ${b}`;$('#keys').innerHTML=`<b>1</b> <b>2</b> <b>3</b> the trials &nbsp; ${c}${n===3?` (${at(e?.hold)})`:''} &nbsp; <b>V</b> help of the camera: ${at(e?.help)} &nbsp; <b>H</b> hide these lines`};
TRIAL.on=tell;tell();
/* at a lever */let at='';setInterval(()=>{const F=TRIAL.F,l=TRIAL.ready&&TRIAL.n===2&&!F.fallen&&!TRIAL.lift.moves&&TRIAL.lift.lever(F.pos),s=l?l.on==='disc'?'take off the brake':(l.on==='in'?0:1)===TRIAL.lift.to?'':'call the floor':'';if(s!==at){at=s;$('#lever').innerHTML=s?'<b>E</b> '+s:''}},150);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!TRIAL.ready)return;const k=e.code,F=TRIAL.F,stop=()=>e.stopImmediatePropagation();const d=/^Digit([1-4])$/.exec(k);
 if(d){stop();if(e.repeat)return;if(d[1]==='4'){if(TRIAL.n===1){const q=TRIAL.wave;q.begin(DEEPs(F),.05)}}else TRIAL.go(+d[1])}
 else if(k==='KeyE'&&TRIAL.n===2&&!F.fallen&&TRIAL.lift.lever(F.pos)){stop();if(!e.repeat)TRIAL.lift.pull(F.pos)}
 else if(k==='KeyV'){stop();if(!e.repeat){TRIAL.eye.help=!TRIAL.eye.help;tell()}}
 else if(k==='KeyO'){stop();if(!e.repeat){TRIAL.eye.hold=!TRIAL.eye.hold;tell()}}},true);
import {BREATH} from './ground.js';const DEEPs=F=>BREATH.near(F.pos.x,F.pos.z)?.s??0;
