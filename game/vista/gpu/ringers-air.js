// The air of the ringers' gallery, in the place of the storm (snow.js): dust, most of it in the blades of moonlight and round the lanterns. What it is made of stands in wgsl/ringers-mote.wgsl. calls: what the sound is told (ear.js)
import {frame} from './frame.js';
export class Air{
 constructor(w,place){this.w=w;const g=this.g=w.g;let q=11;const S=new Float32Array(4*9000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32}this.s=g.storage('motes',S);this.focus=frame.uFocus;frame.uFlake.value.set(.0012,.0011,.0010);this.calls=[];const mk=(label,vs)=>g.draw(label,['ringers-mote'],{vs,fs:'fs',targets:['rgba16float'],blend:'add'});this.k=[mk('dust in the blades','vBlade'),mk('dust','vDust')];this.t=1}
 tier(t){this.t=t.snow}
 kick(){}
 splash(){}
 step(){}
 draw(pass,tD){const [a,b]=this.k,r={tD,S:this.s};a.use(pass,r);pass.draw(6,Math.round(3000*this.t));b.use(pass,r);pass.draw(6,Math.round(2600*this.t))}
}
