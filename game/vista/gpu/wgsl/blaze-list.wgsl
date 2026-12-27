// The fire ring as numbers (field-fire.js). bz: [0] lights, bodies, spots, how hard all of it burns | [1..8] what stands in the way: x, z, half its width, how high | from [10] two for each light: place, how far it reaches; how strong just now, how high it burns, -, -; after the last of them the same for every four together, w: 1 = they lie together
@bind var<storage,read> bz:array<vec4f>;
const BZ=10;
