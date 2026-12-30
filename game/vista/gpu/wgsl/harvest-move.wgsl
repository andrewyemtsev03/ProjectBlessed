// The streaks Death sheds, moved on by one picture, each by one hand of the card: its points age, are carried by the air, are drawn straight a little, and at its root new ones are set down (js/unique/harvester-wisps.js says where the roots are). What harvest-wisp.wgsl draws comes out of it
const LONG=40;const EV=.030;const FAR=.16;
struct Pt{p:vec4f,/* place, age 0..1 */v:vec4f/* a second, metres along the streak */}
struct Out{p:vec4f,/* place, half its width */a:vec4f}// age, how thick, metres along it, which one
struct Kind{a:vec4f,/* how much it rises, seconds it lasts, half its width at the root and at the end */b:vec4f}// its number, -, -, -
struct Root{p:vec4f,/* place, metres along */v:vec4f}// the way it leaves, how thick
struct Now{t:vec4f,/* seconds, of this picture, how fast they age, the ground */b:vec4f}// 1 he is there, -, -, -
@bind var<uniform> A:Now;
@bind var<storage,read> K:array<Kind>;
@bind var<storage,read> R:array<Root>;// v.w ten more: from nowhere near, begin anew
@bind var<storage,read_write> P:array<Pt>;
@bind var<storage,read_write> T:array<vec4f>;// how thick each point is; its place in the row does not change
@bind var<storage,read_write> N:array<vec4f>;// how many points a streak has, seconds since the last was set
@bind var<storage,read_write> S:array<Out>;
var<private> q:array<Pt,48>;
var<private> k:array<f32,48>;
fn air(p:vec3f,t:f32,s:f32)->vec3f{let a=p.x*1.15+s*.9;let b=p.y*1.05-t*1.1;let c=p.z*1.15+s*1.3;let d=p.x*2.9-t*1.9;let e=p.y*2.7-t*2.4;let f=p.z*2.9+t*1.6;return vec3f(.95*sin(b*1.7+c)+.60*sin(e+f*.7+s),.45*sin(a*1.3+c*1.1+t)+.35*sin(d+f),.95*cos(b*1.6+a)+.60*cos(e-d*.6+s));}
@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) g:vec3u){let s=i32(g.x);let o=s*LONG;let e=K[s];let dt=A.t.y;let on=A.b.x>.5;var n=i32(N[s].x);var own=N[s].y;for(var i=0;i<n;i++){q[i]=P[o+i];k[i]=T[o+i].x;}
 let w=1.-exp(-dt*2.9);let last=select(n,n-1,on);for(var i=0;i<last;i++){q[i].p.w+=dt*A.t.z/e.a.y;var v=q[i].v.xyz;v+=(air(q[i].p.xyz,A.t.x,e.b.x*.61)+vec3f(0.,e.a.x,0.)-v)*w;var p=q[i].p.xyz+v*dt;if(p.y<A.t.w){p.y=A.t.w;v.y=abs(v.y)*.2;}q[i].p=vec4f(p,q[i].p.w);q[i].v=vec4f(v,q[i].v.w);}
 /* it spreads and loses its corners */let c=(1.-exp(-dt*14.))*.5;for(var i=1;i<n-1;i++){let m=(q[i-1].p.xyz+q[i+1].p.xyz)*.5;q[i].p=vec4f(mix(q[i].p.xyz,m,c),q[i].p.w);}
 /* the oldest go */var f=0;while(f<n&&(q[f].p.w>=1.||n-f>=LONG)){f++;}
 if(on){let r=R[s];let a=r.p.xyz;if(r.v.w>=10.){f=n;}own+=dt;let left=n-f;var fresh=left==0||own>EV;if(left>1){fresh=fresh||distance(a,q[n-2].p.xyz)>FAR;}
  if(fresh){own=0.;/* a long way in one picture: points between, on a bow */if(left>1){let B=q[n-1];let C=q[n-2].p.xyz;let kb=k[n-1];let m=min(6,i32(floor(distance(a,B.p.xyz)/FAR)));for(var j=1;j<=m;j++){let u=f32(j)/f32(m+1);let c=B.p.xyz;q[n]=Pt(vec4f(c+(a-c)*u+(c-C)*u*(1.-u)*.35,0.),vec4f(B.v.xyz,B.v.w+(r.p.w-B.v.w)*u));k[n]=kb;n++;}}
   n++;f=max(f,n-LONG);}
  q[n-1]=Pt(vec4f(a,0.),vec4f(r.v.xyz,r.p.w));k[n-1]=select(r.v.w,r.v.w-10.,r.v.w>=10.);}
 let M=n-f;for(var i=0;i<M;i++){let z=q[f+i];P[o+i]=z;T[o+i]=vec4f(k[f+i],0.,0.,0.);let age=clamp(z.p.w,0.,1.);
  /* where it bends hard it is narrow, or it would lie over itself */var bend=0.;let g0=q[f+max(i-1,0)].p.xyz;let g1=q[f+min(i+1,M-1)].p.xyz;if(i>0&&i<M-1){let a=z.p.xyz-g0;let b=g1-z.p.xyz;let la=length(a)+1e-4;let lb=length(b)+1e-4;bend=acos(clamp(dot(a,b)/(la*lb),-1.,1.))*2./(la+lb);}
  let wide=mix(e.a.z,e.a.w,sqrt(age));/* both ends run out thin; drawn out long there is less of it in every place */let h=select(g1,g0,i>0);S[o+i]=Out(vec4f(z.p.xyz,wide/(1.+wide*bend*1.3)),vec4f(age,select(k[f+i]*smoothstep(0.,.12,1.-age)*min(1.,.55+.12/(distance(z.p.xyz,h)+.05)),0.,i==0),z.v.w,f32(s)));}
 for(var i=M;i<LONG;i++){S[o+i]=Out(vec4f(0.),vec4f(-1.));}N[s]=vec4f(f32(M),own,0.,0.);}
