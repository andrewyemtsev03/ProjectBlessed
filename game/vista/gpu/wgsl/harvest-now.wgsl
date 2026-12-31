// What the shaders of Death know of him just now (js/unique/harvester-spirit.js, tell). His own measure: his height is 1, the ground 0, z the way he strikes
struct Sp{x:vec4f,y:vec4f,z:vec4f,/* world to him */i:vec4f,/* 0..1 how much of him is there, seconds, metres of his height, 0..1 he strikes */n:vec4f,/* 1 he comes or stands, 0 he drains away; how the blow burns up; -; - */
 v:vec4f,/* how he is dragged */lc:vec4f,lu:vec4f,lb:vec4f,ln:vec4f,/* the limb he strikes with: where it begins and how far it reaches | which way, how much of it is there | back along its way, how far round it still hangs in the air | across its way */
 le:vec4f,/* where his crest leans */he:vec4f,/* the hero */k:vec4f,a:vec4f,b:vec4f,/* the box he is in */u:vec4f,/* height above the ground: dot(xyz,p)+w */o:vec4f,/* the hero's blades */w:vec4f,/* how he moves just now: lengths a second */f:vec4f}/* foot in the world */
@bind var<uniform> A:Sp;
