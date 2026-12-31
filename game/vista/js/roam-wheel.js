// A stand-in for the lone beasts of a roaming place: the big Broken Wheel, with all of his own rules (fight-wheel.js), at a spot of his own.
import {WHEEL} from './brokenwheel.js';
export default {id:'wheel',name:'The Broken Wheel',leash:15,patience:3,sees:6.5,
 load(){WHEEL.see=6.5/* in his own fight 13: here he shares the ground with others */;return import('./fight-wheel.js')},
 settle(M,[x,z,yaw]){const y=M.arena.y(x,z)??0;M.reset();const f=M.f,b=M.body;f.x=f.cx=x;f.z=f.cz=z;f.y=y;f.face=yaw;f.at=[x,z];b.root.position.set(x,y,z);b.root.rotation.set(0,yaw,0);M.stance()},
 // he does not leave off in the middle of a charge, nor lying
 may:M=>M.f.state==='hunt',calm(M){M.f.cool=2}};
