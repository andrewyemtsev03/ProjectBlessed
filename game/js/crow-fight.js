// crow-fight.js: ?fight=crow puts the Scythecrow alone in the Drowned Choir, asleep until you come. R starts over
import { loadCrow, Scythecrow } from './crow.js';

export async function crowIn(scene, game, FULL, hgt, s0) {
  if ((window.__test?.fight || window.__fight || new URLSearchParams(location.search).get('fight')) !== 'crow') return;
  await loadCrow(); const b = new Scythecrow(scene, -49, 80, .8, hgt); b.veil.uF.value = FULL; for (const f of game.foes) f.show(false); game.foes.length = 0; game.foes.push(b);
  s0.splice(0, 3, -40, hgt(-40, 88), 88); game.pos.set(...s0); game.start = s0; game.face = Math.atan2(-9, -8); game.told.all = 1; game.gain = () => {}; Object.defineProperty(game, 'onPoints', { get: () => undefined, set() {} });
  const slain = game.slain; game.slain = function (f) { slain.call(this, f); setTimeout(() => this.ui.caption({ n: 'Only straw', d: 'Press R to fight him again.' }, 8), 1500); };
  addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && !game.paused) game.rise(); });
  const go = document.getElementById('go'); new MutationObserver(() => { if (go.textContent === 'Enter the town') go.textContent = 'Fight the Scythecrow'; }).observe(go, { childList: true });
}
