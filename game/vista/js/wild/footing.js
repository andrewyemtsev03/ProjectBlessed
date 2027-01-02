/* WHERE ONE STANDS IN THE OPEN COUNTRY, as the fight asks for it: what js/fight.js has as its Arena for a place with an end, without a net over all of it. Every answer comes from the land itself (js/wild/land.js) and from what is set on it (dress.closed), so a pack finds its way round a tree that came in with its ground a moment ago.
   What stops him is asked in one place for him, for the hogs and for who walks without a fight: js/grey/walker.js (stop, move, LIMITS).
   Nobody falls here: no edge lets anyone go (stage.closed), water that is too deep and ground that is too steep end the way like a wall.
   sol: what a fight itself leaves lying, [x, z, metres round] (js/fight-hermit.js: the halves of his face). g: a place with an end has its net there; here it is empty, and whoever writes into it writes nothing
   Ways round things are looked for on a net of CELL metres, and only as much of it is ever worked out as somebody has asked for; readies() does it ahead, a little with every picture, where a pack lives */
import {Walker,LIMITS} from '../grey/walker.js';
const CELL=.5,ROOM=.38/* metres round a spot on that net that have to be free */,KEPT=90000,AHEAD=40,TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),{move,stop}=Walker.prototype;
export class Footing{
 constructor(world,land,closed){this.w=world;this.land=land;this.lies=[];this.g=new Float32Array(0);this.gw=0;this.closed=(x,z,pad=.24)=>closed(x,z,pad)||this.lies.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+pad);this.b=world.bounds;this.box=[];this.C=CELL;this.net=new Map();this.todo=[]}
 id(){return -1}/* a cell of g: none (js/fight-mason.js asks) */
 /* the same country for who swims: no water is too deep, the height is that of the bed */get swims(){return this.swims_??=new Footing(this.w,Object.create(this.land,{water:{value:()=>null}}),(x,z,pad)=>this.closed(x,z,pad))}
 get sol(){return this.lies}set sol(L){for(const s of [...this.lies,...L]){const n=Math.ceil((s[2]+ROOM+CELL)/CELL),i=Math.floor(s[0]/CELL),j=Math.floor(s[1]/CELL);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)this.net.delete((i+a+40000)*80001+j+b+40000)}this.lies=L}
 y(x,z){const g=this.land.ground(x,z),w=this.land.water(x,z);return w!==null&&w-g>LIMITS.wade?null:g}
 // the height of what stands there: a trunk, a wall, a rock hides who is behind it
 top(x,z){return this.land.ground(x,z)+(this.closed(x,z,0)?1.5:0)}
 /* a kind whose first blow has no reach (the Rope men) asks the rules of a pack for a spot that is no number (roam-pack.js, hunt): nobody stands there, and they take the next best */on(x,z,pad=0){if(x!==x||z!==z)return false;if(this.y(x,z)===null||this.closed(x,z,pad)||this.land.barred(x,z))return false;const G=this.land,e=.7;return Math.hypot(G.ground(x+e,z)-G.ground(x-e,z),G.ground(x,z+e)-G.ground(x,z-e))/(2*e)<=LIMITS.climb}
 air(){return false}brink(){return null}railed(){return true}rim(){return null}edge(){}
 deep(x,z,R){return this.into(null,x,z,R)>0}into(s,x,z,R){return this.closed(x,z,R)?.2:-1}
 // out of whatever it is in, to the nearest free ground
 clear(p,R){if(!this.closed(p.x,p.z,R*.5)&&this.y(p.x,p.z)!==null)return;for(let r=.3;r<9;r+=.3)for(let i=0;i<16;i++){const x=p.x+Math.sin(i/16*TAU)*r,z=p.z+Math.cos(i/16*TAU)*r;if(this.on(x,z,R*.6)){p.x=x;p.z=z;return}}}
 // from where it was to where it wants to be, or along what is in the way
 keep(p,r,was){if(!was)return this.clear(p,r);const q=this.q??={pos:{x:0,z:0},G:this.land,places:{closed:(x,z)=>this.closed(x,z,this.r)},stop};this.r=r*.57;q.pos.x=was.x;q.pos.z=was.z;move.call(q,p.x-was.x,p.z-was.z);p.x=q.pos.x;p.z=q.pos.z}

 /* ---- the net ---- its height, or NaN where nobody can stand */
 cell(i,j){const k=(i+40000)*80001+j+40000;let y=this.net.get(k);if(y===undefined){const x=(i+.5)*CELL,z=(j+.5)*CELL;if(this.net.size>KEPT)this.net.clear();this.net.set(k,y=this.on(x,z,ROOM)?this.y(x,z):NaN)}return y}
 readies(x,z,r){this.todo.push({i0:Math.floor((x-r)/CELL),j0:Math.floor((z-r)/CELL),n:Math.ceil(2*r/CELL),at:0})}
 step(){const t=this.todo[0];if(!t)return;for(let k=0;k<AHEAD&&t.at<t.n*t.n;k++,t.at++)this.cell(t.i0+t.at%t.n,t.j0+(t.at/t.n|0));if(t.at>=t.n*t.n)this.todo.shift()}
 // step: how high a ledge the one who asks can take
 line(ax,az,bx,bz,step=9){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/(CELL*.8));let was=null;for(let i=1;i<=n;i++){const y=this.cell(Math.floor((ax+(bx-ax)*i/n)/CELL),Math.floor((az+(bz-az)*i/n)/CELL));if(y!==y||was!==null&&Math.abs(y-was)>step)return false;was=y}return true}
 // the next spot to make for on the way from a to b, or null if there is none within MORE metres to either side
 path(ax,az,bx,bz,step=9){const MORE=10,i0=Math.floor((Math.min(ax,bx)-MORE)/CELL),j0=Math.floor((Math.min(az,bz)-MORE)/CELL),W=Math.ceil((Math.abs(bx-ax)+2*MORE)/CELL),H=Math.ceil((Math.abs(bz-az)+2*MORE)/CELL);if(W*H>20000)return null;const Y=c=>this.cell(i0+c%W,j0+(c/W|0)),near=(x,z)=>{const a=Math.floor(x/CELL)-i0,b=Math.floor(z/CELL)-j0;for(let r=0;r<5;r++)for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){if(Math.max(Math.abs(u),Math.abs(v))!==r)continue;const i=a+u,j=b+v,y=i<0||j<0||i>=W||j>=H?NaN:Y(j*W+i);if(y===y)return j*W+i}return-1},s=near(ax,az),e=near(bx,bz);if(s<0||e<0)return null;
  const from=new Int32Array(W*H).fill(-1),q=[e];from[e]=e;for(let k=0;k<q.length&&from[s]<0;k++){const c=q[k],i=c%W,y=Y(c);for(const [o,ok] of [[1,i<W-1],[-1,i>0],[W,c+W<W*H],[-W,c>=W]])if(ok&&from[c+o]<0&&Math.abs(Y(c+o)-y)<=step){from[c+o]=c;q.push(c+o)}}if(from[s]<0)return null;
  const P=[];for(let c=s;c!==e;c=from[c])P.push(c);P.push(e);const at=c=>[(i0+c%W+.5)*CELL,(j0+(c/W|0)+.5)*CELL];let j=P.length-1;while(j>0&&!this.line(ax,az,...at(P[j]),step))j=Math.floor(j*.7);return at(P[cl(j,Math.min(2,P.length-1),P.length-1)])}
}
