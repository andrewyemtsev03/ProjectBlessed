// The keys of the fights by what they do: the one place the tests take them from. If the owner moves a key, only this file changes (and the game). How to use it: KEYS.md beside it.
//   await p.keyboard.press(RELIC)      use the relic
//   await p.keyboard.press(INTERACT)   the nearest thing: take up a weapon or a relic, open the chest
//   await inventory(p)                 open and close the inventory: the middle mouse button, where the mouse is. Takes a page or its mouse
//   ANCIENT                            the keys that did this until December 2026 and now do nothing
export const RELIC='KeyQ',INTERACT='KeyE',ANCIENT=['KeyF','KeyG','KeyU','KeyI'];
export const inventory=async p=>{const m=p.mouse||p;await m.down({button:'middle'});await m.up({button:'middle'})};
