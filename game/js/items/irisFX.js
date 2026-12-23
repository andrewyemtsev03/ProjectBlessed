import * as THREE from 'three';
import { stretch } from './rail.js';

// One brief stroke and one contact flower. Both reuse the same geometry every combo.
const vertexShader=`
  out vec2 st;
  void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const head=`precision highp float;
  in vec2 st; uniform float age,move;
  layout(location=0) out vec4 col;layout(location=1) out vec4 info;
  void paint(vec3 c,float a){col=vec4(c,max(a,0.)); info=vec4(0.);}`;
export class IrisFX {
  constructor(scene){
    const plane=new THREE.PlaneGeometry(1,1);
    const layer=code=>{
      const m=new THREE.Mesh(plane,new THREE.ShaderMaterial({
        glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,
        blending:THREE.AdditiveBlending,uniforms:{age:{value:0},move:{value:0}},
        vertexShader,fragmentShader:head+code
      }));
      m.renderOrder=10; m.visible=false; scene.add(m); return m;
    };
    this.tip=new THREE.Vector3(); this.grip=new THREE.Vector3();
    this.eye=new THREE.Vector3(); this.base=new THREE.Vector3();
    this.trail=layer(`
      void main(){
        float u=st.y,x=abs(2.*st.x-1.),a=age;
        float mask=smoothstep(0.,.24,u)*(1.-smoothstep(.81,1.,u));
        float core=exp(-x*34.)*1.5;
        float glow=exp(-x*6.0)*.94;
        float split=exp(-abs(x-(.09+.18*sin(u*3.14)+a*.84))*57.);
        vec3 c=vec3(1.,.83,1.)*core+vec3(.54,.09,1.)*glow+vec3(.98,.73,.56)*split*.61;
        paint(c,mask*(1.-smoothstep(.012,.19,a)));
      }`);
    this.sweep=layer(`
      void main(){
        float r=st.x,t=st.y;
        float edge=exp(-abs(r-.93)*68.);
        float silk=pow(r,2.)*(1.-smoothstep(.93,1.,r));
        float thread=exp(-abs(r-.72-.065*sin(t*9.))*102.);
        float taper=smoothstep(0.,.26,t)*(1.-smoothstep(.77,1.,t));
        vec3 c=vec3(.53,.08,.95)*silk+vec3(1.2,.82,1.38)*edge+vec3(.96,.67,.26)*thread*.8;
        paint(c,taper*(1.-smoothstep(.01,.16,age)));
      }`);
    const g=this.sweep.geometry=new THREE.BufferGeometry(),index=[];
    // A strip from the middle of the steel to its point, in world coordinates.
    const uv=[];
    for(let i=0;i<=32;i++){
      const j=2*i;
      uv.push(0,i/32,1,i/32);
      if(i)index.push(j-2,j-1,j,j-1,j+1,j);
    }
    g.setIndex(index);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(33*6),3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    this.sweep.frustumCulled=false;
    this.last=-1;
    this.knots=new Uint8Array(33);
    this.count=0;
    this.flower=layer(`
      void main(){
        vec2 p=st*2.-1.;
        float r=length(p), t=atan(p.y,p.x)+age*.85;
        float open=1.-exp(-age*17.);
        float lobes=pow(abs(cos(3.5*t)),.75);
        float petal=(.22+.66*lobes)*open;
        float filigree=exp(-abs(r-petal)*76.)+exp(-abs(r-petal*.58)*53.)*.58;
        float veins=pow(abs(cos(3.5*t)),25.)*(1.-smoothstep(.06,.90,r));
        float spark=exp(-min(abs(p.x),abs(p.y))*82.-r*3.);
        float flame=exp(-r*7.-age*12.);
        vec3 c=vec3(.83,.39,1.)*(veins*.61+flame*2.6)+vec3(1.,.82,.54)*spark*1.8;
        if(move==3.)c+=mix(vec3(.64,.26,1.),vec3(1.,.75,.32),lobes*lobes)*filigree+vec3(.45,.06,.84)*(1.-smoothstep(.0,petal+.001,r))*.83;
        paint(c,1.-smoothstep(.035,move==3.?.35:.15,age));
      }`);
  }
  update(dt){
    for(const m of [this.trail,this.sweep,this.flower])if(m.visible){
      if((m.material.uniforms.age.value+=dt)>.35)m.visible=false;
    }
  }
  show(m,n){
    m.visible=true; m.material.uniforms.move.value=n; m.material.uniforms.age.value=0;
  }
  stroke(g){
    if(g.sw.arc)return;
    this.show(this.trail,g.sw.stage);
    this.base.copy(g.pos);
    this.base.y+=1.28;
    this.limit=g.spells.open(this.base.x,this.base.z,this.base.y,g.face,g.sw.reach*g.P.reach+.45);
  }
  follow(g){
    const w=g.sw,t=g.st,blade=g.hero.blade;
    if(!w.arc && (!g.did || t>w.hit+.042))return;
    const tip=blade.localToWorld(this.tip.set(0,-2.06,0));
    if(!w.arc){
      const start=this.base, dist=start.distanceTo(tip);
      if(dist>this.limit)tip.lerp(start,1-this.limit/dist);
      stretch(this.trail,start,tip,g.ui.cam.getWorldDirection(this.eye),w.stage===3?.69:.34);
      return;
    }
    if(t<w.wind-.02){this.last=-1;this.count=0;return;}
    if(this.last===32)return;
    const u=Math.max(0,Math.min(32,Math.round((t-w.wind)*32/(.217-w.wind))));
    if(u<=this.last)return;
    const grip=blade.getWorldPosition(this.grip);
    grip.lerp(tip,.49);
    const mesh=this.sweep, attr=mesh.geometry.attributes.position, data=attr.array;
    // Refit the previous span as soon as its outgoing tangent is known.
    // Smooth the actual sampled path even when a frame spans several vertices.
    const knots=this.knots;
    if(!this.count && u>0){
      attr.setXYZ(0,grip.x,grip.y,grip.z);
      attr.setXYZ(1,tip.x,tip.y,tip.z);
      knots[this.count++]=0;
    }
    knots[this.count++]=u;
    attr.setXYZ(2*u,grip.x,grip.y,grip.z);
    attr.setXYZ(2*u+1,tip.x,tip.y,tip.z);
    for(let j=Math.max(0,this.count-3);j<this.count-1;j++){
      const a=knots[Math.max(0,j-1)], b=knots[j], c=knots[j+1], d=knots[Math.min(this.count-1,j+2)];
      for(let k=0;k<6;k++){
        const x=data[b*6+k], y=data[c*6+k];
        const m=(y-data[a*6+k])*(c-b)/(c-a), n=(data[d*6+k]-x)*(c-b)/(d-b);
        for(let i=b+1;i<c;i++){
          const f=(i-b)/(c-b);
          data[i*6+k]=x+(y-x)*f*f*(3-2*f)+f*(1-f)*(m*(1-f)-n*f);
        }
      }
    }
    this.last=u; attr.needsUpdate=true;
    mesh.geometry.setDrawRange(0,u*6);
    if(u>0)this.show(mesh,2);
  }
  hit(g,x,y,z){
    const n=g.sw.stage, finisher=n===3;
    this.show(this.flower,n);
    this.flower.position.set(x,y,z).addScaledVector(g.ui.cam.getWorldDirection(new THREE.Vector3()),-.43);
    this.flower.quaternion.copy(g.ui.cam.quaternion);
    this.flower.scale.setScalar(finisher?2.56:1.14);
    g.stop=finisher?.059:n===2?.031:.018; g.punch=finisher?.78:.29;
    g.jolt(Math.sin(g.face),Math.cos(g.face),finisher?9:n===2?4:2);
    g.scatter(x,y,z,finisher?22:6,[0xb764ff,0xf4bfef,0xffda86],{
      v:finisher?2.9:1.65,h:.16,up:2.3,l:finisher?.61:.3,s:R=>[.024,.07+R()*.12,.04]
    });
    g.snd.play('clank',{g:finisher?.58:.24,r:[1.86,1.51,1.12][n-1],at:[x,z],w:.08});
    if(finisher)g.snd.play('thump',{at:[x,z],g:.64,r:.95,w:.14,wait:.014});
  }
}
