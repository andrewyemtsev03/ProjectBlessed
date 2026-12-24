import * as THREE from 'three';

const up=new THREE.Vector3(0,1,0);
const transform=new THREE.Matrix4(), rotation=new THREE.Quaternion(), yaw=new THREE.Quaternion();
const point=new THREE.Vector3(), scale=new THREE.Vector3(1,1,1);

// Freeze the last live pose around its centre of mass. The hound writes world
// matrices directly. The wraith has a skeleton root and three separate props.
function capture(g,f,v){
  if(f.fresh){
    if(f.hound)f.pose(0,g,0,f.face);
    else { f.animate(0,'sleep',false,g); f.swing(0,g); }
  }
  const center=f.hound?f.bones[0].matrixWorld.elements[13]:f.y+1.42;
  v.cy=Math.max(f.y+.32,center);
  const origin=new THREE.Matrix4().makeTranslation(-f.x,-v.cy,-f.z);
  const local=m=>new THREE.Matrix4().multiplyMatrices(origin,m);
  v.lamp=f.lampAt.clone().applyMatrix4(origin);
  if(f.hound){
    v.bones=f.bones.map(b=>local(b.matrixWorld));
  }else{
    v.root=local(f.root.matrix);
    v.props=[f.bell,f.clap,f.mallet].map(o=>[o,local(o.matrix)]);
    f.arcs.visible=false;
  }
  // Project the rig onto the plane of the tumble for ground contact.
  v.points=[];
  for(const b of f.hound?f.bones.slice(0,41):f.bones){
    if(b.matrixWorld.elements[15]===0)continue;
    point.setFromMatrixPosition(b.matrixWorld).applyMatrix4(origin);
    if(point.lengthSq()<10)v.points.push([point.y,point.x*v.x+point.z*v.z]);
  }
  f.u.uLag.value.set(0,0,0);
}

function place(f,v){
  rotation.setFromAxisAngle(v.axis,v.angle).premultiply(yaw.setFromAxisAngle(up,v.twist));
  transform.compose(point.set(f.x,v.cy,f.z),rotation,scale);
  if(f.hound){
    f.bones.forEach((b,i)=>b.matrixWorld.multiplyMatrices(transform,v.bones[i]));
    f.u.uFl.value=f.y+.01;
  }else{
    f.root.matrix.multiplyMatrices(transform,v.root).decompose(f.root.position,f.root.quaternion,f.root.scale);
    f.root.updateMatrixWorld(true);
    for(const [o,m] of v.props){
      o.matrix.multiplyMatrices(transform,m);
      o.matrixWorldNeedsUpdate=true;
    }
  }
  f.skel.update();
  f.lampAt.copy(v.lamp).applyMatrix4(transform);
}

// Commit the launch direction once. A sweep uses the tangent at each enemy.
export function launch(g,f,shotX,shotZ){
  if(!f.dead || f.corpse || (f.door && !f.fling))return; // a door falls over, it does not fly
  const {shot,combo}=g.gear.weapon,w=g.sw;
  let x=shotX,z=shotZ,speed,lift;
  if(shot){
    speed=shot.pierce?32:shot.fan?27:18;
    lift=shot.pierce?14:shot.fan?13:9;
  }else{
    const blood=combo==='blood', slam=blood && w.stage===3;
    const direct=w.width || slam, spin=combo==='dusk' && w.stage===3;
    const rise=w.stage===2 && !!combo;
    const a=direct?g.face:Math.atan2(f.x-g.pos.x,f.z-g.pos.z);
    const side=direct?0:combo==='iris'?1:w.dir, out=direct?1:spin?.4:.22;
    x=Math.sin(a)*out+Math.cos(a)*side;
    z=Math.cos(a)*out-Math.sin(a)*side;
    speed=w.secondary?32:spin?29:slam?26:blood?24:combo==='dusk'?23:19;
    lift=w.secondary?19:slam?8:rise?16:spin?15:11;
  }
  const length=Math.hypot(x,z);
  if(!(length>.001))return;
  x/=length;z/=length;
  if(f.fling)return f.fling(g,x,z,speed,lift);
  const mass=f.hound?1:.94;
  const v=f.flight={x,z,vx:x*speed*mass,vz:z*speed*mass,vy:lift*mass,
    axis:new THREE.Vector3(z,0,-x),angle:0,spin:10+speed*.24,
    twist:0,yawSpeed:(x*Math.cos(f.face)-z*Math.sin(f.face)>0?1:-1)*3.4,
    time:0,bounces:0};
  capture(g,f,v);
  f.corpse=true;f.bar=0;f.st=0;f.glow=0;f.u.uGlow.value=0;
}

