//#use lamps
// A toll: a front of pressed air that carries bronze light, running out from where the bell was struck. As light it is a glowing hoop low over the ground; every surface, the fog, flakes and grains are lit by the point of it that is nearest.
// The numbers (how strong, how far it reaches, where the exact line of danger lies) are those of js/fight-fx.js, BLAST. New here: it throws shadows, water and snow take it as they take any other light, and the air glows with it.
const GOLD=vec3f(1.,.41,.10);
const RING=1.5;// how strong it is against js/fight-fx.js
const REACH0=6.5;// metres to either side of the front that it lights
// what stands between the hoop and a point beyond it. Two shadow cubes stand where the last two bells rang, close over the ground; only what the front has not reached yet counts
fn ringSh(i:i32,P:vec3f,N:vec3f,r:f32,px:vec2i)->f32{if(F.uFx.z<0.||i>1){return 1.;}let k=i32(F.uFx.z)+i;if(L[k].s.w==0u){return 1.;}let at=L[k].p.xyz;let d=P+N*.05-at;let n=blue(px,21+i);let f=normalize(d);let B=basis(f);var v=0.;let len=length(d);let w=clamp((len-r)*.045,.012,.16);let ts=vec2f(textureDimensions(tShadow));
 for(var q=0;q<5;q++){let o=disk(q,5,n)*w;let e=d+B.t*o.x+B.b*o.y;let t=tileOf(k,e);let z=metres(k,textureLoad(tShadow,vec2i(t.uv*ts),t.layer,0));/* metres along the axis: how far out from the bell what is there stands */let far=z/max(t.m,1e-3)*length(e.xz);v+=select(1.,0.,z<t.m-.09&&far>r-.18);}return v*.2;}
struct Hoop{L:vec3f,E:f32,s:f32,l:f32,h:f32,n:vec2f,k:f32}
fn hoop(i:i32,P:vec3f)->Hoop{let q=F.uRing[i];let k=F.uRingK[i];let e=P.xz-q.xz;let l=length(e);let s=l-q.w;let h=P.y-q.y;let n=e/max(l,1e-3);var o=Hoop(vec3f(0.,1.,0.),0.,s,l,h,n,k.x);if(k.x<=0.||abs(s)>REACH0||h<-5.||h>5.5){return o;}var win=1.-s*s/(REACH0*REACH0);win*=win*sat((h+5.)*.6)*sat((5.5-h)*.7);o.L=vec3f(-n.x*s,.34-h,-n.y*s);o.E=win*k.x*RING;return o;}
// the light of all rings on something that hangs in the air
fn ringAir(p:vec3f)->vec3f{var c=0.;if(F.uFx.y<=0.){return vec3f(0.);}for(var i=0;i<4;i++){let k=F.uRingK[i];if(k.x<=0.){continue;}let q=F.uRing[i];let s=length(p.xz-q.xz)-q.w;let h=p.y-q.y;c+=k.x*.20/(s*s*select(2.2,7.,s>0.)+.16)*exp(-max(h-.4,0.)*.8)*smoothstep(-2.5,-1.,h);}return GOLD*c;}
