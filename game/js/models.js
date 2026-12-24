// models.js: who the hero can be. Chosen in the menu (Esc, Character) and kept in the save. Add a row, a picture game/portraits/hero-<id>.webp, and teach Hero.become about it
export const MODELS = {
  silk: ['The Ribbon', 'Nobody, tied into the shape of someone.'],
  line: ['One Stroke', 'A single line of light round nothing.'],
  stars: ['The Constellation', 'Stars that remember where he stood.'],
  rings: ['The Halo', 'Turning rings, and a crown with no head.'],
  penitent: ['The Penitent', 'Hood, cloak and broken halo.']
};
export function chooser(game, save, redraw) {
  const box = document.getElementById('heroes'), row = box.querySelector('.who'), B = {};
  const mark = () => { for (const k in B) B[k].setAttribute('aria-pressed', k === game.gear.model); };
  for (const [k, [n, d]] of Object.entries(MODELS)) { const b = B[k] = document.createElement('button'); b.dataset.model = k; const img = new Image(); img.alt = ""; img.src = `portraits/hero-${k}.webp`; b.innerHTML = `<b>${n}</b><span>${d}</span>`; b.prepend(img); b.onclick = async () => { game.snd.book(); game.gear.model = k; mark(); save(); await game.hero.become(k); redraw(); }; row.append(b); }
  return { mark, focus: () => B[game.gear.model].focus() };
}
