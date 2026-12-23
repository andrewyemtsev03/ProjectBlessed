import * as THREE from 'three';
import { arm } from './railPose.js';
import { plant } from './irisPose.js';

const {cos,sin,PI}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const vec=()=>new THREE.Vector3();
const shaft=vec(), hook=vec(), side=vec(), forward=vec(), normal=vec(), grip=vec(), hand=vec();
const frame=new THREE.Matrix4(),local=new THREE.Quaternion(), vertical=new THREE.Vector3(0,1,0);

// Shaft bearing, elevation, blade roll, body turn, squat, grip height, extension.
// Angles are unwrapped so the last move carries the full turn through recovery.
const guard=[-.32,1.14,-1.31,-.16,.02,1.35,.42];
const poses=[
  null,
  [[.09,-2.08,.48,-.37,-.72,.105,1.33,.25],
   [.185,-.47,.06,-.16,.07,.14,1.17,.62],
   [.291,1.18,-.14,.13,.76,.105,1.11,.49],
   [.375,1.39,.15,.43,.84,.052,1.12,.36],
   [.59,...guard]],
  [[.079,1.81,-.32,.22,.88,.169,1.08,.31],
   [.175,-.35,.02,-.10,.08,.113,1.19,.59],
   [.285,-1.99,.42,-.42,-.91,.048,1.38,.44],
   [.36,-2.13,.59,-.29,-.86,.06,1.4,.31],
   [.59,...guard]],
  [[.13,-2.86,.24,-.31,-1.45,.212,1.12,.28],
   [.288,-.43,.02,-.03,-.03,.166,1.16,.72],
   [.46,3.53,.09,-.09,3.71,.124,1.17,.59],
   [.61,5.01,.54,-.33,5.89,.055,1.33,.39],
   [.81,guard[0]+2*PI,guard[1],guard[2],guard[3]+2*PI,...guard.slice(4)]]
];

function sample(h,dt){
  const p=h.duskPose ||= {q:guard.slice(),start:guard.slice(),weight:0};
  const w=h.comboMove,t=h.comboTime;
  p.weight+=(1-clamp(h.run*1.55)-p.weight)*(1-Math.exp(-dt*25));
  if(p.move!==w){
    p.move=w;
    for(let i=0;i<7;i++){
      if(i===0 || i===3)p.q[i]=Math.atan2(sin(p.q[i]),cos(p.q[i]));
      p.start[i]=p.q[i];
    }
  }
  if(!w){
    for(let i=0;i<7;i++)p.q[i]+=(guard[i]-p.q[i])*(1-Math.exp(-dt*17));
    return p;
  }
  const path=poses[w.stage];
  let k=0;
  while(k<path.length-1 && t>path[k][0])k++;
  const a=path[k-1],b=path[k],c=path[k+1],d=path[k-2],span=b[0]-(a?.[0]||0);
  const u=clamp(1+(t-b[0])/span);
  for(let i=0;i<7;i++){
    const j=i+1,x=a?a[j]:p.start[i],y=b[j],z=d?d[j]:p.start[i];
    const m=a && (x-z)*(y-x)>0 ? (y-z)*span/(b[0]-(d?.[0]||0)):0;
    const n=c && (c[j]-y)*(y-x)>0 ? (c[j]-x)*span/(c[0]-(a?.[0]||0)):0;
    p.q[i]=x+(y-x)*ease(u)+u*(1-u)*((1-u)*m-u*n);
  }
  return p;
}

