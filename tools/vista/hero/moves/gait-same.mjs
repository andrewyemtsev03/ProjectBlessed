// Is his walk, run, sprint, stop and turn the same to the last figure? Every bone, every picture, as one number for each. node gait-same.mjs, and again with CAND=<another copy's root>: the lines must be alike
process.env.COMBO='1';process.env.MOVES??='0';const say=console.log;console.log=()=>{};const B=await import('./bench.mjs');console.log=say;const {F,A,hero:h,step}=B;
for(const [r,l] of [['longsword',0],['longsword','torch'],['thornblade',0],['pistol',0]])for(const [name,walk,shift] of [['stands',()=>[0,0]],['walks',()=>[0,.36]],['runs',()=>[0,1]],['sprints',()=>[0,1],1],['sprints and stops',t=>t<1.5?[0,1]:[0,0],1],['turns',t=>t<.7?[0,1]:t<1.4?[1,0]:t<2?[-.6,-.8]:[0,1]]]){
 B.reseed(5);B.fresh('r',l||null,r);A.dress();F.cd=0;F.shift=!!shift;let t=0,x=0,n=0,far=[F.pos.x,F.pos.z];F.auto=()=>{F.hp=100;F.safe=1;F.aim.set(F.pos.x,F.pos.y+.9,F.pos.z+7);F.input.seen=true;return walk(t)};
 for(let i=0;i<150;i++){step(1/60);t+=1/60;for(const b of Object.values(h.b))for(const v of b.matrixWorld?.elements||[]){const k=Math.round(v*1e5);x=(Math.imul(x,31)+k)|0;n++}}
 console.log(`${r}${l?'+'+l:''} ${name}: ${x} of ${n}, ${Math.hypot(F.pos.x-far[0],F.pos.z-far[1]).toFixed(3)} m`)}
process.exit(0);
