// textures.js: loads the sculpted surface maps (tex/*_a = albedo, tex/*_n = height + normal)
// and packs them into two texture arrays, one layer per material in the order of kit.js L.
import * as THREE from 'three';
const NAMES = ['plaster', 'stone', 'cobble', 'wood', 'slate', 'brick', 'cloth', 'straw', 'flag', 'metal', 'earth', 'glass', 'water', 'carve'];
export async function loadSurfaces(progress, size = 1024, only = NAMES) {
  const n = NAMES.length, A = new Uint8Array(size * size * 4 * n), N = new Uint8Array(size * size * 2 * n); let done = 0;
  const pixels = async url => { const b = await (await fetch(url)).blob(), im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, size, size); im.close?.(); return g.getImageData(0, 0, size, size).data; };
  await Promise.all(NAMES.map(async (k, i) => { if (!only.includes(k)) return;
    const [a, m] = await Promise.all([pixels(`tex/${k}_a.webp`), pixels(`tex/${k}_n.webp`)]), o = i * size * size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const s = (y * size + x) * 4, d = o + (size - 1 - y) * size + x; A[d * 4] = a[s]; A[d * 4 + 1] = a[s + 1]; A[d * 4 + 2] = a[s + 2]; A[d * 4 + 3] = m[s + 2]; N[d * 2] = m[s]; N[d * 2 + 1] = m[s + 1]; }
    progress(++done / only.length);
  }));
  const tex = (d, f) => { const t = new THREE.DataArrayTexture(d, size, size, n); t.format = f; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  return [tex(A, THREE.RGBAFormat), tex(N, THREE.RGFormat)];
}