export function reapPose(h,dt){
  const {q,weight}=sample(h,dt),w=h.comboMove,t=h.comboTime;
  const [yaw,tilt,roll,turn,bend,height,out]=q;
  const a=h.chA+yaw, spin=w?.stage===3;
  const twist=spin ? .41*sin(turn) : .43*turn;
  h.root.rotation.y=h.chA+turn-twist;
  const hips=h.b('Hips'), scale=h.root.scale.x;
  hips.position.lerp(hand.set(0,(1.164-bend)/scale,.035),weight);
  hips.quaternion.slerp(local.setFromAxisAngle(vertical,.12*turn*(spin?0:1)),weight);
  if(weight>.001){
    const step=w ? ease(t/w.hit) : 0, settle=w ? ease((t-w.hit)/(w.again-w.hit)) : 0;
    plant(h,true,.29+.13*step*(1-settle),.12*sin(PI*step),weight);
    plant(h,false,-.34,.13*sin(PI*settle),weight);
  }
  h.b('Spine').rotateX(.13+out*.14);
  h.b('Spine2').rotateY(twist);
  h.b('Neck').rotateY(-.42*sin(turn));
  const body=h.chA+turn;
  forward.set(sin(body),0,cos(body));side.set(forward.z,0,-forward.x);
  shaft.set(sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt));
  hook.set(cos(a),0,-sin(a)).applyAxisAngle(shaft,roll);
  grip.copy(h.root.position).addScaledVector(forward,out).addScaledVector(side,-.065);
  grip.y+=height+.022*sin(h.t*3)-h.run*.09;
  // The front hand slides up the haft during the wind-up.
  const spacing=.47+.16*(1-out)-.17*Math.max(0,tilt);
  hand.copy(grip).addScaledVector(shaft,-.09);
  arm(h,'Right',-1,hand,side,shaft);
  if(!(h.cast<.62)){
    hand.copy(grip).addScaledVector(shaft,-spacing);
    arm(h,'Left',1,hand,side,shaft);
  }
  const mount=h.sword;
  mount.scale.setScalar(.98*(h.long||1));
  mount.parent.getWorldQuaternion(local);
  mount.position.copy(grip);mount.parent.worldToLocal(mount.position);
  normal.crossVectors(hook,shaft);
  frame.makeBasis(hook.negate(),shaft.negate(),normal);
  mount.quaternion.setFromRotationMatrix(frame).premultiply(local.invert());
}

