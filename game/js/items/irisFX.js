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
    this.trail=layer(`
      void main(){
        float u=st.y,x=abs(2.*st.x-1.),a=age;
        if(move==2.){
          vec2 p=st*2.-1.;
          float t=atan(p.x,p.y);
          x=abs(length(p)-.84)*4.;
          u=(t+1.29)/2.58;
        }
        float mask=smoothstep(0.,.24,u)*(1.-smoothstep(.81,1.,u));
        float core=exp(-x*36.)*2.4;
        float glow=exp(-x*5.0)*1.17;
        float split=exp(-abs(x-(.09+.18*sin(u*3.14)+a*.84))*57.);
        vec3 c=vec3(1.,.83,1.)*core+vec3(.54,.09,1.)*glow+vec3(.9,.48,1.)*split;
        paint(c,mask*(1.-smoothstep(.012,.19,a)));
      }`);
    this.flower=layer(`
      void main(){
        vec2 p=st*2.-1.;
        float r=length(p), t=atan(p.y,p.x)+age*.85;
        float open=1.-exp(-age*22.);
        float lobes=pow(abs(cos(3.5*t)),.75);
        float petal=(.22+.66*lobes)*open;
        float filigree=exp(-abs(r-petal)*76.)+exp(-abs(r-petal*.58)*53.)*.58;
        float veins=pow(abs(cos(3.5*t)),25.)*(1.-smoothstep(.06,.90,r));
        float spark=exp(-min(abs(p.x),abs(p.y))*82.-r*3.);
        float flame=exp(-r*7.-age*12.);
        vec3 c=vec3(.83,.39,1.)*(veins+flame*4.)+vec3(1.,.82,.54)*spark*1.8;
        if(move==3.)c+=vec3(.64,.26,1.)*filigree+vec3(.45,.06,.84)*(1.-smoothstep(.0,petal+.001,r))*.83;
        paint(c,1.-smoothstep(.035,move==3.?.35:.15,age));
      }`);
  }
  update(dt){
    for(const m of [this.trail,this.flower])if(m.visible){
      if((m.material.uniforms.age.value+=dt)>.35)m.visible=false;
    }
  }
  show(m,n){
    m.visible=true; m.material.uniforms.move.value=n; m.material.uniforms.age.value=0;
  }
  stroke(g){
    const m=this.trail,a=g.face,w=g.sw,p=g.pos.clone(),reach=w.reach*g.P.reach;
    p.y+=1.29;
    this.show(m,w.iris);
    if(w.arc){
      m.position.copy(p); m.rotation.set(Math.PI/2,a,0,'YXZ');
      m.scale.setScalar(reach*2.28);
    }else{
      const length=g.spells.open(p.x,p.z,p.y,a,reach+.45);
      const end=p.clone().addScaledVector(new THREE.Vector3(Math.sin(a),0,Math.cos(a)),length);
      stretch(m,p,end,g.ui.cam.getWorldDirection(new THREE.Vector3()),w.iris===3?.86:.44);
    }
  }
  hit(g,x,y,z){
    const n=g.sw.iris, finisher=n===3;
    this.show(this.flower,n);
    this.flower.position.set(x,y,z).addScaledVector(g.ui.cam.getWorldDirection(new THREE.Vector3()),-.43);
    this.flower.quaternion.copy(g.ui.cam.quaternion);
    this.flower.scale.setScalar(finisher?2.56:1.14);
    g.stop=finisher?.072:.028; g.punch=finisher?.88:.36;
    g.jolt(Math.sin(g.face),Math.cos(g.face),finisher?11:4);
    g.scatter(x,y,z,finisher?22:6,[0xb764ff,0xf4bfef,0xffda86],{
      v:finisher?2.9:1.65,h:.16,up:2.3,l:finisher?.61:.3,s:R=>[.024,.07+R()*.12,.04]
    });
    g.snd.play('clank',{g:finisher?.61:.29,r:finisher?1.2:1.8,at:[x,z],w:.08});
  }
}
