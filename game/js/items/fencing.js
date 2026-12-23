import { bearing } from './rail.js';

// Seconds in the existing melee clock. Pace affects footwork and the sword together.
const sequence = [
  { iris:1, dir:1, wind:.034, hit:.098, dodge:.116, again:.237, end:.36, travel:.93, reach:2.40, width:.24, power:.82 },
  { iris:2, dir:-1, wind:.066, hit:.142, dodge:.179, again:.30, end:.435, travel:.48, reach:2.24, arc:1.28, power:1 },
  { iris:3, dir:1, wind:.105, hit:.204, dodge:.248, again:.455, end:.565, travel:1.92, reach:2.68, width:.42, power:2 }
];
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const {sin,cos,hypot}=Math;
export function beginIris(g,input) {
  const w=sequence[g.far>0 && g.sw.iris ? g.sw.iris%3 : 0], p=g.pos;
  const range=w.travel+w.reach*g.P.reach;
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
  const stride=Number.isFinite(gap) ? Math.min(w.travel,Math.max(0,gap-1.13)) : w.travel*.68;
  g.lunge=Math.min(stride,Math.max(0,g.spells.open(p.x,p.z,p.y+1.18,g.turn,stride+.4)-.4));
  g.hero.irisStride=g.lunge;
  g.irisStart=g.face;
  g.state='slash'; g.st=0; g.sw=w; g.did=g.whoosh=false;
  g.path=null; g.far=0; g.hero.stop(.06);
  return true;
}

export function advanceIris(g,dt) {
  const w=g.sw,t=g.st;
  if(!g.did) {
    const d=g.turn-g.irisStart;
    g.face=g.irisStart+Math.atan2(sin(d),cos(d))*smooth(t/Math.min(.09,w.hit*.82));
  }
  if(!g.whoosh && t>=w.wind*.64){
    g.whoosh=true;
    g.snd.play('swing',{pick:[0,4,2][w.iris-1],r:[1.65,1.32,.97][w.iris-1],g:.76,w:.08});
    g.noise(7);
  }
  if(t>=w.end && g.did)g.state='free';
  // Integrate the distance, including the last partial frame before contact.
  const start=w.wind*(w.iris===3?.68:.26);
  const step=u=>smooth((u-start)/(w.hit-start));
  return dt>0 ? g.lunge*(step(t)-step(t-dt*g.P.pace))/dt : 0;
}

export function resolveIris(g) {
  if(g.did || g.st<g.sw.hit)return;
  // Show the instant of contact during hit-stop even if a long frame crossed it.
  g.did=true; g.face=g.turn; g.st=g.sw.hit;
  g.far=g.sw.iris===3 ? 0 : .72/g.P.pace;
  g.irisFX.stroke(g);
  g.strike();
}

export function withinIris(g,t) {
  const w=g.sw,p=g.pos,x=t.x-p.x,z=t.z-p.z,d=hypot(x,z);
  if(d>w.reach*g.P.reach+t.r || Math.abs((t.y??p.y)-p.y)>1.8)return false;
  const along=x*sin(g.face)+z*cos(g.face);
  if(along<0)return false;
  if(w.arc ? along<cos(w.arc)*d : Math.abs(x*cos(g.face)-z*sin(g.face))>w.width+t.r)return false;
  return g.spells.open(p.x,p.z,p.y+1.18,Math.atan2(x,z),d)>=d;
}
