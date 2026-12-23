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
assert.deepEqual(model.animations.map(c => c.name), ['Last_Revolution', 'Captive']);
assert.equal(model.nodes[2].name, 'Rim');
assert.equal(model.skins[0].skeleton, 2);
assert.equal(model.skins[0].joints[0], 2);
const carrier = model.nodes.find(n => n.name === 'Track');
const prisoner = model.nodes.findIndex(n => n.mesh === 0 && n.skin === 0);
assert.ok(carrier.children.includes(prisoner), 'Mesh bounds must follow the roll');
assert.ok(carrier.children.includes(1) && model.nodes[1].children.includes(2), 'Axle must share Track with the mesh');
console.log('Verified the roll path, swept hits and safe areas.');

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

// Check both clips in the exported rig. Idle drives only the captive.
const skin = model.skins[0], attrs = model.meshes[0].primitives[0].attributes;
const ja = model.accessors[attrs.JOINTS_0];
const joints = new Uint8Array(bytes.buffer, bytes.byteOffset + data + model.bufferViews[ja.bufferView].byteOffset, ja.count*4);
const weights = floats(attrs.WEIGHTS_0, 4);
const counts = new Array(skin.joints.length).fill(0);
for (let i = 0; i < ja.count; ++i) {
  const x = p[i*3], y = p[i*3+1], z = p[i*3+2], r = Math.hypot(y,z);
  let sum = 0;
  for (let j = 4*i; j < 4*i+4; ++j) {
    assert.ok(joints[j] < counts.length);
    counts[joints[j]] += weights[j];
    sum += weights[j];
    if (r >= .966 || x < -.05 || y < -.75) assert.ok(joints[j] === 0 || weights[j] === 0, 'anchor ' + i);
  }
  assert.ok(Math.abs(1-sum) < 1e-5);
}
assert.ok(counts.every(weight => weight > 1));
const idle = model.animations[1];
function sample(anim, channel) {
  const slot = anim.samplers[channel.sampler].output;
  const n = channel.target.path === 'rotation' ? 4 : 3;
  const v = floats(slot,n);
  assert.ok(v.every(Number.isFinite));
  return {first:v.slice(0,n), last:v.slice(-n), v, n};
}
for (const channel of idle.channels) {
  const {node, path} = channel.target;
  assert.ok(skin.joints.slice(1).includes(node));
  const attack = clip.channels.find(c => c.target.node === node && c.target.path === path);
  const cycle = sample(idle,channel), roll = sample(clip,attack);
  for (let j=0; j<cycle.n; j++) {
    assert.ok(Math.abs(cycle.first[j]-cycle.last[j])<1e-5);
    assert.ok(Math.abs(cycle.first[j]-roll.first[j])<1e-5);
    assert.ok(Math.abs(cycle.first[j]-roll.last[j])<1e-5);
  }
  for (const track of [cycle,roll]) {
    assert.ok(track.v.some((v,i)=>Math.abs(v-track.first[i%track.n])>.001));
  }
}
console.log('Verified the idle loop, joint motion, attack transitions and rigid bindings.');
