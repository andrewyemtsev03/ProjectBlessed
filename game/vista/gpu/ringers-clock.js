// The tower clock of the ringers' gallery. Its pendulum decides: once in every swing (clock_tick to the one side, clock_tock to the other, 1.6 s apart) the escape wheel is let go by half a tooth, and all that hangs on it jerks forward by as much and shivers to a stop, the hands with it. Every 24th time the works catch up (clock_ratchet) and the long hand falls forward by a whole minute: that is to be seen from the far wall.
// Which wheel turns which stands in props.json (clock_frame.works). calls: every beat is told to the sound as a detail of its own; it is iron on brass, nothing else
const TAU=Math.PI*2,G=9.81;
export class Works{
 constructor(works,calls){const P=this.P=works.parts;this.calls=calls;this.L=P.pendulum.length;this.w=Math.sqrt(G/this.L);this.ph=0;this.n=0;this.x=0;this.v=0;this.to=0;this.min=664;this.m=664;/* four minutes past eleven */this.mv=0;this.hang=Object.keys(P).filter(k=>P[k].axis==='swing').map((k,i)=>({...P[k],a:[.004*(i-1),0],s:[0,0],k:G/P[k].length,ph:i*1.7}));this.turn(0)}
 // where the mesh of two wheels stands: a tooth of one in a gap of the other
 turn(a){const P=this.P,A={escape:a},of=n=>{if(n in A)return A[n];const w=P[n],b=w.by&&P[w.by];if(!b)return A[n]=0;const t=of(w.by);if(w.axis==='x'){/* round the corner: the crown wheel is driven by the pinion on that arbor */return A[n]=-t*w.pinion/w.teeth}const f=Math.atan2(w.at[1]-b.at[1],w.at[0]-b.at[0]);return A[n]=f+Math.PI-Math.PI/w.teeth+(f-t)*b.teeth/w.teeth};
  for(const n in P){const w=P[n];if(w.still||w.hand||w.axis==='swing'||n==='pendulum'||n==='great_l')continue;const r=of(n);if(w.axis==='x')w.g.rotation.x=r;else w.g.rotation.z=r}
  // the great wheel on the left has no neighbour on the right: it goes as fast as its fellow
  const l=P.great_l,t=-(of('great_r')||0);A.great_l=t;l.g.rotation.z=t;for(const n of ['upper_l','lower_l']){delete A[n];P[n].g.rotation.z=of(n)}delete A.drum;P.drum.g.rotation.x=of('drum')}
 // somebody ran into the weights, or struck them
 push(x,z,dx,dz,k){const o=this.P.pendulum.g.parent.position;let hit=false;for(const h of this.hang){const X=o.x+h.at[0]-x,Z=o.z+h.at[2]-z,d=Math.hypot(X,Z);if(d<.75){h.s[0]+=dx*k*(1-d/.75);h.s[1]+=dz*k*(1-d/.75);hit=true}}return hit}
 step(dt,t){const P=this.P;this.ph+=dt*this.w;const p=P.pendulum;p.g.rotation.z=Math.sin(this.ph)*p.swing;const n=Math.floor((this.ph-.35)/Math.PI);if(n!==this.n){this.n=n;this.to+=TAU/P.escape.beat/2;const a=this.P.escape,o=a.g.parent.position;this.calls.push(['detail',n&1?'clock_tick':'clock_tock',[o.x+a.at[0],a.at[1],o.z+a.at[2]]]);this.mv+=6;if(n%24===0){this.min++;this.calls.push(['detail','clock_ratchet',[o.x+P.drum.at[0]+.7,P.drum.at[1],o.z+P.drum.at[2]]])}}
  // stiff wheels, a little play: quick, then two small swings back
  for(let i=0;i<4;i++){const h=dt/4;this.v+=((this.to-this.x)*2600-this.v*38)*h;this.x+=this.v*h}this.turn(this.x);
  /* minutes: a heavy hand on a little play */for(let i=0;i<4;i++){const h=dt/4;this.mv+=((this.min-this.m)*420-this.mv*17)*h;this.m+=this.mv*h}P.hand_minute.g.rotation.z=-this.m/60*TAU;P.hand_hour.g.rotation.z=-this.m/720*TAU;
  for(const h of this.hang){for(let i=0;i<2;i++){h.s[i]+=(-h.k*Math.sin(h.a[i])-h.s[i]*.22+(i?0:.010*Math.sin(t*.7+h.ph)))*dt;h.a[i]=Math.max(-.35,Math.min(.35,h.a[i]+h.s[i]*dt))}h.g.rotation.z=h.a[0];h.g.rotation.x=-h.a[1]}}
}
