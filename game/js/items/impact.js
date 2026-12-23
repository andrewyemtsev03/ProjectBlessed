// Capture the killing blow before the player can turn, chain or switch weapons.
// Use the local tangent for a sweep and the actual shot line for a projectile.
export function launch(g,f,shotX,shotZ){
  if(!f.dead || f.flight)return;
  const {shot,combo}=g.gear.weapon,w=g.sw;
  let x=shotX,z=shotZ,distance,lift;
  if(shot){
    distance=shot.pierce?3.25:shot.fan?2.42:1.25;
    lift=shot.pierce?.42:shot.fan?.32:.14;
  }else{
    const blood=combo==='blood', slam=blood && w.stage===3;
    const direct=w.width || slam, spin=combo==='dusk' && w.stage===3;
    const rise=w.stage===2 && !!combo;
    const a=direct?g.face:Math.atan2(f.x-g.pos.x,f.z-g.pos.z);
    // Iris rises from the outside hip across the chest despite its back-cut bonus.
    const side=direct?0:combo==='iris'?1:w.dir, out=direct?1:spin?.48:.38;
    x=Math.sin(a)*out+Math.cos(a)*side;
    z=Math.cos(a)*out-Math.sin(a)*side;
    distance=w.secondary?3.65:spin?2.92:slam?2.35:blood?2.05:combo==='dusk'?2:1.48;
    lift=w.secondary?.71:slam?.105:rise?.49:spin?.39:.21;
  }
  const length=Math.hypot(x,z);
  if(!(length>.001))return;
  const mass=f.hound?1:.82;
  f.flight={x:x/length,z:z/length,distance:distance*mass,peak:lift*mass,
    time:0,air:Math.sqrt(8*lift*mass/24),lift:0,lean:0};
}

export function moveBody(g,f,dt){
  const v=f.flight;
  if(!v)return;
  const end=v.air+.18, t=v.time, next=Math.min(end,t+dt);
  // Integrate the braking curve exactly, then sweep in short steps against the town.
  const travel=v.distance*((1-t/end)**2-(1-next/end)**2);
  const n=Math.ceil(travel/.12);
  for(let i=0;i<n;i++){
    const dx=v.x*travel/n,dz=v.z*travel/n;
    const p={x:f.x+dx,z:f.z+dz,y:f.y};
    g.push(p,f.hound?.5:.4);
    g.limitFoe?.(p);
    if(Math.abs(f.hgt(p.x,p.z)-f.hgt(f.x,f.z))>.38 ||
       (p.x-f.x)*dx+(p.z-f.z)*dz<=0 || Math.hypot(p.x-f.x,p.z-f.z)>.2){
      v.distance=0;break;
    }
    f.x=p.x;f.z=p.z;
  }
  v.time=next;
  const u=Math.min(1,next/v.air);
  v.lift=4*v.peak*u*(1-u);
  v.lean=Math.sin(Math.PI*u)*Math.min(.24,.1+v.peak*.24);
  if(t<v.air && next>=v.air){
    g.snd.thud(.54+v.peak,[f.x,f.z]);
    g.scatter(f.x,f.hgt(f.x,f.z)+.06,f.z,9,[0x90785c,0x655344,0xa59683],
      {dx:v.x,dz:v.z,v:1.15,h:.05,up:1.45,l:.36,s:R=>[.035,.04+R()*.08,.035]});
  }
  if(next>=end)f.flight=null;
}
