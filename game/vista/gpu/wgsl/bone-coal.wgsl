// World-space path, packed in bone-torch.js. lo.w = radius, span.w = growth.
// air = wind x, time burning, wind z, seconds since the last history sample.
struct Coal {
 lo:vec4f, span:vec4f, air:vec4f,
 path:array<vec4f,12>, history:array<vec4f,64>
}
@bind var<uniform> A:Coal;
