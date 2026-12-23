import * as THREE from 'three';

// Cast along the ground plane from the shooter. The muzzle is a visual anchor only,
// so pressing the barrel through a wall never bypasses the town's obstruction test.
export function trace(g, a, shot) {
  const p = g.pos, dx = Math.sin(a), dz = Math.cos(a), y = p.y + 1.28;
  const limit = g.spells.open(p.x,p.z,y,a,shot.range), targets = [];
  for (const target of g.targets()) {
    const x = target.x-p.x, z = target.z-p.z, d = dx*x + dz*z;
    if (d <= 0 || d > limit || target.burst || Math.abs((target.y ?? p.y)-p.y) > 1.8) continue;
    if (Math.abs(dz*x-dx*z) <= target.r+.09) targets.push({ target, d });
  }
  targets.sort((a,b) => a.d-b.d);
  if (!shot.pierce && targets.length) targets.length = 1;
  const distance = !shot.pierce && targets.length ? targets[0].d : limit;
  return { targets, end: new THREE.Vector3(p.x+dx*distance,y,p.z+dz*distance) };
}

// Reuse five short-lived beams, including the five rays of a single shotgun blast.
export class Firearms {
  constructor(scene) {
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
  update(dt) {
    if (this.life <= 0) return;
    this.life -= dt;
    this.mat.uniforms.fade.value = Math.max(0,this.life/.14);
    if (this.life <= 0) for (const ray of this.rays) ray.visible = false;
  }
  fire(g) {
    const { shot, trail } = g.gear.weapon, a = g.face, dx = Math.sin(a), dz = Math.cos(a);
    const start = g.hero.blade.localToWorld(new THREE.Vector3(0,-shot.barrel,0));
    this.life = .14; this.mat.uniforms.tint.value.set(...trail); this.mat.uniforms.fade.value = 1;
    const hits = new Map(), eye = g.ui.cam.getWorldDirection(new THREE.Vector3());
    for (const [i,offset] of (shot.fan || [0]).entries()) {
      const {targets,end} = trace(g,a+offset,shot);
      for (const {target} of targets) hits.set(target,(hits.get(target) || 0)+shot.damage);
      const m = this.rays[i], axis = end.clone().sub(start), length = axis.length();
      axis.normalize(); const right = eye.clone().cross(axis).normalize();
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,axis,right.clone().cross(axis)));
      m.scale.set(shot.pierce ? .36 : .16,length,1);
      m.position.lerpVectors(start,end,.5); m.visible = true;
    }
    // Resolve one hit per target even when several pellets land together.
    for (const [t,base] of hits) {
      let damage = base;
      if (t.max) {
        damage = Math.max(1,Math.round(base*(1+g.P.inc(t)/100)*g.P.mult()));
        const crit = Math.random() < g.P.chance(t);
        if (crit) damage = Math.round(damage*g.P.bite());
        g.P.took(damage);
        if (t.blessed > 0) g.spells.repay(t);
        g.smite(t,damage,dx,dz,{quiet:true,big:crit});
      } else g.smite(t,damage,dx,dz);
    }
    g.noise(18); g.jolt(-dx,-dz,shot.pierce ? 6 : 3);
    g.flash = {x:start.x,y:start.y,z:start.z,k:1,p:true};
    g.snd.play('clank',{g:.46,r:shot.fan ? .59 : 1.6});
    g.snd.play('thump',{g:.55,r:shot.pierce ? 1 : 1.45});
  }
}
