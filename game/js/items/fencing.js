import { bearing } from './rail.js';

// Seconds in the existing melee clock. Pace affects footwork and the sword together.
const sequence = [
  { stage:1, dir:1, wind:.034, hit:.098, dodge:.116, again:.237, end:.36, travel:.93, reach:2.40, width:.24, power:.82 },
  { stage:2, dir:-1, wind:.066, hit:.142, dodge:.179, again:.30, end:.435, travel:.48, reach:2.24, arc:1.28, power:1 },
  { stage:3, dir:1, wind:.105, hit:.204, dodge:.248, again:.455, end:.565, travel:1.92, reach:2.68, width:.42, power:2 }
];
const reap = [
  { stage:1, dir:1, wind:.113, hit:.213, dodge:.265, again:.365, end:.665, travel:1.04, reach:2.1, arc:1.52, power:1.22 },
  { stage:2, dir:-1, wind:.072, hit:.182, dodge:.248, again:.352, end:.66, travel:.64, reach:2.14, arc:1.67, power:1.38 },
  { stage:3, dir:1, wind:.148, hit:.322, dodge:.428, again:.659, end:.93, travel:1.08, reach:2.32, arc:Math.PI, power:2.4 }
];
const cleave = [
  { stage:1, dir:1, wind:.119, hit:.212, dodge:.264, again:.391, end:.94, travel:1.04, reach:2.15, arc:1.32, power:1 },
  { stage:2, dir:-1, wind:.083, hit:.19, dodge:.247, again:.371, end:.69, travel:.58, reach:2.07, arc:1.18, power:1.13 },
  { stage:3, dir:1, wind:.176, hit:.312, dodge:.389, again:.586, end:.92, travel:1.17, reach:2.28, arc:.81, power:1.81 }
];
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const {sin,cos,hypot}=Math;
export function beginCombo(g,input,secondary=false) {
  const moves={dusk:reap,iris:sequence,blood:cleave}[g.gear.weapon.combo];
  const w=secondary ? g.gear.weapon.secondary.move : moves[g.far>0 && g.sw.stage ? g.sw.stage%3 : 0], p=g.pos;
  const range=w.travel+w.reach*(secondary?1:g.P.reach);
  const angle=bearing(g,input,range+.6);
  // A small amount of help for thin targets. Reacquire on each click, then commit.
  let score=.30, gap=Infinity;
  for(const t of g.targets()){
    if(t.burst)continue;
    const x=t.x-p.x,z=t.z-p.z,d=hypot(x,z), a=Math.atan2(x,z);
    if(d>range+t.r || d<.01)continue;
    const error=Math.acos(Math.max(-1,Math.min(1,cos(a-angle))));
    const rating=error+d*.008-((t===g.hover || t===g.goal) ? .25 : 0);
    if(rating<score){score=rating;gap=d-t.r;g.turn=a;}
  }
  if(!Number.isFinite(gap))g.turn=angle;
  // Leave room for the blade at close range. A miss takes a shorter step.
  const stride=Number.isFinite(gap) ? Math.min(w.travel,Math.max(0,gap-(moves===reap?1.38:1.13))) : w.travel*.68;
  g.lunge=Math.min(stride,Math.max(0,g.spells.open(p.x,p.z,p.y+1.18,g.turn,stride+.4)-.4));
  g.hero.comboStride=g.lunge;
  g.comboStart=g.face;
  if(w.secondary)g.snd.play('clank',{r:.52,g:.69,w:.19});
  g.state='slash'; g.st=0; g.sw=w; g.did=g.whoosh=false;
  g.path=null; g.far=0; g.hero.stop(.06);
  return true;
}

export function advanceCombo(g,dt) {
  const w=g.sw,t=g.st;
  if(!g.did) {
    const d=g.turn-g.comboStart;
    g.face=g.comboStart+Math.atan2(sin(d),cos(d))*smooth(t/Math.min(.09,w.hit*.82));
  }
  if(!g.whoosh && t>=w.wind*.64){
    g.whoosh=true;
    if(g.gear.weapon.combo==='blood'){
      const heavy=w.stage>=3;
      g.snd.play('swing',{pick:w.dir<0?5:1,r:heavy?.56:.74,g:1.08,w:.16});
      g.snd.play('swing',{pick:3,r:heavy?.84:1.07,g:heavy?.83:.51,w:.12,wait:(w.hit-t)*.52/g.P.pace});
    }else if(g.gear.weapon.combo==='dusk') {
      const big=w.stage===3;
      g.snd.play('swing',{pick:big?1:w.dir>0?2:5,r:big?.61:.78,g:1.1,w:.16});
      g.snd.play('swing',{pick:3,r:big?.86:1.09,g:.52,w:.12,wait:big?.168:.075});
    } else g.snd.play('swing',{pick:[0,4,2][w.stage-1],r:[1.65,1.32,.97][w.stage-1],g:.76,w:.08});
    g.noise(7);
  }
  if(t>=w.end && g.did)g.state='free';
  // Integrate the distance, including the last partial frame before contact.
  const start=w.wind*({blood:.78,dusk:.69}[g.gear.weapon.combo] ?? (w.stage===3?.68:.26));
  const step=u=>smooth((u-start)/(w.hit-start));
  return dt>0 ? g.lunge*(step(t)-step(t-dt*g.P.pace))/dt : 0;
}

export function resolveCombo(g) {
  if(g.did || g.st<g.sw.hit)return;
  // Show the instant of contact during hit-stop even if a long frame crossed it.
  g.did=true; g.face=g.turn; g.st=g.sw.hit;
  g.far=g.sw.stage>=3 ? 0 : .72/g.P.pace;
  if(g.sw.secondary)g.cd.secondary=g.gear.weapon.secondary.cooldown;
  g.comboFX.stroke(g);
  g.strike();
  if(g.gear.weapon.combo==='blood' && g.attack.landed){
    if(g.sw.secondary){
      const amount=g.drops*3;
      if(g.P.k.vessel)g.P.ward+=Math.min(amount,Math.max(0,g.P.max-g.P.ward));
      else if(amount)g.mend(amount);
      g.drops=0;
    }else if(g.attack.cost)g.drops=Math.min(3,g.drops+1);
  }
}

export function withinCombo(g,t) {
  const w=g.sw,p=g.pos,x=t.x-p.x,z=t.z-p.z,d=hypot(x,z);
  if(d>w.reach*(w.secondary?1:g.P.reach)+t.r || Math.abs((t.y??p.y)-p.y)>1.8)return false;
  const along=x*sin(g.face)+z*cos(g.face);
  if(!w.arc && along<0)return false;
  if(w.arc ? w.arc<Math.PI && along<cos(w.arc)*d : Math.abs(x*cos(g.face)-z*sin(g.face))>w.width+t.r)return false;
  return g.spells.open(p.x,p.z,p.y+1.18,Math.atan2(x,z),d)>=d;
}