function contact(g,f,v,force){
  g.snd.thud(Math.min(1.3,force/12),[f.x,f.z]);
  g.scatter(f.x,f.y+.12,f.z,force>9?16:6,[0x90785c,0x655344,0xa59683],
    {dx:v.vx*.12,dz:v.vz*.12,v:2,h:.08,up:2.3,l:.42,s:R=>[.04,.05+R()*.1,.04]});
}

function advance(g,f,v,h){
  v.time+=h;
  const dx=v.vx*h,dz=v.vz*h;
  const p=point.set(f.x+dx,f.y,f.z+dz);
  g.push(p,f.hound?.5:.4);
  g.limitFoe?.(p);
  const nx=p.x-f.x-dx,nz=p.z-f.z-dz,n=Math.hypot(nx,nz);
  if(n>.0001){
    const into=(nx*v.vx+nz*v.vz)/n;
    if(into<0){
      if(into<-7)contact(g,f,v,-into);
      v.vx-=1.46*into*nx/n;v.vz-=1.46*into*nz/n;
      v.spin*=-.63;
    }
  }
  f.x=p.x;f.z=p.z;f.y=f.hgt(f.x,f.z);
  v.cy+=v.vy*h-20*h*h;v.vy-=40*h;
  v.angle+=v.spin*h;v.twist+=v.yawSpeed*h;
  // Gravity acts on the centre. The lowest part of the rotating pose hits first.
  const c=Math.cos(v.angle),s=Math.sin(v.angle);
  let support=f.hound?.31:.38;
  for(const [y,d] of v.points)support=Math.max(support,d*s-y*c+.09);
  const floor=f.y+support;
  if(v.cy<=floor && v.vy<0){
    v.cy=floor;
    if(!v.bounces){g.knell(f);v.bounces++;}
    if(v.vy<-5 && v.bounces<4){
      contact(g,f,v,-v.vy);
      v.bounces++;v.vy*=-.36;
      v.vx*=.58;v.vz*=.58;v.spin*=.58;v.yawSpeed*=.52;
    }else{
      v.vy=0;
      const drag=Math.exp(-12*h);
      v.vx*=drag;v.vz*=drag;v.yawSpeed*=drag;
      if(v.rest==null){
        const offset=f.hound?0:Math.PI/2;
        v.rest=offset+Math.PI*Math.round((v.angle+v.spin*.08-offset)/Math.PI);
      }
    }
  }
  if(v.rest!=null){
    v.spin=0;
    v.angle+=(v.rest-v.angle)*(1-Math.exp(-15*h));
    v.cy=floor;
  }
}

// Keep moving beyond the camera radius, so a launch cannot defer the kill reward.
export function moveBody(g,f,dt){
  if(f.drift)return f.drift(g,dt);
  f.st+=dt;f.hit=Math.max(0,f.hit-dt*13);f.u.uHit.value=f.hit;
  const v=f.flight;
  if(v){
    const steps=Math.max(1,Math.ceil(dt*Math.max(120,Math.hypot(v.vx,v.vz)/.105)));
    for(let i=0;i<steps;i++)advance(g,f,v,dt/steps);
    place(f,v);
    if(v.rest!=null && Math.abs(v.rest-v.angle)<.004 && Math.hypot(v.vx,v.vz)<.09)f.flight=null;
  }
  if(f.st>4 && !f.flight){
    f.gone=Math.min(1,(f.st-4)*2);
    f.u.uGone.value=f.gone;
    if(f.gone===1)f.show(false);
  }
}
