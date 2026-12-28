//#use rays
// Is he hidden? From a few points on the hero and round him one ray each goes to the eye (court-open.js reads the answers two or three pictures later)
@bind var<uniform> A:array<vec4f,16>;// x,y,z, 1: ask
@bind var<storage,read_write> oA:array<f32>;
@compute @workgroup_size(16) fn main(@builtin(local_invocation_index) i:u32){let a=A[i];if(a.w<.5){oA[i]=0.;return;}let e=F.uCam-a.xyz;let l=length(e);oA[i]=select(0.,1.,trace(a.xyz,e/l,l-.3,true).i>=0);}