// A ribbon laid down by the outer edge of the scythe. The three sunset
// colours follow the inlays, with a narrow hot filament along the edge.
export class DuskFX {
  constructor(scene){
    const layer=(geometry,shader)=>{
      const m=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
        glslVersion:THREE.GLSL3,transparent:true,side:THREE.DoubleSide,depthWrite:false,
        blending:THREE.AdditiveBlending, uniforms:{age:{value:0},big:{value:0}},
        vertexShader:'out vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`precision highp float;
          in vec2 st;uniform float age,big;
          layout(location=0) out vec4 col;layout(location=1) out vec4 info;
          void main(){info=vec4(0.);${shader}}`
      }));
      m.frustumCulled=false;m.renderOrder=10;m.visible=false;scene.add(m);return m;
    };
    const g=new THREE.PlaneGeometry(1,1,1,64);
    this.band=layer(g,`
      float u=st.x,t=1.-st.y;
      float edge=exp(-abs(u-.89)*74.);
      float fil=exp(-abs(u-.69)*85.)+.6*exp(-abs(u-.59)*112.);
      vec3 sunset=mix(vec3(.23,.03,.85),vec3(1.,.035,.27),smoothstep(.22,.81,u));
      vec3 c=sunset*pow(u,1.7)*(1.-smoothstep(.83,1.,u))+.68*vec3(1.,.35,.12)*fil+vec3(1.9,1.1,.44)*edge;
      float fade=smoothstep(0.,.17,t)*(1.-smoothstep(.88,1.,t))*(1.-smoothstep(0.,.24,age));
      col=vec4(c,fade*(.88+.35*big));`);
    this.flash=layer(new THREE.PlaneGeometry(),`
      vec2 p=st*2.-1.;float r=length(p),a=atan(p.y,p.x);
      float pulse=1.-exp(-age*23.);
      float halo=exp(-abs(r-.64*pulse)*62.);
      float ray=pow(abs(cos(a*5.+age)),20.)*exp(-r*3.);
      float burst=exp(-r*6.-age*18.)*4.;
      vec3 c=vec3(1.,.32,.055)*(ray+burst)+vec3(.87,.11,.55)*halo*big;
      c+=vec3(1.,.87,.53)*exp(-abs(p.y)*73.-abs(p.x)*3.-age*14.)*3.;
      col=vec4(c,1.-smoothstep(.028,.26,age));`);
    this.prev=-1; this.edge=vec();this.anchor=vec();
  }
  update(dt){
    for(const m of [this.band,this.flash])if(m.visible && (m.material.uniforms.age.value+=dt)>.26)m.visible=false;
  }
  stroke(g){
    const n=g.sw.stage;
    g.jolt(Math.cos(g.face)*g.sw.dir,-Math.sin(g.face)*g.sw.dir,n===3?5:2);
  }
  follow(g){
    const w=g.sw,t=g.st,finish=[.291,.285,.46][w.stage-1];
    if(t<w.wind*.72){this.prev=-1;return;}
    const m=this.band, big=w.stage===3;
    const u=Math.round(64*clamp((t-w.wind)/(finish-w.wind)));
    if(u<=this.prev)return;
    const edge=g.hero.blade.localToWorld(this.edge.set(-.95,-1.31,0));
    const anchor=this.anchor.copy(g.pos);anchor.y+=1.08;
    const attr=m.geometry.attributes.position;
    const angle=Math.atan2(edge.x-anchor.x,edge.z-anchor.z);
    const radius=Math.hypot(edge.x-anchor.x,edge.z-anchor.z);
    const delta=angle-this.angle;
    const diff=Math.atan2(sin(delta),cos(delta));
    for(let j=this.prev+1;j<=u;j++){
      const f=this.prev<0?1:(j-this.prev)/(u-this.prev);
      const a=this.prev<0?angle:angle-diff*(1-f);
      const r=this.prev<0?radius:radius+(this.radius-radius)*(1-f);
      const y=this.prev<0?edge.y:edge.y+(this.y-edge.y)*(1-f);
      attr.setXYZ(2*j,anchor.x+sin(a)*r*.45,anchor.y,anchor.z+cos(a)*r*.45);
      attr.setXYZ(2*j+1,anchor.x+sin(a)*r,y,anchor.z+cos(a)*r);
    }
    this.angle=angle;this.radius=radius;this.y=edge.y;this.prev=u;
    attr.needsUpdate=true;m.geometry.setDrawRange(0,u*6);
    m.visible=u>0;m.material.uniforms.age.value=0;m.material.uniforms.big.value=+big;
  }
  hit(g,x,y,z){
    const n=g.sw.stage,big=n===3,m=this.flash;
    m.position.set(x,y,z).addScaledVector(g.ui.cam.getWorldDirection(this.edge),-.45);
    m.quaternion.copy(g.ui.cam.quaternion);m.rotateZ(n===2?.42:-.23);
    m.scale.setScalar(big?3.55:2.15);m.visible=true;
    m.material.uniforms.age.value=0;m.material.uniforms.big.value=+big;
    g.stop=big?.084:.047;g.punch=big?1:.54;
    g.jolt(Math.cos(g.face)*g.sw.dir,-Math.sin(g.face)*g.sw.dir,big?14:7);
    g.scatter(x,y,z,big?36:15,[0xff8e38,0xff2979,0xffe6ae,0x9351de],{
      dx:Math.cos(g.face)*g.sw.dir*3,dz:-Math.sin(g.face)*g.sw.dir*3,v:3,h:.15,up:2.6,l:.54,s:R=>[.032,.12+R()*.21,.029]
    });
    g.snd.play('thump',{at:[x,z],r:big?.73:.96,g:big?1:.62,w:.17});
    g.snd.play('clank',{at:[x,z],r:big?.75:1.23,g:.42,w:.19,wait:.023});
  }
}
