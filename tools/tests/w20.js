//reload
G.enter();await G.wild.load();G.live(9);const g=G.game;g.level=2;G.input.live=true;G.input.mx=600;G.input.my=300;
G.quiet=()=>g.foes.forEach(f=>{f.dead=1;f.show(false);f.on=false;f.x=-160;f.z=-60});const L=await import('/js/land.js');
G.quiet();g.pos.set(-28,0,3.5);let t=0,i=0;const way=L.ROAD.slice(1,-1).map(p=>[...p]);
while(way.length&&t<60){t+=1/60;const [x,z]=way[0],d=Math.hypot(x-g.pos.x,z-g.pos.z);if(d<1.2){way.shift();continue}g.path=[[x,z]];g.hp=100;if(g.foes[0].dead<1)G.quiet();if(G.eyes.out)G.eyes.yaw=Math.atan2(-(x-g.pos.x),-(z-g.pos.z));G.step(1/60);}
console.log('walked the road in',t.toFixed(1),'s, left',way.length,'at',g.pos.x.toFixed(1),g.pos.z.toFixed(1));
let out1=0,stuck=0,far=[0,0,0,0];for(let k=0;k<70;k++){const o=L.OPEN[k%6];g.pos.set(o[0]+(k*7%5)-2,0,o[1]+(k*3%5)-2);g.push(g.pos,.42);g.pos.y=G.hgt(g.pos.x,g.pos.z);const a=k*.9;G.eyes.out=true;G.eyes.s=1;G.eyes.yaw=a;G.input.k.clear();G.input.k.add('KeyW');let px=g.pos.x,pz=g.pos.z;for(let j=0;j<420;j++){g.calm=[0,0];G.step(1/60);if(g.pos.x<-45.6&&L.beyond(g.pos.x,g.pos.z)>.05)out1++;}far[0]=Math.min(far[0],g.pos.x);far[1]=Math.min(far[1],g.pos.z);far[2]=Math.max(far[2],g.pos.z);if(!isFinite(g.pos.x))stuck++;}
G.input.k.clear();console.log('steps past the edge',out1,'bad',stuck,'reached',far.map(v=>v.toFixed(0)).join());
