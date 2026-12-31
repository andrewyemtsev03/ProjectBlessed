// A stand-in for the lone beasts of a roaming place: the big Broken Wheel, with all of his own rules (fight-wheel.js), at a spot of his own.
import {WHEEL} from './brokenwheel.js';
const wheel={id:'wheel',name:'The Broken Wheel',leash:15,patience:3,sees:6.5,
 load(){WHEEL.see=6.5/* in his own fight 13: here he shares the ground with others */;return import('./fight-wheel.js')},
 settle(M,[x,z,yaw]){const y=M.arena.y(x,z)??0;M.reset();const f=M.f,b=M.body;f.x=f.cx=x;f.z=f.cz=z;f.y=y;f.face=yaw;f.at=[x,z];b.root.position.set(x,y,z);b.root.rotation.set(0,yaw,0);M.stance()},
 // he does not leave off in the middle of a charge, nor lying
 may:M=>M.f.state==='hunt',calm(M){M.f.cool=2}};
export default wheel;
// the same one with a longer temper (?roam=1&one=warner): he shudders at whoever comes near, and begins only when he is provoked. And the picture is taken from farther off while he fights
export const warner={...wheel,id:'warner',view:'far',warns:{at:7,near:4.5,sec:2},warn(M,on,dt){const w=M.warns_=on?(M.warns_||0)+dt:0,b=M.body.root;b.rotation.y=M.f.face+(on?.05*Math.sin(w*19)*Math.exp(-(w%1.6)*2.2):0)},provoke(M){M.body.root.rotation.y=M.f.face;M.wake()}};
