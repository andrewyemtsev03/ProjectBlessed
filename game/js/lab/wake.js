// wake.js: gives a test land what is alive in it, as its land.json asks for. The world itself asks for nothing and stays as it was.
import { LAND } from '../world.js';
import { Linen } from './linen.js';
import { Feel } from './feel.js';
import { Grass } from './grass.js';
import { Stones } from './stones.js';
import { Trees } from './trees.js';
import { Urns } from './urns.js';
import { Gate } from './gate.js';
import { Marks, Sparks, Gleam } from './marks.js';

const PITCH = .76;
export async function wake({ game, land, U, scene, cam, yaw, hgt, size, image, snd }) {
  const L = land.D.lab, out = {}; if (!L) return out; const jobs = [];
  if (L.kinds) { const b = await createImageBitmap(await (await fetch(LAND + 'kinds.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(b.width, b.height).getContext('2d'); c.drawImage(b, 0, 0); const D = c.getImageData(0, 0, b.width, b.height).data, { x, z, s } = L.kinds; out.kinds = (X, Z) => { const i = Math.round((X - x) * s), j = Math.round((Z - z) * s); return i < 0 || j < 0 || i >= b.width || j >= b.height ? 0 : Math.round(D[(j * b.width + i) * 4] / (L.kstep || 30)); }; }
  if (L.feel) { out.feel = new Feel(game, land, U, scene, out.kinds); jobs.push(dt => out.feel.update(dt)); }
  const base = L.name === 'world' ? LAND : LAND.replace(/[^/]+\/$/, 'pieces/'), [pic, atlas] = L.linen || L.grass || L.trees || L.urns ? await Promise.all([image(base + 'pieces.webp', { mip: 1 }), fetch(base + 'pieces.json').then(r => r.json())]) : [];
  if (L.grass) {
    const g = out.grass = new Grass(scene, U, pic, atlas, L.grass, out.kinds, hgt, land.room, yaw), strike = game.strike; let soft = 0;
    game.strike = function (...a) { const n = g.strike(this); if (n > 3) { snd.play('grass', { g: .9, r: 1.25, w: .05 }); game.scatter(game.pos.x + Math.sin(game.face) * 1.3, game.pos.y, game.pos.z + Math.cos(game.face) * 1.3, 9, [0x6d1a1a, 0x4a1012, 0x8a2a20], { v: 2.2, h: .8, up: 2.2, l: .5, s: R => [.02, .12 + R() * .16, .02] }); } return strike.apply(this, a); };
    jobs.push(dt => { game.cover = out.kinds(game.pos.x, game.pos.z) === 5 ? .5 : 1; g.update(dt, game, out.kinds); soft -= dt; const v = Math.hypot(...game.vel); if (v > 2 && soft < 0 && out.kinds(game.pos.x, game.pos.z) === 5) { soft = .16; out.feel?.noise(3800, 1900, .2, .018 + v * .004, .7); } });
  }
  if (L.stones) {
    const st = out.stones = new Stones(scene, U, L.stones, hgt), strike = game.strike; game.strike = function (...a) { st.strike(this); return strike.apply(this, a); }; jobs.push(dt => st.update(dt, game, snd));
  }
  if (L.urns) {
    const B = [Math.sin(yaw) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(yaw) * Math.cos(PITCH)], ur = out.urns = new Urns(scene, U, pic, atlas, L.urns, hgt, B), strike = game.strike; game.strike = function (...a) { ur.strike(this, snd); return strike.apply(this, a); }; jobs.push(dt => ur.update(dt, game, snd));
  }
  if (L.fires) { const sp = out.sparks = new Sparks(scene, U, L.fires, hgt); jobs.push(dt => sp.update(dt, game)); }
  if (L.feel) { const mk = out.marks = new Marks(scene, U); out.feel.onStep = (p, k) => { if (k === 4 || k === 1) mk.step(p, game.face, k === 4 ? 1 : .55); }; }
  if (L.trees) {
    const tr = out.trees = new Trees(scene, U, pic, atlas, L.trees, hgt, yaw, PITCH), strike = game.strike; game.strike = function (...a) { tr.strike(this, snd); return strike.apply(this, a); }; jobs.push(dt => tr.update(dt, game, snd));
  }
  if (L.linen) {
    const linen = out.linen = new Linen(scene, U, pic, atlas, L.linen, yaw, hgt), strike = game.strike; let last = 0; if (linen.lamps.length) out.gleam = new Gleam(scene, U, linen.lamps);
    game.strike = function (...a) { const n = linen.strike(this); if (n) { out.gleam?.cut(); snd.play('sack', { g: .5, r: 1.5, w: .05 }); snd.swing(1); } return strike.apply(this, a); };
    jobs.push(dt => linen.update(dt, game, cam, size(), k => { if (U.uT.value - last > .12) { last = U.uT.value; snd.play('wings', { g: Math.min(.8, .2 + k * .07), r: .55, w: .05, vary: .12 }); } }));
  }
  if (L.gate) { const g = out.gate = new Gate(scene, U, game, hgt, L.gate); game.grid(); jobs.push(dt => g.update(dt, snd)); }
  if (L.veil) { const V = out.veil = new Linen(scene, U, await image(LAND + 'veil.webp', { mip: 1 }), { veil: [0, 0, 1, 1, L.veil.as] }, [L.veil], yaw, hgt); out.gleam2 = new Gleam(scene, U, V.lamps); jobs.push(dt => V.update(dt, game, cam, size())); }
  out.update = dt => { for (const f of jobs) f(dt); }; return out;
}
