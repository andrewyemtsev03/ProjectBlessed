import * as THREE from 'three';

// One alloy attribute per vertex. In town write normal/depth and the same ID as the original sword.
export function metal(preview = false, texture = null, hit = { value: 0 }) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
    defines: { ...(preview ? { PREVIEW: 1 } : {}), ...(texture ? { ORIGINAL: 1 } : {}) },
    uniforms: { tC: { value: texture }, uHit: hit },
    vertexShader: `
      #ifndef ORIGINAL
      in vec4 alloy;
      #endif
      out vec4 tint; out vec3 N,P,V; out vec2 st;
      void main(){
        #ifdef ORIGINAL
          tint=vec4(1.,1.,1.,0.);
        #else
          tint=alloy;
        #endif
        st=uv; P=position*2.2; N=normalMatrix*normal;
        V=(modelViewMatrix*vec4(P,1.)).xyz;
        gl_Position=projectionMatrix*vec4(V,1.);
      }`,
    fragmentShader: `
      precision highp float;
      in vec3 N,P,V; in vec4 tint; in vec2 st; uniform sampler2D tC; uniform float uHit;
      layout(location=0) out vec4 ink;
      #ifndef PREVIEW
      layout(location=1) out vec4 depth;
      #endif
      float grit(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 base=tint.rgb;
        #ifdef ORIGINAL
          base=texture(tC,st).rgb;
        #endif
        float light=dot(n,normalize(vec3(-.6,.45,.75)));
        float sheen=pow(max(dot(n,normalize(vec3(.27,.18,1.))),0.),27.);
        float rim=pow(1.-abs(n.z),3.);
        vec3 c=base*(.42+.56*max(light,0.))+.31*sheen*mix(base,vec3(1.),.32)+rim*vec3(.28,.32,.38);
        #ifdef PREVIEW
          float k=V.y+V.x*.26+n.x*.23;
          float bands=.14*sin(19.*k)+.08*cos(32.*k)+.21*smoothstep(.5,.95,cos(9.*k));
          float wear=grit(floor(P.xy*vec2(1120.,104.)))*.18+grit(floor(P.xy*610.))*.16;
          c=c*(.90+bands+wear)+vec3(.28,.19,.11)*pow(max(-n.x,0.),6.);
        #else
          c=mix(c*.84,vec3(.95,.5,.35),uHit*.55);
          depth=vec4(n.xy*.5+.5,-V.z*.01,.85);
        #endif
        ink=vec4(c+base*tint.w,1.);
      }`
  });
}
