import * as THREE from 'three';

// One alloy attribute per vertex. In town write normal/depth and the same ID as the original sword.
export function metal(preview = false, texture = null, hit = { value: 0 }, blade = null) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
    defines: { ...(blade === 'bloodletter' ? { BLOOD: 1 } : {}), ...(blade === 'iris' ? { IRIS: 1 } : {}), ...(preview ? { PREVIEW: 1 } : {}), ...(texture ? { ORIGINAL: 1 } : {}) },
    uniforms: { tC: { value: texture }, uHit: hit, finish: { value: 0 } },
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
      in vec3 N,P,V; in vec4 tint; in vec2 st; uniform sampler2D tC; uniform float uHit,finish;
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
        #endif
          if(finish==1.){
            // Selective colour on dry, hatched metal.
            float l=dot(c,vec3(.29,.6,.11));
            float hatch=step(.79,fract(110.*P.y+194.*P.x+grit(floor(P.xy*610.))*.1));
            float inked=smoothstep(.31,.38,l+grit(floor(P.xy*600.))*.16-.16*hatch);
            vec3 printColor=mix(vec3(.068,.057,.061),vec3(1.,.90,.71),inked)*(.8+.17*grit(floor(P.xy*310.)));
            float pigment=max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b);
            c=mix(printColor,c*1.13,smoothstep(.17,.38,pigment));
          }else if(finish==2.){
            // Curved softbox highlights over the retro enamel.
            float band=V.y+.42*V.x+.21*n.x+.1*n.y+.22*sin(V.x*3.);
            float shine=pow(max(0.,cos(13.*band)),12.);
            vec3 gloss=mix(vec3(.32,.62,1.),vec3(.94,1.,1.),smoothstep(-.6,.45,n.y+.2*V.y));
            c=base*(.63+.31*light)+gloss*(.19+.16*n.y+.27*shine)+sheen*.22;
            c=mix(c,c*base*1.35,.26);
          }
        #ifndef PREVIEW
          c=mix(c*.84,vec3(.95,.5,.35),uHit*.55);
          depth=vec4(n.xy*.5+.5,-V.z*.01,.85);
        #endif
        #ifdef IRIS
          // Separate the amethyst from neutral silver, including in the blade's mip levels.
          float violet=smoothstep(.035,.34,base.b-base.g)*smoothstep(.12,.6,base.b);
          c+=vec3(.24,.06,.51)*violet*(1.-.65*clamp(c.b,0.,1.));
        #endif
        #ifdef BLOOD
          // Keep the ruby and narrow vein legible when the blade turns away from the light.
          float ruby=smoothstep(.11,.48,base.r-max(base.g,base.b));
          #ifdef PREVIEW
            c+=vec3(.28,.012,.01)*ruby*(1.-.7*c.r);
          #else
            c+=vec3(.56,.024,.014)*ruby;
          #endif
        #endif
        ink=vec4(c+base*tint.w,1.);
      }`
  });
}

// Keep hit uniforms local to the hero and preview materials local to their renderer.
export function weaponMetal(preview, hit) {
  const materials = new Map();
  return geometry => {
    const { bladeId, bladeMap } = geometry.userData;
    if (!materials.has(bladeId)) materials.set(bladeId, metal(preview, bladeMap, hit, bladeId));
    return materials.get(bladeId);
  };
}
