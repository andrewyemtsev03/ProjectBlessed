import * as THREE from 'three';

// Bearing, elevation, edge roll, torso turn, compression, hands and extension.
// Keep each recovery on the side that loads the next cut.
const guard=[-.94,.96,-.52,-.32,.04,1.27,.41];
export const bloodStyle={guard,poses:[
  null,
  [[.088,-1.84,.67,-.44,-.81,.14,1.45,.32],
   [.174,-.08,-.04,-.36,.09,.155,1.21,.69],
   [.282,1.53,-.54,-.37,.75,.18,1.03,.47],
   [.355,1.69,-.51,-.16,.81,.135,1.07,.37],
   [.56,...guard]],
  [[.063,1.82,-.51,-.42,.81,.21,.98,.35],
   [.165,.06,.04,-.51,.02,.138,1.13,.68],
   [.266,-1.38,.72,-.67,-.76,.073,1.47,.48],
   [.353,-1.66,.97,-.9,-.83,.064,1.57,.38],
   [.57,...guard]],
  [[.135,-.75,1.92,-1.18,-.64,.045,1.83,.31],
   [.26,.05,-.28,-1.44,.14,.246,1.02,.71],
   [.325,.27,-.58,-1.47,.35,.317,.88,.65],
   [.46,.43,-.46,-1.31,.42,.28,.86,.5],
   [.77,...guard]],
  [[.13,-1.49,-.84,.88,-.89,.29,.91,.28],
   [.256,-.02,.13,1.29,-.01,.14,1.05,.73],
   [.35,.48,1.39,1.49,.47,.028,1.69,.46],
   [.47,.63,1.57,1.34,.48,.073,1.62,.38],
   [.74,...guard]]
]};

function layer(scene,geometry,source){
  const m=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,side:THREE.DoubleSide,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,uniforms:{age:{value:0}},
    vertexShader:'out vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp float;
      in vec2 st;uniform float age;
      layout(location=0) out vec4 col;layout(location=1) out vec4 info;
      void main(){info=vec4(0.);${source}}`
  }));
  m.frustumCulled=false;m.visible=false;m.renderOrder=10;scene.add(m);return m;
}
const light=m=>{m.visible=true;m.material.uniforms.age.value=0;};

export class BloodFX {
  constructor(scene){
    // Two edge samples per frame capture the true plane of the overhead cut.
    this.trail=layer(scene,new THREE.PlaneGeometry(1,1,1,32),`
      float x=st.x,t=1.-st.y;
      float v=x-.77+.035*sin(26.*t)+.015*sin(62.*t);
      float vein=exp(-abs(v)*82.)+exp(-abs(x-.94)*115.);
      vec3 c=vec3(1.6,.025,.048)*x*x+vec3(1.75,.54,.24)*vein;
      col=vec4(c,smoothstep(0.,.18,t)*(1.-smoothstep(.955,1.,x))*(1.-smoothstep(.01,.19,age)));`);
    this.rift=layer(scene,new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),`
      float t=1.-st.y,x=st.x-.5;
      float jag=.048*sin(26.*t)+.021*sin(83.*t);
      float width=1.-smoothstep(.04,.42,age);
      float d=abs(x-jag*width);
      float forks=abs(abs(x-jag)-.34*fract(t*6.));
      vec3 c=vec3(2.,.024,.07)*(exp(-d*14.)+exp(-forks*70.)*exp(-abs(x)*7.));
      c+=vec3(2.,1.1,.64)*exp(-d*94.)*exp(-age*7.);
      col=vec4(c,width*smoothstep(0.,.06,t)*(1.-smoothstep(.87,1.,t)));`);
    this.point=new THREE.Vector3();
  }
  update(dt){
    for(const m of [this.trail,this.rift])if(m.visible && (m.material.uniforms.age.value+=dt)>.44)m.visible=false;
  }
  follow(g){
    const w=g.sw,t=g.st;
    if(this.move!==w||t<this.last){this.move=w;this.count=0;}
    this.last=t;
    if(t<w.wind*.83||t>bloodStyle.poses[w.stage][2][0]||this.count>=33)return;
    if(this.count && t-this.sampleTime<.006)return;
    this.sampleTime=t;
    const m=this.trail,attr=m.geometry.attributes.position;
    for(const i of [0,1]){
      const v=g.hero.blade.localToWorld(this.point.set(.03,i?-1.715:-.36,0));
      attr.setXYZ(this.count*2+i,v.x,v.y,v.z);
    }
    attr.needsUpdate=true;
    m.geometry.setDrawRange(0,this.count++*6);
    light(m);
  }
  stroke(g){
    if(!g.sw.secondary)return;
    const p=g.pos,a=g.face,m=this.rift,s=Math.sin(a),c=Math.cos(a);
    const length=g.spells.open(p.x,p.z,p.y+1.18,a,g.sw.reach);
    m.scale.set(2.65,1,length);m.rotation.y=a;
    m.position.copy(p).addScaledVector(this.point.set(s,0,c),length*.5);
    m.position.y+=.105;light(m);
    for(let r=.4;r<length;r+=.36){
      g.scatter(p.x+s*r,p.y+.14,p.z+c*r,4,[0xff2c25,0x8d0518,0xffb57a],
        {v:1.4,h:.12,up:3.8,l:.42,s:R=>[.025,.12+R()*.24,.021]});
    }
    g.snd.play('thump',{r:.64,g:1.25,w:.22});
    g.snd.play('swing',{r:.57,g:.93,w:.22,wait:.048});
    g.jolt(s,c,10);
  }
  hit(g,x,y,z){
    const big=g.sw.stage>=3,a=g.face,dir=g.sw.dir;
    g.stop=big?.096:.062;g.punch=big?1:.67;
    g.flash={x,y,z,k:big?1.5:.72};
    g.jolt(big?Math.sin(a):Math.cos(a)*dir,big?Math.cos(a):-Math.sin(a)*dir,big?16:9);
    g.scatter(x,y,z,big?38:19,[0x940821,0xff3121,0xffb27a,0xffdfb9],{
      dx:Math.cos(a)*dir*2,dz:-Math.sin(a)*dir*2,v:3.3,h:.2,up:3,l:.51,s:R=>[.03,.08+R()*.23,.028]
    });
    g.snd.play('thump',{at:[x,z],r:big?.66:.84,g:big?1:.76,w:.14});
    g.snd.play('clank',{at:[x,z],r:.83,g:.39,w:.12,wait:.032});
  }
}
