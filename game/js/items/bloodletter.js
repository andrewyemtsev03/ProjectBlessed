import * as THREE from 'three';

// Bearing, elevation, edge roll, torso turn, compression, hands and extension.
// Keep each recovery on the side that loads the next cut.
const guard=[-.94,.96,-.52,-.32,.04,1.27,.41];
export const bloodStyle={guard,poses:[
  null,
  // Overshoot the first cut low, then curl back under it for the rising return.
  [[.119,-1.93,.57,-.49,-.84,.148,1.43,.31],
   [.212,-.09,-.035,-.36,.19,.186,1.19,.71],
   [.326,1.47,-.435,-.29,.83,.178,1.07,.54],
   [.414,1.82,-.51,-.23,.88,.15,1.01,.385],
   [.57,1.44,-.14,-.32,.55,.104,1.06,.32],
   [.697,.97,.32,-.42,.24,.074,1.18,.38],
   [.94,...guard]],
  [[.083,1.92,-.545,-.48,.73,.231,.99,.31],
   [.19,.048,.062,-.53,-.17,.152,1.14,.73],
   [.302,-1.21,.79,-.74,-.79,.082,1.49,.57],
   [.409,-1.44,1.23,-1.07,-.89,.052,1.61,.375],
   [.69,...guard]],
  // Let the head of the sword hang behind the hands before committing.
  [[.176,-.63,2.02,-1.32,-.61,.073,1.82,.31],
   [.312,.035,-.328,-1.49,.19,.283,.97,.73],
   [.376,.215,-.545,-1.56,.39,.352,.83,.63],
   [.474,.299,-.49,-1.51,.45,.304,.87,.535],
   [.615,-.095,-.22,-1.24,.09,.196,1.01,.395],
   [.92,...guard]],
  // Rupture digs the point in, then tears the blade up through the street.
  [[.193,-1.28,-.595,.86,-.93,.303,.89,.31],
   [.326,-.026,.07,1.32,.135,.159,1.11,.765],
   [.435,.54,1.48,1.51,.655,.026,1.73,.53],
   [.537,.73,1.82,1.37,.65,.062,1.64,.415],
   [.681,.42,1.47,.74,.26,.093,1.41,.37],
   [.93,...guard]]
]};

