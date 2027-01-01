//#use common
// He alone, as distance only: whatever body stands before him opens over this very shape of him, whole, and not where one guesses him to be (see-fade.js, material.js, see-join.wgsl)
@bind var<uniform> M:mat4x4f;
@vertex fn vs(@location(0) p:vec3f)->@builtin(position) vec4f{return F.uVP*(M*vec4f(p,1.));}
