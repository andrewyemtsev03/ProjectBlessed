// Blue Shift: one aim solution for the guide and the shot. The mouse is on the
// screen, so intersect the camera ray with the weapon plane, not the ground.
import * as THREE from 'three';
import { discharge } from './railSound.js';

export const HEIGHT = 1.45;
const aimPoint = new THREE.Vector3(), forward = new THREE.Vector3();
export function bearing(g,input,range=g.gear.weapon.shot.range) {
  const p = g.pos;
  if (input.byTouch) {
    const target = g.nearest(range);
    return target ? Math.atan2(target.x-p.x,target.z-p.z) : g.face;
  }
  if (!input.pointed) return g.face;
  const cam = g.ui.cam;
  aimPoint.set(input.mx/innerWidth*2-1,1-input.my/innerHeight*2,0).unproject(cam);
  cam.getWorldDirection(forward);
  aimPoint.addScaledVector(forward,(p.y+HEIGHT-aimPoint.y)/forward.y);
  const x = aimPoint.x-p.x, z = aimPoint.z-p.z, d = Math.hypot(x,z);
  if (d < .22) return g.face;
  const angle = Math.atan2(x,z);
  // Help on bodies and feet, but never pull a deliberately placed line far sideways.
  const target = g.goal || g.hover;
  if (target && !target.dead) {
    const a = Math.atan2(target.x-p.x,target.z-p.z);
    if (g.goal || Math.cos(a-angle) > .94 || d < 2) return a;
  }
  return angle;
}

