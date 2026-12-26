// A stand-in for the hero: a hooded figure, 1.8 m, that walks where the place lets it, leaves footprints and wears a cloak the wind pulls at.
import * as THREE from 'three';
import {surface} from './material.js';import {block,lathe,lump,smooth,at,n3} from './kit.js';import {mergeGeometries} from '../lib/addons/utils/BufferGeometryUtils.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export class Subject{
 static async make(A,place){const [cloth,rust]=await Promise.all([A.set('rough_linen'),A.set('rust_coarse_01')]);return new Subject(cloth,rust,place)}
 constructor(cloth,rust,place){this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);const c=place.camera.game||{};const s=c.start||[0,0];this.p=V(s[0],0,s[1]);this.yaw=c.yaw??Math.PI;this.v=V();this.phase=0;this.wind=V(...(place.weather?.wind||[.6,0,.2]));this.side=1;this.gone=0;
  const mC=surface({...cloth,scale:.55,tint:[.25,.225,.21],saturation:.6,normalScale:1.6,snow:.42,foliage:0,doubleSided:true,porous:.4,film:.2,vary:.3,ground:false,glaze:0}),mD=surface({...cloth,scale:.4,tint:[.09,.07,.055],snow:.2,porous:.4,film:.2,vary:.3,glaze:0}),mM=surface({...rust,scale:.5,tint:[.32,.32,.34],metal:.85,rough:.62,snow:.35,vary:.3,porous:0,film:.2,glaze:0});
  const add=(m,...g)=>{const q=new THREE.Mesh(g.length>1?mergeGeometries(g.map(x=>{x=x.index?x.toNonIndexed():x;for(const k in x.attributes)if(!['position','normal','uv'].includes(k))x.deleteAttribute(k);return x})):g[0],m);q.userData.dynamic=true;q.frustumCulled=false;this.body.add(q);return q};
  // the cloak is a grid that is bent every frame
  const U=56,H=22;this.U=U;this.H=H;const g=new THREE.PlaneGeometry(1,1,U,H);this.cloak=add(mC,g);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2.1,uv.getY(i)*1.5);
  const hood=(()=>{const g=new THREE.SphereGeometry(.155,36,26);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=z/.155;x*=.90;z*=1.12;if(f>.45){z-=(f-.45)*.11;y-=(f-.45)*.03;}if(f<-.2){z-=.03*(-f);y+=-.03*(-f);}const k=1+.07*(n3(x*17,y*13,z*17,5)-.5)*2;p.setXYZ(i,x*k,y*1.12,z*k);}const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.2,u.getY(i)*.6);return at(smooth(g),0,1.655,.01)})();add(mC,hood);
  const mantle=(()=>{const g=lathe([[.08,1.60],[.13,1.555],[.19,1.50],[.245,1.43],[.27,1.35],[.262,1.29],[.24,1.27]],44);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.05*Math.sin(a*7+p.getY(i)*9);p.setXYZ(i,p.getX(i)*k*1.02,p.getY(i)+.018*Math.sin(a*5),p.getZ(i)*k*.76);}return smooth(g)})();add(mD,mantle);
  const pad=s=>{const g=new THREE.SphereGeometry(.115,22,12,0,6.283,0,1.75);g.scale(1.05,.8,1);return at(g,s*.235,1.40,0,0,0,-s*.35)};add(mM,pad(1),pad(-1));
  const sw=[block(.052,.86,.012,{r:.004,bump:.001}),at(block(.21,.026,.026,{r:.008,bump:.002}),0,.44,0),at(block(.026,.18,.026,{r:.01,bump:.002}),0,.54,0),at(lump(.027,3,{detail:3}),0,.645,0)];for(const q of sw)at(q,.03,1.20,-.245,.10,0,.62);add(mM,...sw);
  this.feet=[1,-1].map(s=>{const f=add(mD,at(block(.105,.13,.27,{r:.04,bump:.006}),0,.065,.03),at(lathe([[.0,.1],[.055,.1],[.062,.3],[.075,.5],[0,.5]],16),0,0,-.03));f.userData.s=s;return f});
  this.shape(0);}
 shape(t){const {U,H}=this,p=this.cloak.geometry.attributes.position,c=Math.cos(-this.root.rotation.y),s=Math.sin(-this.root.rotation.y),w=this.wind,v=this.v;// wind and drag in the body's own frame
  const dx=w.x*.085-v.x*.085,dz=w.z*.085-v.z*.085,lx=dx*c+dz*s,lz=-dx*s+dz*c;const gust=.75+.5*n3(t*.9,3,1);let i=0;
  for(let j=0;j<=H;j++){const k=j/H,y=1.47-k*1.36,r=k<.12?.20+k*.5:.262+.155*Math.pow(k,1.5);for(let q=0;q<=U;q++,i++){const f=q/U,a=.42+f*(6.283-.84);// open at the front (+z)
    const fold=Math.sin(a*8+k*1.4+Math.sin(a*3)*1.1)*.038*Math.pow(k,1.2)+Math.sin(a*17+k*4)*.008*k,R=r+fold;const fl=k*k*gust,wv=Math.sin(t*5.2-k*4.6+a*2.)*.034*k*k*(1+Math.hypot(lx,lz)*3);
    p.setXYZ(i,Math.sin(a)*R*1.03+lx*fl+wv,y+Math.hypot(lx,lz)*fl*.55+.02*Math.sin(a*8+1)*k*k,Math.cos(a)*R*.82+lz*fl+wv*.6);}}
  p.needsUpdate=true;this.cloak.geometry.computeVertexNormals();}
 step(dt,t,world,ix,iz,run){const l=Math.hypot(ix,iz)||1,sp=run?4.6:2.7,k=1-Math.exp(-dt*9);this.v.x+=(ix/l*sp-this.v.x)*k;this.v.z+=(iz/l*sp-this.v.z)*k;const px=this.p.x,pz=this.p.z;const nx=px+this.v.x*dt,nz=pz+this.v.z*dt;
  if(world.free(nx,nz)){this.p.x=nx;this.p.z=nz}else if(world.free(nx,pz)){this.p.x=nx;this.v.z*=.5}else if(world.free(px,nz)){this.p.z=nz;this.v.x*=.5}else{this.v.x=this.v.z=0}
  const y=world.ground(this.p.x,this.p.z);if(y!==null)this.y=y;if(!this.on){this.on=true;this.p.y=this.y??0;}this.p.y+=((this.y??0)-this.p.y)*(1-Math.exp(-dt*14));
  const v=Math.hypot(this.v.x,this.v.z);if(v>.15){const a=Math.atan2(this.v.x,this.v.z);let d=((a-this.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;this.yaw+=d*(1-Math.exp(-dt*11));}
  const st=run?.62:.44,mv=Math.hypot(this.p.x-px,this.p.z-pz);this.gone+=mv;if(this.gone>st){this.gone-=st;this.side*=-1;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);world.trail?.foot(this.p.x+c*.12*this.side+s*.1,this.p.z-s*.12*this.side+c*.1,this.yaw+.1*this.side,.95);}
  const w=Math.min(v/2.7,1.3),ph=(this.gone/st+(this.side>0?1:0))*Math.PI;for(const f of this.feet){const a=Math.sin(ph+(f.userData.s>0?0:Math.PI));f.position.set(f.userData.s*.105,Math.max(0,Math.cos(ph+(f.userData.s>0?0:Math.PI)))*.09*w,a*.23*w);}
  this.root.position.copy(this.p);this.root.position.y-=.035;this.root.rotation.y=this.yaw;this.body.rotation.x=.10*w;this.body.rotation.z=Math.sin(ph)*.018*w;this.body.position.y=Math.abs(Math.cos(ph))*.028*w;this.shape(t);this.root.updateMatrixWorld(true);}
 // the figure as it stands, footprints under its boots
 stand(world){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);for(const q of [1,-1])world.trail?.foot(this.p.x+c*.105*q,this.p.z-s*.105*q,this.yaw+.1*q,.9);}
}
