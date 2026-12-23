import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wheelHit, wheelPath} from '../../game/js/wheel.js';
const read = name => readFileSync(new URL('../../game/wheel/' + name, import.meta.url));
const spec = JSON.parse(read('Broken-Wheel.json'));
const bytes = read(spec.asset);
assert.equal(bytes.readUInt32LE(8), bytes.length);
const model = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
assert.equal(model.animations.length, spec.clips.length);
const data = 28 + bytes.readUInt32LE(12);
for (const [i, clip] of spec.clips.entries()) {
  const anim = model.animations[i];
  assert.equal(anim.name, clip.name);
  const times = model.accessors[anim.samplers[0].input];
  assert.ok(Math.abs(times.max[0] - clip.duration) < .001);
  if (!clip.charges) continue;
  const track = anim.channels.find(c => c.target.path === 'translation' && model.nodes[c.target.node].name === 'Track');
  const pos = model.accessors[anim.samplers[track.sampler].output];
  const offset = data + model.bufferViews[pos.bufferView].byteOffset;
  for (const [pass,[a,b]] of clip.charges.entries()) {
    for (let f = Math.round(a*100); f <= Math.round(b*100); f++) {
      const t = f/100, x = bytes.readFloatLE(offset + 12*f), z = bytes.readFloatLE(offset + 12*f + 8);
      const q = (t-a)/(b-a), [px,pz] = wheelPath(spec, q*q*(1.9-.9*q), pass);
      assert.ok(Math.hypot(x-px,z-pz) < .001);
      assert.equal(wheelHit(spec, clip, t-.02,t,x,z), 'rim-' + pass);
    }
    const point = wheelPath(spec,.51,pass);
    assert.equal(wheelHit(spec,clip,a-.2,a-.1,...point),null);
    assert.equal(wheelHit(spec,clip,a,b,...point),'rim-'+pass);
    assert.equal(wheelHit(spec,clip,a,b,-2,-2),null);
  }
}
assert.equal(model.animations.length, 1);
assert.equal(model.animations[0].name, 'Last_Revolution');
assert.equal(model.nodes[2].mesh, 0);
assert.equal(model.nodes[2].name, 'Rim');
assert.ok(!model.skins);
console.log('Verified the rigid roll, path, swept hits and safe areas.');

// Verify ground support at each exported key, including the intentional brake hop.
function floats(i, size) {
  const a = model.accessors[i];
  return new Float32Array(bytes.buffer, bytes.byteOffset + data + model.bufferViews[a.bufferView].byteOffset, a.count * size);
}
const clip = model.animations[0];
const values = (node, path) => {
  const channel = clip.channels.find(c => c.target.node === node && c.target.path === path);
  return floats(clip.samplers[channel.sampler].output, path === 'rotation' ? 4 : 3);
};
const p = floats(model.meshes[0].primitives[0].attributes.POSITION, 3);
const height = values(1, 'translation'), lean = values(1, 'rotation'), spin = values(2, 'rotation');
for (let i = 0; i < height.length/3; i++) {
  const a = 2*Math.atan2(lean[4*i+2],lean[4*i+3]), b = 2*Math.atan2(spin[4*i],spin[4*i+3]);
  const x = Math.sin(a), y = Math.cos(a)*Math.cos(b), z = -Math.cos(a)*Math.sin(b);
  let low = Infinity;
  for (let n = 0; n < p.length; n += 3) low = Math.min(low, x*p[n]+y*p[n+1]+z*p[n+2]);
  const gap = low + height[3*i+1];
  assert.ok(gap >= -.0001 && gap < (i > 222 && i < 258 ? .161 : .0001), 'ground at key ' + i);
}
console.log('Checked ground contact at every keyframe.');
