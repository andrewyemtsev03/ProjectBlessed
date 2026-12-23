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
    for (let f = Math.round(a*50); f <= Math.round(b*50); f++) {
      const t = f/50, x = bytes.readFloatLE(offset + 12*f), z = bytes.readFloatLE(offset + 12*f + 8);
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
const hit = (i,t,x,z) => wheelHit(spec,spec.clips[i],t-.01,t,x,z);
assert.equal(hit(3,.86,1.9,-.83),'spoke');
assert.equal(hit(3,.86,1.9,.83),null);
assert.equal(hit(5,.85,1,0),'slam');
assert.equal(hit(5,.85,2,0),null);
assert.equal(hit(5,.8,1,0),null);
console.log('Verified six clips, charge positions, swept hits, telegraphs and safe areas.');
