// fights.js: one enemy, alone, on open ground. ?fight=wheel, crow, hand or door. R starts it over, and nothing you do there is saved. (The boss has her own: js/lady.js, ?fight=lady)
const FIGHTS = {
  wheel: { at: [-40, 88], foe: [-46, 83, .4], name: 'the Broken Wheel', done: 'He is broken', load: () => import('./broken-wheel.js').then(m => m.loadWheel().then(() => m.BrokenWheel)) },
  crow: { at: [-40, 88], foe: [-49, 80, .8], name: 'the Scythecrow', done: 'Only straw', load: () => import('./crow.js').then(m => m.loadCrow().then(() => m.Scythecrow)) },
  hand: { at: [-40, 88], foe: [-49, 80, .8], name: 'the Bottled Hand', done: 'It will not look at you again', load: () => import('./hand.js').then(m => m.loadHand().then(() => m.BottledHand)) },
  door: { at: [0, -15], foe: [0, -25.2, 0], name: 'the Last Door', done: 'It stays open', load: () => import('./door.js').then(m => m.loadDoor().then(() => m.LastDoor)) },
};
export async function fightIn(scene, game, FULL, hgt, s0) {
  const F = FIGHTS[window.__test?.fight || window.__fight || new URLSearchParams(location.search).get('fight')]; if (!F) return;
  const Foe = await F.load(), b = new Foe(scene, ...F.foe, hgt), [x, z] = F.at; b.veil.uF.value = FULL; for (const f of game.foes) f.show(false); game.foes.length = 0; game.foes.push(b);
  s0.splice(0, 3, x, hgt(x, z), z); game.pos.set(...s0); game.start = s0; game.face = Math.atan2(F.foe[0] - x, F.foe[1] - z); game.told.all = 1; game.gain = () => {}; Object.defineProperty(game, 'onPoints', { get: () => undefined, set() {} });
  const slain = game.slain; game.slain = function (f) { slain.call(this, f); setTimeout(() => this.ui.caption({ n: F.done, d: 'Press R to fight again.' }, 8), 1500); };
  addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && !game.paused) game.rise(); });
  const go = document.getElementById('go'); new MutationObserver(() => { if (go.textContent === 'Enter the town') go.textContent = 'Fight ' + F.name; }).observe(go, { childList: true });
}
