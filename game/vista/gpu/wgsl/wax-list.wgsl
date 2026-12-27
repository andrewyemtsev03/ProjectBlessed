// The small lamps of the crypt: one for every group of candles, and a cool one before every saint. Two numbers of four each: place, how far it reaches | colour times power just now, 1 = a candle
// what stands in their way: stone for ever (a small picture of distances for each of them, wax-see.wgsl), and up to eight upright bodies: x, z, how thick, how high
struct Waxes{n:vec4f,b:array<vec4f,8>,l:array<vec4f>}
fn waxTile(i:u32,d:vec3f)->vec2f{let e=octE(d)*.5+.5;return (vec2f(f32(i&15u),f32(i>>4u))+(e*30.+1.)/32.)/16.;}
