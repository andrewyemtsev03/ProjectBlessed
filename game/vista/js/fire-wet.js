// Fire that comes over water: it does not scorch, it hisses out in steam. For places that say how deep their water stands (place.depth, js/place-shore.js); everywhere else nothing of this is done.
//   wet(world,x,z)            is there water over one's toes?
//   level(world,x,z)          how high the water stands there, for the shaders of what lies on the ground (far below everything where there is none)
//   hiss(fx,x,z,{r,k,n})      it boils up: white steam, drops, a ring on the water and froth. r: how wide in metres, k: how hard, n: how many wisps. fx: the fight's (g the grains, world)
//   sprays(world,x,z,n,k,dx,dz)   only drops, for what feet and blades throw up there
const R=Math.random,pn=()=>R()*2-1;
export const wet=(w,x,z)=>(w.place?.depth?.(x,z)||0)>.03;
export const level=(w,x,z)=>w.place?.depth?w.place.sea?.(x,z)??0:-1e3;
export const sprays=(w,x,z,n,k,dx=0,dz=0)=>w.weather?.spray?.(x,z,.12,Math.round(n),k,dx,dz);
export const hiss=(fx,x,z,{r=.4,k=1,n=7}={})=>{const w=fx.world,g=fx.g;globalThis.MORE?.steam(x,z,k);w.own?.sea?.wake.drop(x,z,r*.7,.035*k,.55*k);sprays(w,x,z,14*k,.7+.7*k);const y=level(w,x,z);
 for(let i=0;i<n;i++){const a=R()*6.283,q=r*Math.sqrt(R()),s=Math.sin(a),c=Math.cos(a);/* .15: steam (gpu/wgsl/grain.wgsl) */g.puff(x+s*q,y+.06+R()*.12,z+c*q,s*.8+pn()*.4,.8+R()*2.2*k,c*.8+pn()*.4,.35+R()*.75,.12+R()*R()*.36,.30+R()*.22,.15)}};
