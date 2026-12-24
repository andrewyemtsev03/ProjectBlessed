# The hero without clothes

The owner's idea (24 Dec 2026): without items there is no physical body, only a mystical source of power, drawn in outlines. Put on a hat and there is a hat.

- `build.py` makes the shape the light keeps to, from the joints in `game/hero/hero.json`, and writes `game/hero/spirit.json`.
- `game/js/spirit.js` is the light. The owner did not like the first look (flames and currents). There are now three to choose from (`LOOKS`): one stroke, constellation, halo and rings. V changes between them with `?bare`. When he has chosen, delete the other two. It takes the colour of the element he channels (`TINTS`).
- `game/js/items/worn.js` lists the five garments. `Hero.dress` puts one on or takes it off, `Equipment.worn` saves it, the Reliquary shows them under Worn.
- He starts fully dressed, because nothing in the world gives clothes yet. Add `?bare` to the address to start with nothing on; keys 1 to 5 then put on or take off hat, coat, belt, gloves, boots.
- `python3 tools/tests/worn.py` checks it against the running game.