// If the blade finished on the other side, scoop from there instead of sweeping
// back through the ground during the wind-up. Both paths end in the same guard.
bloodStyle.reverse=bloodStyle.poses[4].map((q,i)=>
  i===5 ? q : q.map((v,j)=>j===1||j===3||j===4 ? -v : v));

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
      col=vec4(c,smoothstep(0.,.22,t)*(1.-smoothstep(.89,1.,t))*(1.-smoothstep(.955,1.,x))*(1.-smoothstep(.01,.19,age)));`);
    this.rift=layer(scene,new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),`
      float t=1.-st.y,x=st.x-.5;
      float jag=.048*sin(26.*t)+.021*sin(83.*t);
      float width=1.-smoothstep(.04,.42,age);
      float d=abs(x-jag*width);
      float forks=abs(abs(x-jag)-.34*fract(t*6.));
      vec3 c=vec3(2.,.024,.07)*(exp(-d*14.)+exp(-forks*70.)*exp(-abs(x)*7.));
      c+=vec3(2.,1.1,.64)*exp(-d*94.)*exp(-age*7.);
      col=vec4(c,width*smoothstep(0.,.06,t)*(1.-smoothstep(.87,1.,t)));`);
    // Vertical sheet above the fault. Individual jets break through in sequence.
    this.burst=layer(scene,new THREE.PlaneGeometry(1,1).rotateY(-Math.PI/2),`
      float u=st.x,y=st.y;
      float t=age-u*.088;
      float b=11.*u-y*.23;
      float seed=fract(sin(floor(b)*136.7+5.)*531.45);
      float h=(.39+seed*.59)*smoothstep(-.025,.071,t)*(1.-smoothstep(.09,.36,t));
      float v=y/max(.001,h);
      float x=abs(fract(b)-.5);
      float point=1.-smoothstep(.22,.49,x+v*.32);
      float flame=point*(1.-smoothstep(.13,1.,v));
      vec3 c=vec3(1.4,.012,.025)*flame+vec3(1.2,.34,.055)*exp(-13.*x)*flame;
      c+=vec3(1.5,.48,.16)*exp(-18.*y);
      col=vec4(c,smoothstep(-.025,.02,t)*(1.-smoothstep(.11,.41,t))*smoothstep(0.,.08,u)*smoothstep(0.,.065,y)*(1.-smoothstep(.92,1.,u)));`);
    this.glint=layer(scene,new THREE.PlaneGeometry(),`
      vec2 q=st*2.-1.;
      float beam=exp(-abs(q.x)*76.-abs(q.y)*4.)+exp(-abs(q.y)*64.-abs(q.x)*3.);
      vec3 c=vec3(1.65,.015,.027)*exp(-length(q)*5.)+vec3(1.5,.78,.37)*beam;
      col=vec4(c,1.-smoothstep(.0,.12,age));`);
    this.point=new THREE.Vector3();
  }
  update(dt){
    for(const m of [this.trail,this.rift,this.burst,this.glint])if(m.visible && (m.material.uniforms.age.value+=dt)>.56)m.visible=false;
  }
  follow(g){
    const w=g.sw,t=g.st;
    if(this.move!==w||t<this.last){this.move=w;this.count=0;}
    this.last=t;
    if(w.secondary && t<w.hit){
      const m=this.glint,k=Math.min(1,t/w.wind);
      m.position.copy(g.hero.blade.localToWorld(this.point.set(0,-1.41,0)));
      m.quaternion.copy(g.ui.cam.quaternion);m.rotateZ(t*2);
      m.scale.setScalar(.16+1.67*k*k);light(m);
    }
    if(t<w.wind*.83||t>bloodStyle.poses[w.stage][2][0]||this.count>=33)return;
    if(this.count && t-this.sampleTime<.009 && t!==w.hit)return;
    this.sampleTime=t;
    const m=this.trail,attr=m.geometry.attributes.position;
    const u=Math.min(1,(t-w.wind*.83)/(bloodStyle.poses[w.stage][2][0]-w.wind*.83));
    for(const i of [0,1]){
      const v=g.hero.blade.localToWorld(this.point.set(.03,i?-1.715:-.36,0));
      attr.setXYZ(this.count*2+i,v.x,v.y,v.z);
      m.geometry.attributes.uv.setY(this.count*2+i,1-u);
    }
    attr.needsUpdate=m.geometry.attributes.uv.needsUpdate=true;
    m.geometry.setDrawRange(0,this.count++*6);
    light(m);
  }
  stroke(g){
    if(!g.sw.secondary){
      if(g.sw.stage===3){
        g.jolt(Math.sin(g.face),Math.cos(g.face),6);
        g.snd.play('thump',{r:.54,g:.76,w:.18});
      }
      return;
    }
    const p=g.pos,a=g.face,m=this.rift,s=Math.sin(a),c=Math.cos(a);
    const length=g.spells.open(p.x,p.z,p.y+1.18,a,g.sw.reach);
    m.scale.set(3.35,1,length);m.rotation.y=a;
    m.position.copy(p).addScaledVector(this.point.set(s,0,c),length*.5);
    m.position.y+=.105;light(m);
    const jet=this.burst,height=1.38+g.drops*.18;
    jet.position.copy(m.position);jet.position.y+=height*.5-.04;
    jet.rotation.y=a;jet.scale.set(1,height,length);light(jet);
    g.flash={x:p.x+s,y:p.y+.6,z:p.z+c,k:1.8};
    g.punch=1;
    for(let r=.4;r<length;r+=.36){
      g.scatter(p.x+s*r,p.y+.14,p.z+c*r,4,[0xff2c25,0x8d0518,0xffb57a],
        {v:1.4,h:.12,up:3.8,l:.42,s:R=>[.025,.12+R()*.24,.021]});
    }
    g.snd.play('thump',{r:.51,g:1.26,w:.22});
    g.snd.play('dent',{r:.62,g:.68,w:.18,wait:.055});
    g.snd.play('fall',{at:[p.x+s*length*.7,p.z+c*length*.7],r:.78,g:.85,w:.22,wait:.132});
    g.snd.play('swing',{r:.57,g:.93,w:.22,wait:.048});
    g.jolt(s,c,10);
  }
  hit(g,x,y,z){
    const big=g.sw.stage>=3,a=g.face,dir=g.sw.dir;
    const burst=g.sw.secondary;
    g.stop=Math.max(g.stop,burst?.137:big?.116:g.sw.stage===1?.078:.069);
    g.punch=Math.max(g.punch,burst?1.4:big?1:.72);
    g.flash={x,y,z,k:burst?2.5:big?1.55:.77};
    g.jolt(big?Math.sin(a):Math.cos(a)*dir,big?Math.cos(a):-Math.sin(a)*dir,burst?19:big?16:10);
    g.scatter(x,y,z,big?38:19,[0x940821,0xff3121,0xffb27a,0xffdfb9],{
      dx:Math.cos(a)*dir*2,dz:-Math.sin(a)*dir*2,v:3.3,h:.2,up:3,l:.51,s:R=>[.03,.08+R()*.23,.028]
    });
    if(!burst)g.snd.play('thump',{at:[x,z],r:big?.71:.82,g:big?.8:.88,w:.14});
    g.snd.play('clank',{at:[x,z],r:.83,g:.39,w:.12,wait:.032});
  }
}
