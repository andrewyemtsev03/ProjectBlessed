import { launch } from './impact.js';
import * as THREE from 'three';
import { Rail, HEIGHT, stretch } from './rail.js';

// Cast along the ground plane from the shooter. The muzzle is a visual anchor only,
// so pressing the barrel through a wall never bypasses the town's obstruction test.
export function trace(g, a, shot) {
  const p = g.pos, dx = Math.sin(a), dz = Math.cos(a), y = p.y + (shot.pierce ? HEIGHT : 1.28);
  const limit = g.spells.open(p.x,p.z,y,a,shot.range), targets = [];
  for (const target of g.targets()) {
    const x = target.x-p.x, z = target.z-p.z, d = dx*x + dz*z;
    if (d <= 0 || d > limit || target.burst || Math.abs((target.y ?? p.y)-p.y) > 1.8) continue;
    if (Math.abs(dz*x-dx*z) <= target.r+(shot.pierce ? .17 : .09)) targets.push({ target, d });
  }
  targets.sort((a,b) => a.d-b.d);
  if (!shot.pierce && targets.length) targets.length = 1;
  const distance = !shot.pierce && targets.length ? targets[0].d : limit;
  return { targets, distance, end: new THREE.Vector3(p.x+dx*distance,y,p.z+dz*distance) };
}

// Reuse five short-lived beams, including the five rays of a single shotgun blast.
export class Firearms {
  constructor(scene) {
    this.scene = scene;
    const mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { tint: {value:new THREE.Vector3()}, fade: {value:1} },
      vertexShader: 'out vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;
        in vec2 st; uniform vec3 tint; uniform float fade;
        layout(location=0) out vec4 col; layout(location=1) out vec4 info;
        void main(){
          float x=abs(st.x*2.-1.), glow=exp(-x*4.);
          col=vec4(tint+vec3(.8)*exp(-x*12.),fade*glow*1.8);info=vec4(0.);
        }`
    });
    const plane = new THREE.PlaneGeometry(1,1);
    this.rays = Array.from({length:5}, () => {
      const m = new THREE.Mesh(plane,mat); m.visible = false; m.renderOrder = 10; scene.add(m); return m;
    });
    this.mat = mat; this.life = 0;
  }
  select(shot) {
    if (shot?.pierce) this.rail ||= new Rail(this.scene);
    else this.rail?.hide();
  }
  update(dt) {
    this.rail?.update(dt);
    if (this.life <= 0) return;
    this.life -= dt;
    this.mat.uniforms.fade.value = Math.max(0,this.life/.14);
    if (this.life <= 0) for (const ray of this.rays) ray.visible = false;
  }
  aim(g,input) {
    const shot = g.gear.weapon.shot;
    if (!g.firing && (!input.live || g.fallen || g.rite || (g.state !== 'free' && g.state !== 'fire'))) {
      this.rail.hide(); return;
    }
    const muzzle = g.hero.blade.localToWorld(new THREE.Vector3(0,-shot.barrel,0));
    const ray = trace(g,g.face,shot);
    if (g.firing) this.fire(g,ray,muzzle);
    this.rail.track(g,input,ray,muzzle);
  }
  fire(g,railRay,muzzle) {
    const { shot, trail } = g.gear.weapon, a = g.face, dx = Math.sin(a), dz = Math.cos(a);
    const start = muzzle || g.hero.blade.localToWorld(new THREE.Vector3(0,-shot.barrel,0));
    const hits = new Map(), eye = g.ui.cam.getWorldDirection(new THREE.Vector3());
    let critical = false;
    if (!railRay) {
      this.life = .14; this.mat.uniforms.tint.value.set(...trail); this.mat.uniforms.fade.value = 1;
    }
    for (const [i,offset] of (shot.fan || [0]).entries()) {
      const {targets,end} = railRay || trace(g,a+offset,shot);
      for (const {target} of targets){
        const hit=hits.get(target)||{base:0,x:0,z:0};
        hit.base+=shot.damage;
        hit.x+=Math.sin(a+offset); hit.z+=Math.cos(a+offset);
        hits.set(target,hit);
      }
      if (!railRay) stretch(this.rays[i],start,end,eye,.16);
    }
    // Resolve one hit per target even when several pellets land together.
    let pierced = 0;
    for (const [t,{base,x,z}] of hits) {
      let damage = base;
      if (t.max) {
        const bonus = railRay ? 1+.2*Math.min(3,pierced++) : 1;
        damage = Math.max(1,Math.round(base*bonus*(1+g.P.inc(t)/100)*g.P.mult()));
        const crit = Math.random() < g.P.chance(t);
        if (crit) { damage = Math.round(damage*g.P.bite()); critical = true; }
        g.P.took(damage);
        if (t.blessed > 0) g.spells.repay(t);
        const impulse = railRay ? 1.55 : 1;
        g.smite(t,damage,dx*impulse,dz*impulse,{quiet:true,big:crit,rail:!!railRay});
        if(t.home && t.dead)launch(g,t,x,z);
      } else g.smite(t,damage,dx,dz);
    }
    g.noise(18);
    if (railRay) {
      this.rail.fire(g,start,railRay,critical);
      return;
    }
    g.jolt(-dx,-dz,3);
    g.flash = {x:start.x,y:start.y,z:start.z,k:1,p:true};
    g.snd.play('clank',{g:.46,r:shot.fan ? .59 : 1.6});
    g.snd.play('thump',{g:.55,r:shot.pierce ? 1 : 1.45});
  }
}
