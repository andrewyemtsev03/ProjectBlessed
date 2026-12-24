// worn.js: what the hero can put on. Under it he is only power (js/spirit.js). So far clothes change how he looks, not how he fights.
export const worn = {
  hat: { origin: 'worn', name: 'The Wide Hat', kind: 'Head', color: '#d9b45c', lore: 'It kept its shape for the last head. It will keep it for none.', effects: ['Gives the light a brow to look out from under.'] },
  coat: { origin: 'worn', name: 'The Long Coat', kind: 'Body', color: '#7fae8e', lore: 'Buttoned to the collar, with nobody to button it for.', effects: ['Gives the light shoulders.'] },
  belt: { origin: 'worn', name: 'The Belt', kind: 'Waist', color: '#c98d5a', lore: 'The last hole was punched by hand, in a hurry.', effects: ['Holds the light in at the waist.'] },
  gloves: { origin: 'worn', name: 'The Gloves', kind: 'Hands', color: '#b98d6e', lore: 'Still curled round something that was taken away.', effects: ['Gives the light a grip.'] },
  boots: { origin: 'worn', name: 'The Boots', kind: 'Feet', color: '#a98262', lore: 'They have walked further without him than with him.', effects: ['Gives the light a tread.'] }
};
export const PIECES = Object.keys(worn);
// ?bare: begin with nothing on. 1 to 5 put a piece on or take it off, V changes how the light looks
export const BARE = typeof window !== 'undefined' && (window.__bare || new URLSearchParams(location.search).has('bare'));
import { LOOKS } from '../spirit.js';
export function bareKeys(game, input) {
  if (!BARE) return; $keys(); addEventListener('keydown', e => { if (e.code === 'KeyV' && input.live && !e.repeat && !game.paused) { const L = Object.keys(LOOKS), i = (L.indexOf(game.gear.model) + 1) % L.length; game.hero.become(game.gear.model = L[i]); game.ui.caption({ n: `Look ${i + 1}: ${LOOKS[L[i]]}`, d: 'V for the next one.' }, 3); return; } const i = /^Digit([1-5])$/.exec(e.code)?.[1]; if (!i || !input.live || e.repeat || game.paused) return; const k = PIECES[i - 1], on = game.wear(k, !game.gear.worn.has(k)); game.ui.caption({ n: worn[k].name, d: on ? worn[k].lore : 'Only the light is left.' }, 2.2); });
  function $keys() { document.getElementById('keys')?.insertAdjacentHTML('beforeend', '<li><b>1 2 3 4 5</b> hat, coat, belt, gloves, boots</li><li><b>V</b> four looks: ribbon, line, stars, rings</li>'); }
}
