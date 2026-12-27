// What the fight wants the player to see, as plain numbers: no three.js, no shader, no renderer in here. A renderer hands in where everybody is and which lamps burn, and gets back
//  rims    lamps {x,y,z,strength} of cold light behind the Bellwraith, steady
//  skin    the same cold light laid on his own surface only, where it turns away from the eye: strength, and dir, where it comes from. The more fire shines on him and on the stones around him, the harder it burns
//  bell    strength of the light under his rim
//  pitch   degrees the camera has to look down: it climbs over whatever stands between it and the hero, the Bellwraith above all
//  cut     how far (0..1) props in front of the hero are dissolved around him, flame: how far flames there are, foe: how far the Bellwraith is, as long as the camera has not cleared him
//  ceil    how hard the brightest snow is held back while a toll lights it (0..1)
//  tall    how tall the Bellwraith stands, metres (the hero: 1.8). His file has him at 2.945
export const LOOK={tall:2.4,
 rim:{color:[.66,.80,1],range:2.6,radius:.22,lamp:3.6,/* on the bell alone, when it has fallen */fallen:.45,/* behind him, to the side, above the bell. metres */at:[[.95,0,.50]],skin:{color:[.50,.73,1],base:1.5,perFire:1.5,most:12,/* away from the eye, up */dir:[.62,.78]}},
 rags:{tint:[.27,.33,.43],sat:.5},bronze:{metal:.62,rough:1.12,tint:1.5},
 bell:{color:[1,.29,.05],full:25,range:13,rest:[4.4,1.5,.7],wind:1.45,dizzy:.62,toll:.42,most:1.5},
 crane:{most:18,clear:.35,up:5.6,down:1.7},
 cut:{in:11,out:5,width:.62,foe:.62},
 toll:{ceil:1,fade:3.2}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// Where the camera has to lean, and by how many degrees it has to open, so that hero and enemy are both in the picture: the smallest lean that does it, and only if none does, the opening as well.
// hero {x,y,z}, foe {x,y,z,r,h} (a cylinder; also: more of them that have to be seen, it leans to the middle of all; foot: how near to the lower edge he may stand, 1 is the edge), cam {yaw, pitch, dist, fov (degrees, as set), aspect, lift, at: {x,z}, where it already looks, seen from the hero}, least: it leans at least this share of the way. Gives back {x,z,wide,k}: metres on the ground, degrees
export const FRAME={side:.86,top:.70,foot:.78,most:24,/* where the hero himself may never be past, whatever else there is to see: shares of half the picture */hold:{side:.86,top:.80,foot:.84}};
export function both(hero,foe,cam,least=0){const y=cam.yaw*Math.PI/180,a=cam.pitch*Math.PI/180,sy=Math.sin(y),cy=Math.cos(y),sa=Math.sin(a),ca=Math.cos(a),T=Math.tan(cam.fov*Math.PI/360),all=[foe,...(foe.also||[])],dx=all.reduce((s,q)=>s+q.x,0)/all.length-hero.x,dz=all.reduce((s,q)=>s+q.z,0)/all.length-hero.z,P=[],ax=cam.at?.x||0,az=cam.at?.z||0;const add=(x,h,z)=>P.push([x-hero.x-ax,h-hero.y-(cam.lift??1),z-hero.z-az]);
 for(const s of [-.4,.4]){add(hero.x+cy*s,hero.y,hero.z-sy*s);add(hero.x+cy*s,hero.y+1.8,hero.z-sy*s)}for(const f of all)for(let i=0;i<8;i++){const q=i*Math.PI/4;for(const h of [0,f.h])add(f.x+Math.sin(q)*f.r,f.y+h,f.z+Math.cos(q)*f.r)}
 /* leaning, it also gives up what it looked at aside of him */const need=k=>{let n=0;for(const [px,py,pz] of P){const u=px-dx*k,w=pz-dz*k,X=u*cy-w*sy,Y=-(u*sy+w*cy)*sa+py*ca,Z=cam.dist-((u*sy+w*cy)*ca+py*sa);if(Z<1)return 9;n=Math.max(n,Math.abs(X)/(Z*T*cam.aspect*FRAME.side),Y>0?Y/(Z*T*FRAME.top):-Y/(Z*T*(foe.foot||FRAME.foot)))}return n};
 let k=least,n=need(k);for(let i=least+.02,b=n;n>1&&i<=.9;i+=.02){b=need(i);if(b<n){n=b;k=i}}return{x:dx*k,z:dz*k,k,wide:n>1?Math.min(FRAME.most,2*Math.atan(T*n)*180/Math.PI-cam.fov):0}}
export class Look{
 // blocks: what stands around, {x,z,y,r,h,fire}: foot, radius, height above it
 constructor(blocks,pitch){this.blocks=blocks;this.base=pitch;this.tilt=this.tiltV=0;this.cut=this.flame=this.foe=this.ceil=0;this.skin={strength:0,dir:[0,1,0]};this.rims=LOOK.rim.at.map(()=>({x:0,y:-90,z:0,strength:0}));this.pitch=pitch;this.bell=0}
 clear(){this.tilt=this.tiltV=this.cut=this.flame=this.foe=this.ceil=0;this.pitch=this.base}
 // how much of a body of that height is covered by a block, seen from the camera: along: metres the block stands nearer to the camera, side: beside the line
 static over(b,p,yaw){const s=Math.sin(yaw),c=Math.cos(yaw),dx=b.x-p.x,dz=b.z-p.z;return{along:dx*s+dz*c,side:Math.abs(dx*c-dz*s)}}
 // hero {x,y,z}, foe {x,y,z,r,h,alive}, cam {x,z,yaw}, pitch now (degrees)
 see(dt,hero,foe,cam){const C=LOOK.crane,K=LOOK.cut,now=(this.base+this.tilt)*Math.PI/180;let want=0,cut=0,flame=0,through=0,open=0;
  const climb=(b,k=1)=>{const o=Look.over(b,hero,cam.yaw);if(o.along<=.1||o.along>4)return;const near=1-ss(b.r+.20,b.r+.85,o.side),a=o.along,h=b.y+b.h-hero.y-C.clear;if(near<=0||h<=0)return;const need=Math.atan2(h,a)*180/Math.PI-this.base;want=Math.max(want,cl(need,0,C.most)*near*ss(.1,.65,a)*k)};
  /* foe.parts: his body, and the bell where it really hangs: reeling, it leans far over */if(foe?.alive)for(const q of foe.parts){climb(q);const o=Look.over(q,hero,cam.yaw);if(o.along>.05&&o.along<4)through=Math.max(through,ss(.55,1.15,q.y+q.h-hero.y-o.along*Math.tan(now))*(1-ss(q.r+.1,q.r+.5,o.side))*ss(.05,.3,o.along))}
  /* one who says so (see: how far) opens as soon as any of him comes near the line between eye and hero, before he is there. Only what is nearer to the eye than the hero is taken away, and only round him */if(foe?.alive&&foe.see)for(const q of foe.parts){const o=Look.over(q,hero,cam.yaw);if(o.along>-.7&&o.along<5&&o.side<q.r+1.1&&q.y+q.h>hero.y+.3)open=foe.see}
  for(const b of this.blocks){if(b.fire)climb(b,.7);const o=Look.over(b,hero,cam.yaw);if(o.along<-.1||o.along>4)continue;const low=o.along*Math.tan(now),top=b.y+b.h-hero.y-low;/* he is covered up to here */const k=ss(.05,.45,top)*(1-ss(b.r+.25,b.r+.6,o.side));cut=Math.max(cut,k);if(b.fire)flame=Math.max(flame,(1-ss(b.r+.2,b.r+.7,o.side))*ss(.05,.6,b.y+b.h+b.fire-hero.y-low))}
  // the camera rises quickly and comes down late and slowly, so that circling him does not rock it
  const w=want>this.tilt?C.up:C.down,h=Math.min(dt,.05);this.tiltV+=((want-this.tilt)*w*w-2*w*this.tiltV)*h;this.tilt=cl(this.tilt+this.tiltV*h,0,C.most);this.pitch=this.base+this.tilt;
  const go=(a,b)=>a+(b-a)*(1-Math.exp(-dt*(b>a?K.in:K.out)));this.cut=go(this.cut,cut);this.flame=go(this.flame,flame);this.foe=open>this.foe?open+(this.foe-open)*Math.exp(-dt*24):go(this.foe,Math.max(open,through*K.foe))}
 // lamps: {x,y,z,light,range}, light: brightness as the eye takes it
 light(foe,bell,cam,lamps){const R=LOOK.rim;let E=0;for(const l of lamps){const d2=(l.x-foe.x)**2+(l.y-foe.y-1.3*foe.size)**2+(l.z-foe.z)**2;if(d2<l.range*l.range)E+=l.light/(d2+.5)}this.fireOnHim=E;const on=foe.alive&&foe.y>-34/* the far bank lies five metres down: he has his edge there as well */,s=on?R.lamp:foe.bell?R.fallen:0,K=R.skin,dx=bell.x-cam.x,dz=bell.z-cam.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
  R.at.forEach(([back,side,up],i)=>{const q=this.rims[i],Z=foe.size;q.x=bell.x+(ux*back-uz*side)*Z;q.z=bell.z+(uz*back+ux*side)*Z;q.y=s?bell.y+up*Z:-90;q.strength=s*Z*Z});this.skin.strength=on?Math.min(K.most,K.base+K.perFire*E):0;this.skin.dir=[ux*K.dir[0],K.dir[1],uz*K.dir[0]]}
 // the light under the rim. glow: how the rules have it, flash: 1 at the blow, big: size of this toll
 ember(state,dead,glow,flash,big,st){const B=LOOK.bell,g=Math.max(0,glow-.05);let k=dead||state==='dizzy'?B.dizzy*g:state==='wind'?B.wind*g:Math.min(B.rest[0]*g,B.rest[1]+B.rest[2]*g);if(state==='die'&&st>1.2)k*=1.5;k=Math.min(k+flash*B.toll*big,Math.max(k*.75,B.most));if(state==='dizzy')k*=3.2+1.6*Math.sin(st*11)*Math.sin(st*7.3);return this.bell=k}
 toll(){this.ceil=LOOK.toll.ceil}
 fade(dt){this.ceil*=Math.exp(-dt*LOOK.toll.fade);if(this.ceil<.01)this.ceil=0}
}
