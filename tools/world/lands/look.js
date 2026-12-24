//reload _bench/world
G.enter(true);G.live(9);const g=G.game;for(let i=0;i<20;i++)G.step(.03);const w=ms=>new Promise(r=>setTimeout(r,ms));
const Z=G.land.D.zones.slice(8).concat(G.land.D.lab.fires2.map(f=>[f[0],'',f[4],f[5],3]));out.names=Z.map(z=>z[0]);
for(let k=0;k<Z.length;k++){const z=Z[k];g.pos.set(z[2],G.hgt(z[2],z[3]),z[3]);g.safe=99;g.hp=g.maxHp;for(let i=0;i<60;i++){g.safe=99;G.step(.03)}g.pos.set(z[2],G.hgt(z[2],z[3]),z[3]);for(let i=0;i<25;i++)G.step(.03);let q=0;for(let i=0;i<200;i++){G.step(.0001);await w(30);q=G.ground.busy||G.ground.queue?.length?0:q+1;if(q>4)break}for(let i=0;i<8;i++)G.step(.03);out['z'+k]=shot()}