const vertexShader = `
  out vec2 st;
  void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const head = `precision highp float;
  in vec2 st; uniform float age, lengthM, power;
  layout(location=0) out vec4 col; layout(location=1) out vec4 info;
  void light(vec3 c,float alpha) {col=vec4(c,max(0.,alpha));info=vec4(0.);}`;


// Plane in world space with its long edge facing the orthographic camera.
export function stretch(m,start,end,eye,width) {
  const axis = end.clone().sub(start), length = axis.length();
  if (length < .01) { m.visible = false; return; }
  axis.normalize(); const right = eye.clone().cross(axis).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,axis,right.clone().cross(axis)));
  m.scale.set(width,length,1); m.position.lerpVectors(start,end,.5); m.visible = true;
  if (m.material.uniforms.lengthM) m.material.uniforms.lengthM.value = length;
}

export class Rail {
  constructor(scene) {
    const plane = new THREE.PlaneGeometry(1,1);
    const layer = (fragment,order) => {
      const mat = new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
        uniforms:{ age:{value:0}, lengthM:{value:1}, power:{value:1} },
        vertexShader, fragmentShader:head+fragment
      });
      const m = new THREE.Mesh(plane,mat); m.visible=false; m.renderOrder=order; scene.add(m); return m;
    };
    this.guide = layer(`
      void main(){
        float d=abs(st.x-.5), y=st.y*lengthM;
        float grain=mix(.24,1.,smoothstep(.33,.43,fract(y*2.7)));
        float a=(1.-smoothstep(.06,.42,d))*grain*smoothstep(0.,.22,y);
        light(mix(vec3(.16,.72,1.),vec3(.48,1.,1.),power),a*(.28+.42*power));
      }`,8);
    this.bolt = layer(`
      void main(){
        float x=st.x*2.-1., y=st.y*lengthM;
        float core=exp(-abs(x)*25.)*exp(-age*17.);
        float halo=exp(-abs(x)*6.)*exp(-age*13.);
        float wake=sin(y*9.-age*36.)*(.10+age*.73);
        float rib=exp(-abs(abs(x)-abs(wake))*47.)*(.5+.5*cos(y*16.-age*65.));
        float haze=exp(-abs(x-.014*sin(y*34.+age*20.))*59.);
        float fade=1.-smoothstep(.07,.35,age);
        vec3 c=vec3(.84,1.,1.)*(core*4.6+haze*.46)+vec3(.02,.66,1.)*(halo*2.3+rib*.9);
        light(c,fade*.75);
      }`,10);
    // Pool one muzzle flash, a wall impact and the first few pierce events.
    this.bursts = Array.from({length:9},()=>layer(`
      void main(){
        vec2 p=st*2.-1.; float r=length(p), t=age;
        float blast=exp(-r*6.-t*17.)*4.;
        float ring=exp(-abs(r-(.08+.72*(1.-exp(-t*14.))))*75.)*exp(-t*12.);
        float flare=exp(-abs(p.y)*58.-abs(p.x)*3.-t*22.)*3.;
        float sparks=0.;
        for(int i=0;i<14;i++){
          float n=float(i), a=n*2.4+power;
          vec2 dir=vec2(cos(a),sin(a));
          float along=dot(dir,p), across=abs(dot(vec2(-dir.y,dir.x),p));
          float tip=(.35+.61*fract(n*.733+power))*(1.-exp(-t*10.));
          sparks+=exp(-across*148.-abs(along-tip)*20.)*(1.-smoothstep(.05,.29,t));
        }
        vec3 c=mix(vec3(.10,.68,1.),vec3(1.,.55,.15),step(1.5,power));
        light(c*(ring+blast*.61+sparks*1.65)+vec3(.85,1.,1.)*(flare+blast*.38),.80*(1.-smoothstep(.17,.30,t)));
      }`,11));
    this.age=10; this.hitTime=0;
    this.sight=document.createElement('div'); this.sight.id='rail-sight'; this.sight.hidden=true;
    this.sight.setAttribute('aria-hidden','true');
    this.sight.innerHTML=`<svg viewBox="-32 -32 64 64" fill="none" stroke="currentColor" stroke-width="1.7">
      <circle r="15" opacity=".26"/><circle class="charge" r="15" pathLength="100" stroke-dasharray="100" transform="rotate(-90)"/>
      <path class="ticks" d="M0 -21V-10 M21 0H10 M0 21V10 M-21 0H-10"/>
      <circle r="1.9" fill="currentColor" stroke="none"/>
      <path class="mark" stroke-width="2.7" d="M-10 -10L-4 -4 M10 -10L4 -4 M10 10L4 4 M-10 10L-4 4"/>
    </svg>`;
    document.body.append(this.sight);
    this.arc=this.sight.querySelector('.charge'); this.ticks=this.sight.querySelector('.ticks');
    this.mark=this.sight.querySelector('.mark');
    this.action=document.getElementById('s-slash');
  }
  hide() {
    this.sight.hidden=true; this.guide.visible=false;
    document.body.classList.remove('rail-aim');
    this.action.style.removeProperty('--rail');
    this.action.classList.remove('rail-active');
  }
  update(dt) {
    this.age+=dt; this.hitTime=Math.max(0,this.hitTime-dt);
    if (this.bolt.visible) {
      this.bolt.material.uniforms.age.value=this.age;
      this.bolt.visible=this.age<.35;
    }
    for (const m of this.bursts) if (m.visible) {
      m.material.uniforms.age.value=this.age;
      m.visible=this.age<.30;
    }
  }
  track(g,input,ray,muzzle) {
    const cooldown=(g.cd.fire || 0)/g.gear.weapon.shot.interval;
    const charge=1-Math.min(1,cooldown), ready=!cooldown;
    const show=input.live && !g.fallen && !g.rite && (g.state==='free' || g.state==='fire');
    const mouse=show && input.pointed && !input.byTouch;
    this.action.classList.add('rail-active');
    this.action.style.setProperty('--rail',charge);
    document.body.classList.toggle('rail-aim',!!mouse);
    this.sight.hidden=!mouse;
    this.guide.visible=false;
    if (!show) return;
    const locked=ray.targets.some(q=>q.target.max);
    if (mouse) {
      this.sight.style.transform='translate3d('+input.mx+'px,'+input.my+'px,0)';
      this.sight.style.color=locked ? '#ffe3a4' : ready ? '#bbfaff' : '#7ed1e8';
      this.arc.style.strokeDashoffset=100-100*charge;
      this.ticks.setAttribute('transform','scale('+(1+.43*Math.exp(-this.age*16))+')');
      this.mark.style.opacity=Math.min(1,this.hitTime*11);
      this.mark.style.stroke=this.critical ? '#ffd171' : '#fff';
      if (this.age>.12 && ray.distance>2) {
        stretch(this.guide,muzzle,ray.end,g.ui.cam.getWorldDirection(forward),.068);
        this.guide.material.uniforms.power.value=locked ? 1 : .45*charge;
      }
    }
  }
  fire(g,start,ray,crit) {
    const cam=g.ui.cam, hits=ray.targets.filter(q=>q.target.max);
    this.age=0; this.hitTime=hits.length ? .19 : 0; this.critical=crit;
    const flash=(index,p,size,power)=>{
      const m=this.bursts[index]; m.position.copy(p); m.scale.setScalar(size);
      m.quaternion.copy(cam.quaternion); m.visible=true;
      m.material.uniforms.age.value=0; m.material.uniforms.power.value=power;
    };
    this.guide.visible=false;
    this.bolt.material.uniforms.age.value=0;
    stretch(this.bolt,start,ray.end,cam.getWorldDirection(forward),1.14);
    flash(0,start,2.3,.2);
    hits.slice(0,7).forEach(({target:t},i)=>{
      const at=new THREE.Vector3(t.x,(t.y??g.pos.y)+(t.hound ? .84 : 1.35),t.z);
      flash(i+1,at,crit ? 3.25 : 2.6,1.7+i*.8);
    });
    if (ray.distance<g.gear.weapon.shot.range) flash(8,ray.end,1.85,2.4);
    g.flash={x:start.x,y:start.y,z:start.z,k:1.1,p:true};
    g.jolt(-Math.sin(g.face),-Math.cos(g.face),hits.length ? 9 : 5);
    g.punch=Math.max(g.punch,hits.length ? .63 : .31);
    discharge(g.snd,hits[0]?.target,crit);
  }
}
