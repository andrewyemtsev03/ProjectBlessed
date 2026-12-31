// What the shaders of the shadow scythe know of it just now (js/unique/harvester-spirit.js, tell). Its own measure: from the hero to its point is 1; x toward the point, y back along its way, z across the plane it swings in
struct Sp{x:vec4f,y:vec4f,z:vec4f,/* world to it */i:vec4f,/* 0..1 how much of it is there, seconds, metres from the hero to its point, 0..1 it strikes */n:vec4f,/* 1 it gathers or is whole, 0 it tears away; how the blow burns up; radians the shadow hangs behind it; - */
 p0:vec4f,p1:vec4f,p2:vec4f,p3:vec4f,p4:vec4f,p5:vec4f,p6:vec4f,p7:vec4f,a:vec4f,b:vec4f,/* the box it is in */u:vec4f,o:vec4f,w:vec4f,f:vec4f}/* the ground under the hero */
@bind var<uniform> A:Sp;
