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
  [[.113,-1.93,.48,-.44,-.64,.147,1.32,.24],
   [.213,-.48,.05,-.14,.24,.153,1.16,.65],
   [.324,1.17,-.16,.07,.84,.117,1.08,.55],
   [.414,1.62,-.19,.18,.79,.13,1.03,.42],
   [.665,...guard]],
  [[.072,1.72,-.26,.21,.67,.18,1.02,.34],
   [.182,-.42,.015,-.12,-.12,.129,1.18,.65],
   [.307,-1.92,.41,-.47,-.88,.058,1.38,.53],
   [.422,-2.39,.57,-.33,-1.08,.103,1.46,.38],
   [.66,...guard]],
  [[.148,-2.86,.19,-.31,-1.22,.229,1.05,.31],
   [.322,-.44,.01,-.04,.175,.185,1.14,.75],
   [.50,3.49,.08,-.11,3.93,.15,1.15,.64],
   [.659,4.83,.47,-.42,5.68,.115,1.26,.43],
   [.93,guard[0]+2*PI,guard[1],guard[2],guard[3]+2*PI,...guard.slice(4)]]
];

function sample(h,dt,guard,poses,reverse){
  const p=h.twoHandPose ||= {q:guard.slice(),start:guard.slice(),velocity:guard.map(()=>0),carry:guard.map(()=>0),weight:0};
  const w=h.comboMove,t=h.comboTime;
  p.weight+=(1-clamp(h.run*1.55)-p.weight)*(1-Math.exp(-dt*25));
  if(p.move!==w){
    const chain=w && p.move && (w.secondary || p.move.secondary || w.stage===p.move.stage%3+1);
    p.move=w;
    for(let i=0;i<7;i++){
      if(i===0 || i===3)p.q[i]=Math.atan2(sin(p.q[i]),cos(p.q[i]));
      p.start[i]=p.q[i];
      p.carry[i]=chain ? p.velocity[i] : 0;
    }
  }
  if(!w){
    for(let i=0;i<7;i++)p.q[i]+=(guard[i]-p.q[i])*(1-Math.exp(-dt*17));
    return p;
  }
  const path=w.secondary && reverse && p.start[0]>.6 ? reverse : poses[w.stage];
  let k=0;
  while(k<path.length-1 && t>path[k][0])k++;
  const a=path[k-1],b=path[k],c=path[k+1],d=path[k-2],span=b[0]-(a?.[0]||0);
  const u=clamp(1+(t-b[0])/span);
  for(let i=0;i<7;i++){
    const j=i+1,x=a?a[j]:p.start[i],y=b[j],z=d?d[j]:p.start[i];
    // Preserve the outgoing slope through the handoff, then brake into the reversal.
    const m=!a ? Math.max(-.55,Math.min(.55,p.carry[i]*span)) :
      (x-z)*(y-x)>0 ? (y-z)*span/(b[0]-(d?.[0]||0)):0;
    const n=c && (c[j]-y)*(y-x)>0 ? (c[j]-x)*span/(c[0]-(a?.[0]||0)):0;
    p.velocity[i]=(6*u*(1-u)*(y-x)+(1-u)*(1-3*u)*m+u*(3*u-2)*n)/span;
    p.q[i]=x+(y-x)*ease(u)+u*(1-u)*((1-u)*m-u*n);
  }
  return p;
}

export function twoHandPose(h,dt,style){
  const blood=!!style;
  const {q,weight}=sample(h,dt,style?.guard||guard,style?.poses||poses,style?.reverse),w=h.comboMove,t=h.comboTime;
  const [yaw,tilt,roll,turn,bend,height,out]=q;
  const a=h.chA+yaw;
  const twist=.42*sin(turn);
  h.root.rotation.y=h.chA+turn-twist;
  const hips=h.b('Hips'), scale=h.root.scale.x;
  const step=w ? ease(t/w.hit) : 0;
  const settle=w ? ease((t-w.hit)/(w.again-w.hit)) : 0;
  const load=w ? w.wind*(blood?.78:.52) : 0;
  const shift=w ? ease((t-load)/(w.hit-load))*(1-settle) : 0;
  hips.position.lerp(hand.set(0,(1.164-bend)/scale,.012+.104*shift),weight);
  hips.quaternion.slerp(local.setFromAxisAngle(vertical,.12*sin(turn)),weight);
  if(weight>.001){
    // Plant the lead boot just before impact and let the back heel follow the hips.
    const plantTime=blood && w ? ease(t/(w.hit*.83)) : step;
    plant(h,true,.29+(blood?.19:.13)*plantTime*(1-settle),(blood?.082:.12)*sin(PI*plantTime),weight);
    plant(h,false,-.34,(blood?.065:.13)*sin(PI*settle),weight);
  }
  h.b('Spine').rotateX(.09+out*.13+(blood?.158:.093)*shift);
  h.b('Spine2').rotateY(twist);
  h.b('Neck').rotateY(-.42*sin(turn));
  const body=h.chA+turn;
  forward.set(sin(body),0,cos(body));side.set(forward.z,0,-forward.x);
  shaft.set(sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt));
  hook.set(cos(a),0,-sin(a)).applyAxisAngle(shaft,roll);
  grip.copy(h.root.position).addScaledVector(forward,out).addScaledVector(side,-.065);
  grip.y+=height+.022*sin(h.t*3)-h.run*.09;
  // The front hand slides up the haft during the wind-up.
  const spacing=blood?.22:.42+.105*(1-out)-.115*Math.max(0,tilt);
  hand.copy(grip).addScaledVector(shaft,blood?.025:-.09);
  arm(h,'Right',-1,hand,side,shaft);
  if(!(h.cast<.62)){
    hand.copy(grip).addScaledVector(shaft,-spacing);
    arm(h,'Left',1,hand,side,shaft);
  }
  const mount=h.sword;
  mount.scale.setScalar((blood?.83:.74)*(h.long||1));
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
      col=vec4(c,fade*(.79+.32*big));`);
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
    const w=g.sw,t=g.st,finish=poses[w.stage][2][0];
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
    m.scale.setScalar(big?2.88:1.83);m.visible=true;
    m.material.uniforms.age.value=0;m.material.uniforms.big.value=+big;
    g.stop=big?.093:.058;g.punch=big?1:.54;
    g.jolt(Math.cos(g.face)*g.sw.dir,-Math.sin(g.face)*g.sw.dir,big?14:7);
    g.scatter(x,y,z,big?36:15,[0xff8e38,0xff2979,0xffe6ae,0x9351de],{
      dx:Math.cos(g.face)*g.sw.dir*3,dz:-Math.sin(g.face)*g.sw.dir*3,v:3,h:.15,up:2.6,l:.54,s:R=>[.032,.12+R()*.21,.029]
    });
    g.snd.play('thump',{at:[x,z],r:big?.64:.81,g:big?1:.82,w:.17});
    g.snd.play('clank',{at:[x,z],r:big?.75:1.23,g:.42,w:.19,wait:.023});
  }
}
