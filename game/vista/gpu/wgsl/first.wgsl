//#use common
// What stands still, first of all as distance only: what lies behind it is then never painted
@vertex fn vs(@location(0) p:vec3f)->@builtin(position) vec4f{return F.uVP*vec4f(p,1.);}
