# The hero as one ribbon

An experiment with the hero's style, after `concept.jpg`, the picture the owner supplied on 24 Dec 2026 and asked to have brought to life: nobody inside, one satin ribbon, royal blue outside and silver inside, that keeps the shape of someone.

- `game/js/silk.js` weaves him anew every frame (about 0.7 ms): spirals round the limbs, bands and sash on the trunk, a loop for a head, loops at the hips, all tied to the hero's joints, so every existing move works. The bow and the tail are loose cloth. The pattern (widths, turns, control points) is at the top of the file.
- `build.py` makes the only two solid parts, the pointed hands and heels, and writes `game/hero/silk.json`.
- Struck, he slackens. Killed, he falls into a heap of ribbon and winds himself up again when he rises. Garments cover their part; with the coat on, the tail comes out at the collar as a scarf.
- He is the first of `LOOKS` in `js/spirit.js`; V changes looks with `?bare`. If the owner keeps him, delete the other three. The branch `feature/characters-spirit` is the same hero without him.
- `python3 tools/tests/worn.py` checks him against the running game.
