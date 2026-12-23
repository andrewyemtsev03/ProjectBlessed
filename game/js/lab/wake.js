// wake.js: gives a test land what is alive in it, as its land.json asks for. The world itself asks for nothing and stays as it was.
import { LAND } from '../world.js';
import { Linen } from './linen.js';
import { Feel } from './feel.js';

export async function wake({ game, land, U, scene, cam, yaw, hgt, size, image, snd }) {
  const L = land.D.lab, out = {}; if (!L) return out; const jobs = [];
  if (L.kinds) { const b = await createImageBitmap(await (await fetch(LAND + 'kinds.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(b.width, b.height).getContext('2d'); c.drawImage(b, 0, 0); const D = c.getImageData(0, 0, b.width, b.height).data, { x, z, s } = L.kinds; out.kinds = (X, Z) => { const i = Math.round((X - x) * s), j = Math.round((Z - z) * s); return i < 0 || j < 0 || i >= b.width || j >= b.height ? 0 : Math.round(D[(j * b.width + i) * 4] / 30); }; }
  if (L.feel) { out.feel = new Feel(game, land, U, scene, out.kinds); jobs.push(dt => out.feel.update(dt)); }
  if (L.linen) {
    const base = LAND.replace(/[^/]+\/$/, 'pieces/'), [pic, atlas] = await Promise.all([image(base + 'pieces.webp', { mip: 1 }), fetch(base + 'pieces.json').then(r => r.json())]), linen = out.linen = new Linen(scene, U, pic, atlas, L.linen, yaw, hgt), strike = game.strike; let last = 0;
    game.strike = function (...a) { const n = linen.strike(this); if (n) { snd.play('sack', { g: .5, r: 1.5, w: .05 }); snd.swing(1); } return strike.apply(this, a); };
    jobs.push(dt => linen.update(dt, game, cam, size(), k => { if (U.uT.value - last > .12) { last = U.uT.value; snd.play('wings', { g: Math.min(.8, .2 + k * .07), r: .55, w: .05, vary: .12 }); } }));
  }
  out.update = dt => { for (const f of jobs) f(dt); }; return out;
}
