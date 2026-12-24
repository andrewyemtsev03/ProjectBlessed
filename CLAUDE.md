# Project Blessed

Dark fantasy action RPG in the browser (three.js, no build step). Painted isometric town, 3D characters drawn through the same camera.

- `game/` is the game. Open it through any static server: `cd game && python3 -m http.server 8123`, then http://127.0.0.1:8123
- `tools/` is how the art was made and how the game is tested. Nothing in `game/` depends on it.

## Several agents work here at the same time

1. Read and follow [AGENTS.md](AGENTS.md) before editing. Start new topics from `origin/develop`. Keep existing work on its current branch. Never push directly to `main` or `develop`.
2. Stay in the files of your own topic. If you must touch a shared file, change as few lines as you can and say so in the commit.
3. Commit small and often. On your topic branch run `git fetch origin && git merge origin/develop`, resolve conflicts, test in game and open a PR targeting `develop`. Reserve `main` for approved releases.
4. Only the owner of the `open-world` topic publishes the live game, always from `main`. Everyone else hands over a branch.
5. Do not reformat files. Lines are long on purpose, and reformatting makes every merge a conflict.

| Topic | Files |
|---|---|
| World, painting, camera (`open-world`) | `js/scene.js` `js/world.js` `js/map.js` `js/town.js` `js/style.js` `art/` `tools/world/` |
| Fighting and rules | `js/game.js` |
| Hero | `js/hero.js` `js/models.js` `js/silk.js` `js/spirit.js` `js/penitent.js` `js/coat.js` `js/items/worn.js` `hero/` |
| Enemies | `js/bell.js` `bell/`, `js/crow.js` `crow/`, `js/broken-wheel.js` `js/wheel.js` `wheel/`, `js/door.js` `last-door/`, `js/hand.js` `hand/`, `js/snail.js` `grave-snail/`, `js/finish.js` (their paint, see `tools/finish/README.md`) `js/chain.js` `js/fights.js` |
| Spells | `js/spells.js` |
| Bosses | `js/lady.js` `lady/` `tools/lady/` |
| Skill tree | `js/tree.js` `js/glass.js` `js/passives.js` `tree/` |
| Sound | `js/audio.js` `snd/` |
| Menus and HUD | `js/ui.js` `js/cards.js` `index.html` |

## What the owner wants

- The game is not about candles. Normal health bar. Three elements: Bless, Chaos, Fate.
- Sounds are never musical. The Bellwraith only sounds like a bell and metal. Rain level is right as it is.
- Look: grim painted occult noir, rain, night, warm lantern light. Never cartoony.
- Worlds are crafted by hand, not procedurally generated.

## How the open world is made

One painting, 19456 x 12672 pixels (66 pixels are one metre), cut into 1024 squares in `game/art/w/` (four to a file: `3_5.webp` is what it looks like, `3_5p.webp` how high every pixel stands). `js/world.js` loads them as you walk.

1. `tools/world/town3d/js/lay.js`: the layout by hand (roads, water, clearings, names, heights). `land3d.js` puts the objects on it.
2. `tools/world/open/guides.py`: renders each of the 216 pictures as a rough 3D guide.
3. `run.py`: hands them to the painter (Codex CLI with a ChatGPT login) in four rounds, so each picture sees finished neighbours, and joins them.
4. `even.py`: evens out the colours. 5. `pack.py`: cuts the squares, writes `land.webp` (heights, edges) and `land.json` (what blocks you, lights, names).

Changing where something stands means painting that picture again. Do not edit `game/art/w/` by hand.

## Branches to know

- `seamless-first-person` (tag `seamless-transition`): walking out of the West Gate turns the painted camera into first person with no cut. Finished and working, taken out of the game for now. Its code is `js/eyes.js`, `js/wild.js`, `js/land.js` and the `wild/` folder.

## Tests

`tools/tests/uitest.py`, `start.py` and `treetest.py` run against port 8123 with Playwright and Chrome. `?`-free test handle: set `window.__test = {scale:.5}` before the page loads and use `window.G`.
